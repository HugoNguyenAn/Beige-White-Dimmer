(function () {
  let config = self.BWDConfig.DEFAULT_CONFIG;
  let currentHost = '';
  let activeTabId = null;
  let saveTimer = null;
  let sourceLabel = 'config.ini';

  const els = {
    hostLabel: document.getElementById('hostLabel'),
    enabledToggle: document.getElementById('enabledToggle'),
    modeBadge: document.getElementById('modeBadge'),
    sourceBadge: document.getElementById('sourceBadge'),
    tintColor: document.getElementById('tintColor'),
    tintHex: document.getElementById('tintHex'),
    dimIntensity: document.getElementById('dimIntensity'),
    dimIntensityVal: document.getElementById('dimIntensityVal'),
    brightnessCap: document.getElementById('brightnessCap'),
    brightnessCapVal: document.getElementById('brightnessCapVal'),
    transparency: document.getElementById('transparency'),
    transparencyVal: document.getElementById('transparencyVal'),
    whiteThreshold: document.getElementById('whiteThreshold'),
    whiteThresholdVal: document.getElementById('whiteThresholdVal'),
    curveGamma: document.getElementById('curveGamma'),
    curveGammaVal: document.getElementById('curveGammaVal'),
    renderMode: document.getElementById('renderMode'),
    toggleSiteBtn: document.getElementById('toggleSiteBtn'),
    forceRootBtn: document.getElementById('forceRootBtn'),
    reloadIniBtn: document.getElementById('reloadIniBtn'),
    exportIniBtn: document.getElementById('exportIniBtn'),
    iniOutput: document.getElementById('iniOutput'),
    statusMsg: document.getElementById('statusMsg'),
    swatch100: document.getElementById('swatch100'),
    swatch90: document.getElementById('swatch90'),
    swatch80: document.getElementById('swatch80'),
    swatch30: document.getElementById('swatch30')
  };

  function setStatus(msg) {
    els.statusMsg.textContent = msg;
  }

  function refreshTabStatus() {
    if (!activeTabId) {
      els.modeBadge.textContent = 'Trang hệ thống';
      return;
    }
    chrome.tabs.sendMessage(activeTabId, { type: 'BWD_GET_TAB_STATUS' }, (res) => {
      if (chrome.runtime.lastError || !res) {
        els.modeBadge.textContent = 'Chờ reload tab';
        return;
      }
      if (res.activeMode === 'backdrop') {
        els.modeBadge.textContent = 'GPU: backdrop-filter';
      } else if (res.activeMode === 'root_filter') {
        els.modeBadge.textContent = 'GPU: html { filter }';
      } else {
        els.modeBadge.textContent = res.excluded ? 'Đang bỏ qua domain' : 'Đang tắt';
      }
    });
  }

  function updateSwatch(el, ratio) {
    if (!config.enabled) {
      const g = Math.round(ratio * 255);
      el.style.backgroundColor = `rgb(${g},${g},${g})`;
      return;
    }
    const [r, g, b] = self.BWDConfig.previewRgb(ratio, config);
    el.style.backgroundColor = `rgb(${r},${g},${b})`;
  }

  function updateUI() {
    els.enabledToggle.checked = !!config.enabled;
    els.tintColor.value = config.tint_color;
    els.tintHex.value = config.tint_color;
    els.dimIntensity.value = config.dim_intensity;
    els.dimIntensityVal.textContent = `${config.dim_intensity}%`;
    els.brightnessCap.value = config.brightness_cap;
    els.brightnessCapVal.textContent = Number(config.brightness_cap).toFixed(2);
    els.transparency.value = config.transparency;
    els.transparencyVal.textContent = `${config.transparency}%`;
    els.whiteThreshold.value = config.white_threshold;
    els.whiteThresholdVal.textContent = `${config.white_threshold}%`;
    els.curveGamma.value = config.curve_gamma;
    els.curveGammaVal.textContent = Number(config.curve_gamma).toFixed(1);
    els.renderMode.value = config.render_mode;
    els.sourceBadge.textContent = sourceLabel;

    updateSwatch(els.swatch100, 1.0);
    updateSwatch(els.swatch90, 0.9);
    updateSwatch(els.swatch80, 0.8);
    updateSwatch(els.swatch30, 0.3);

    if (!currentHost) {
      els.toggleSiteBtn.disabled = true;
      els.forceRootBtn.disabled = true;
      els.toggleSiteBtn.textContent = 'Trang hệ thống';
      els.forceRootBtn.textContent = 'Fallback domain';
    } else {
      els.toggleSiteBtn.disabled = false;
      els.forceRootBtn.disabled = false;
      const excluded = config.excluded.includes(currentHost);
      const forcedRoot = config.force_root_filter.includes(currentHost);
      els.toggleSiteBtn.textContent = excluded ? 'Bật lại domain' : 'Bỏ qua domain';
      els.forceRootBtn.textContent = forcedRoot ? 'Dùng lại backdrop' : 'Ép html { filter }';
    }
  }

  function scheduleLivePreview() {
    sourceLabel = 'live-preview';
    updateUI();
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      chrome.runtime.sendMessage({ type: 'BWD_SAVE_CONFIG', config, source: 'live-preview' }, (res) => {
        if (res && res.ok) {
          refreshTabStatus();
          setStatus('Live preview (chưa lưu vào config.ini)');
        }
      });
    }, 50);
  }

  els.enabledToggle.addEventListener('change', () => {
    config.enabled = els.enabledToggle.checked;
    scheduleLivePreview();
  });

  els.tintColor.addEventListener('input', () => {
    config.tint_color = els.tintColor.value;
    scheduleLivePreview();
  });

  els.tintHex.addEventListener('input', () => {
    const val = els.tintHex.value.trim();
    if (/^#[0-9a-f]{6}$/i.test(val)) {
      config.tint_color = val.toLowerCase();
      scheduleLivePreview();
    }
  });

  document.querySelectorAll('.preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      config.tint_color = btn.dataset.color;
      scheduleLivePreview();
    });
  });

  const bindRange = (input, key, isFloat = false) => {
    input.addEventListener('input', () => {
      config[key] = isFloat ? parseFloat(input.value) : parseInt(input.value, 10);
      scheduleLivePreview();
    });
  };
  bindRange(els.dimIntensity, 'dim_intensity');
  bindRange(els.brightnessCap, 'brightness_cap', true);
  bindRange(els.transparency, 'transparency');
  bindRange(els.whiteThreshold, 'white_threshold');
  bindRange(els.curveGamma, 'curve_gamma', true);

  els.renderMode.addEventListener('change', () => {
    config.render_mode = els.renderMode.value;
    scheduleLivePreview();
  });

  els.toggleSiteBtn.addEventListener('click', () => {
    if (!currentHost) return;
    const set = new Set(config.excluded);
    if (set.has(currentHost)) set.delete(currentHost);
    else set.add(currentHost);
    config.excluded = Array.from(set);
    scheduleLivePreview();
  });

  els.forceRootBtn.addEventListener('click', () => {
    if (!currentHost) return;
    const set = new Set(config.force_root_filter);
    if (set.has(currentHost)) set.delete(currentHost);
    else set.add(currentHost);
    config.force_root_filter = Array.from(set);
    scheduleLivePreview();
  });

  els.reloadIniBtn.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'BWD_RELOAD_INI' }, (res) => {
      if (res && res.ok) {
        config = self.BWDConfig.sanitizeConfig(res.config);
        sourceLabel = 'config.ini';
        els.iniOutput.hidden = true;
        updateUI();
        refreshTabStatus();
        setStatus('Đã nạp lại chuẩn từ config.ini!');
      } else {
        setStatus('Lỗi đọc config.ini');
      }
    });
  });

  els.exportIniBtn.addEventListener('click', async () => {
    const iniText = self.BWDConfig.serializeIni(config);
    els.iniOutput.value = iniText;
    els.iniOutput.hidden = false;
    els.iniOutput.select();
    try {
      await navigator.clipboard.writeText(iniText);
      setStatus('Đã copy chuỗi INI vào Clipboard (dán vào config.ini)');
    } catch {
      setStatus('Đã xuất chuỗi INI bên trên (Ctrl+C để copy)');
    }
  });

  // Init
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs && tabs[0];
    if (tab && tab.id) {
      activeTabId = tab.id;
    }
    if (tab && tab.url) {
      try {
        const u = new URL(tab.url);
        if (u.protocol === 'http:' || u.protocol === 'https:') {
          currentHost = u.hostname.toLowerCase();
          els.hostLabel.textContent = currentHost;
        } else if (u.protocol === 'file:') {
          els.hostLabel.textContent = 'Trang cục bộ (file://)';
        }
      } catch {}
    }
    chrome.runtime.sendMessage({ type: 'BWD_GET_CONFIG' }, (res) => {
      if (res && res.config) {
        config = self.BWDConfig.sanitizeConfig(res.config);
        sourceLabel = (res.meta && res.meta.source) || 'config.ini';
      }
      updateUI();
      refreshTabStatus();
    });
  });
})();
