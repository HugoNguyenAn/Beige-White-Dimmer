importScripts('ini_parser.js');

const STORAGE_KEY = 'bwd_config';
const META_KEY = 'bwd_meta';

async function loadCanonicalIni() {
  const url = chrome.runtime.getURL('config.ini');
  const res = await fetch(url, { cache: 'no-store' });
  const text = await res.text();
  return self.BWDConfig.parseIni(text);
}

async function applyCanonicalIni(force = false) {
  if (!force) {
    const existing = await chrome.storage.local.get([STORAGE_KEY]);
    if (existing[STORAGE_KEY]) {
      return self.BWDConfig.sanitizeConfig(existing[STORAGE_KEY]);
    }
  }
  const cfg = await loadCanonicalIni();
  await chrome.storage.local.set({
    [STORAGE_KEY]: cfg,
    [META_KEY]: { source: 'config.ini', updatedAt: Date.now() }
  });
  await broadcastConfig(cfg);
  return cfg;
}

async function broadcastConfig(config) {
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    if (!tab.id || !tab.url) continue;
    if (
      tab.url.startsWith('chrome://') ||
      tab.url.startsWith('edge://') ||
      tab.url.startsWith('about:') ||
      tab.url.startsWith('chrome-extension://')
    ) {
      continue;
    }
    chrome.tabs.sendMessage(tab.id, { type: 'BWD_CONFIG_UPDATED', config }).catch(() => {});
  }
}

async function updateBadge(config) {
  const on = config && config.enabled;
  await chrome.action.setBadgeText({ text: on ? '' : 'OFF' });
  if (!on) {
    await chrome.action.setBadgeBackgroundColor({ color: '#6b5c49' });
  }
}

// Always reload canonical config.ini on install/update so disk INI stays source of truth
chrome.runtime.onInstalled.addListener(async () => {
  const cfg = await applyCanonicalIni(true);
  await updateBadge(cfg);
});

chrome.runtime.onStartup.addListener(async () => {
  const data = await chrome.storage.local.get([STORAGE_KEY]);
  const cfg = data[STORAGE_KEY]
    ? self.BWDConfig.sanitizeConfig(data[STORAGE_KEY])
    : await applyCanonicalIni(true);
  await updateBadge(cfg);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes[STORAGE_KEY]) {
    updateBadge(changes[STORAGE_KEY].newValue);
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'toggle-dimmer') return;
  const data = await chrome.storage.local.get([STORAGE_KEY]);
  const current = self.BWDConfig.sanitizeConfig(data[STORAGE_KEY] || self.BWDConfig.DEFAULT_CONFIG);
  const next = { ...current, enabled: !current.enabled };
  await chrome.storage.local.set({
    [STORAGE_KEY]: next,
    [META_KEY]: { source: 'live-preview', updatedAt: Date.now() }
  });
  await broadcastConfig(next);
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || !msg.type) return false;

  if (msg.type === 'BWD_GET_CONFIG') {
    chrome.storage.local.get([STORAGE_KEY, META_KEY]).then(async (data) => {
      if (data[STORAGE_KEY]) {
        sendResponse({
          config: self.BWDConfig.sanitizeConfig(data[STORAGE_KEY]),
          meta: data[META_KEY] || { source: 'config.ini' }
        });
      } else {
        const cfg = await applyCanonicalIni(true);
        sendResponse({ config: cfg, meta: { source: 'config.ini', updatedAt: Date.now() } });
      }
    });
    return true;
  }

  if (msg.type === 'BWD_SAVE_CONFIG') {
    const cfg = self.BWDConfig.sanitizeConfig(msg.config);
    chrome.storage.local
      .set({
        [STORAGE_KEY]: cfg,
        [META_KEY]: { source: msg.source || 'live-preview', updatedAt: Date.now() }
      })
      .then(async () => {
        await broadcastConfig(cfg);
        sendResponse({ ok: true, config: cfg });
      });
    return true;
  }

  if (msg.type === 'BWD_RELOAD_INI') {
    applyCanonicalIni(true)
      .then((cfg) => sendResponse({ ok: true, config: cfg, meta: { source: 'config.ini', updatedAt: Date.now() } }))
      .catch((err) => sendResponse({ ok: false, error: String(err) }));
    return true;
  }

  return false;
});
