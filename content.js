// Beige White Dimmer v1.1.0 - GPU Pixel-Level SVG Filter Content Script
// ZERO DOM-scanning, ZERO MutationObserver on page content, ZERO CSS override of site elements.
// Uses SVG <feComponentTransfer type="table"> in sRGB color space via:
//   1. backdrop-filter: url(#__bwd_svg_filter__) on a fixed pointer-events:none overlay (default)
//   2. html { filter: url(#__bwd_svg_filter__) } fallback when backdrop-filter isn't supported or site is listed
(function () {
  const STORAGE_KEY = 'bwd_config';
  const SVG_ID = '__bwd_svg_defs__';
  const FILTER_ID = '__bwd_svg_filter__';
  const OVERLAY_ID = '__bwd_backdrop_overlay__';
  const STYLE_ID = '__bwd_filter_style__';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  let currentConfig = null;
  let lastAppliedMode = 'off';

  function isHostInList(list) {
    if (!Array.isArray(list) || list.length === 0) return false;
    const host = (location.hostname || '').toLowerCase();
    if (!host) return false;
    return list.some((entry) => {
      const e = String(entry).trim().toLowerCase();
      if (!e) return false;
      return host === e || host.endsWith('.' + e);
    });
  }

  function supportsBackdropSvgUrl() {
    try {
      return (
        typeof CSS !== 'undefined' &&
        typeof CSS.supports === 'function' &&
        (CSS.supports('backdrop-filter', `url(#${FILTER_ID})`) ||
          CSS.supports('-webkit-backdrop-filter', `url(#${FILTER_ID})`))
      );
    } catch {
      return false;
    }
  }

  function removeAll() {
    const svg = document.getElementById(SVG_ID);
    if (svg) svg.remove();
    const overlay = document.getElementById(OVERLAY_ID);
    if (overlay) overlay.remove();
    const style = document.getElementById(STYLE_ID);
    if (style) style.remove();
    lastAppliedMode = 'off';
  }

  function ensureSvgFilter(cfg) {
    const tables = self.BWDConfig.buildTransferTables(cfg);
    let svg = document.getElementById(SVG_ID);
    if (!svg) {
      svg = document.createElementNS(SVG_NS, 'svg');
      svg.id = SVG_ID;
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('width', '0');
      svg.setAttribute('height', '0');
      // Must NOT use display:none (Chromium can skip resolving filter URLs inside display:none SVGs)
      svg.style.cssText =
        'position:fixed !important;top:0 !important;left:0 !important;width:0 !important;height:0 !important;' +
        'overflow:hidden !important;pointer-events:none !important;opacity:0 !important;z-index:-1 !important;';
      (document.documentElement || document.body).appendChild(svg);
    }

    let filter = svg.querySelector(`#${FILTER_ID}`);
    if (!filter) {
      const defs = document.createElementNS(SVG_NS, 'defs');
      filter = document.createElementNS(SVG_NS, 'filter');
      filter.id = FILTER_ID;
      // CRITICAL: sRGB so threshold 0.80 matches CSS rgb(204,204,204) directly (default SVG is linearRGB!)
      filter.setAttribute('color-interpolation-filters', 'sRGB');
      filter.setAttribute('x', '0%');
      filter.setAttribute('y', '0%');
      filter.setAttribute('width', '100%');
      filter.setAttribute('height', '100%');

      const transfer = document.createElementNS(SVG_NS, 'feComponentTransfer');
      const fnR = document.createElementNS(SVG_NS, 'feFuncR');
      const fnG = document.createElementNS(SVG_NS, 'feFuncG');
      const fnB = document.createElementNS(SVG_NS, 'feFuncB');
      const fnA = document.createElementNS(SVG_NS, 'feFuncA');

      fnR.setAttribute('type', 'table');
      fnG.setAttribute('type', 'table');
      fnB.setAttribute('type', 'table');
      fnA.setAttribute('type', 'identity');

      transfer.appendChild(fnR);
      transfer.appendChild(fnG);
      transfer.appendChild(fnB);
      transfer.appendChild(fnA);
      filter.appendChild(transfer);
      defs.appendChild(filter);
      svg.textContent = '';
      svg.appendChild(defs);
    }

    const transfer = filter.querySelector('feComponentTransfer');
    transfer.querySelector('feFuncR').setAttribute('tableValues', tables.r);
    transfer.querySelector('feFuncG').setAttribute('tableValues', tables.g);
    transfer.querySelector('feFuncB').setAttribute('tableValues', tables.b);
  }

  function resolveRenderMode(cfg) {
    if (cfg.render_mode === 'root_filter') return 'root_filter';
    if (isHostInList(cfg.force_root_filter)) return 'root_filter';
    if (cfg.auto_fallback && !supportsBackdropSvgUrl()) return 'root_filter';
    return 'backdrop';
  }

  function applyModeStyle(mode) {
    let style = document.getElementById(STYLE_ID);
    if (!style) {
      style = document.createElement('style');
      style.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(style);
    }

    const existingOverlay = document.getElementById(OVERLAY_ID);

    if (mode === 'backdrop') {
      style.textContent = `
        #${OVERLAY_ID} {
          position: fixed !important;
          inset: 0 !important;
          width: 100vw !important;
          height: 100vh !important;
          margin: 0 !important;
          padding: 0 !important;
          border: 0 !important;
          pointer-events: none !important;
          z-index: 2147483647 !important;
          /* Tiny non-zero alpha keeps Chromium's backdrop sampling path active */
          background-color: rgba(255, 255, 255, 0.001) !important;
          -webkit-backdrop-filter: url(#${FILTER_ID}) !important;
          backdrop-filter: url(#${FILTER_ID}) !important;
          transform: translateZ(0) !important;
          will-change: backdrop-filter !important;
        }
      `;
      if (!existingOverlay) {
        const overlay = document.createElement('div');
        overlay.id = OVERLAY_ID;
        overlay.setAttribute('aria-hidden', 'true');
        (document.documentElement || document.body).appendChild(overlay);
      }
    } else {
      if (existingOverlay) existingOverlay.remove();
      style.textContent = `
        html {
          filter: url(#${FILTER_ID}) !important;
        }
      `;
    }

    lastAppliedMode = mode;
  }

  function applyConfig(rawCfg) {
    const cfg = self.BWDConfig.sanitizeConfig(rawCfg);
    currentConfig = cfg;

    const effStrength = (cfg.dim_intensity / 100) * (1 - cfg.transparency / 100);
    if (!cfg.enabled || isHostInList(cfg.excluded) || (effStrength <= 0 && cfg.brightness_cap >= 1)) {
      removeAll();
      return;
    }

    if (!document.documentElement) {
      document.addEventListener('DOMContentLoaded', () => applyConfig(cfg), { once: true });
      return;
    }

    const mode = resolveRenderMode(cfg);
    ensureSvgFilter(cfg);
    applyModeStyle(mode);
  }

  // Expose lightweight runtime status for popup inspection
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || !msg.type) return false;
    if (msg.type === 'BWD_CONFIG_UPDATED') {
      applyConfig(msg.config);
      sendResponse({ ok: true, activeMode: lastAppliedMode });
      return true;
    }
    if (msg.type === 'BWD_GET_TAB_STATUS') {
      sendResponse({
        activeMode: lastAppliedMode,
        backdropSupported: supportsBackdropSvgUrl(),
        excluded: currentConfig ? isHostInList(currentConfig.excluded) : false
      });
      return true;
    }
    return false;
  });

  // Load initial state immediately at document_start to minimize white flash
  chrome.storage.local.get([STORAGE_KEY], (data) => {
    const initial = data && data[STORAGE_KEY] ? data[STORAGE_KEY] : self.BWDConfig.DEFAULT_CONFIG;
    applyConfig(initial);
  });

  // Keep overlay attached if a SPA replaces body/head nodes (minimal check, no subtree observer)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      if (currentConfig && lastAppliedMode !== 'off') {
        if (!document.getElementById(SVG_ID) || (lastAppliedMode === 'backdrop' && !document.getElementById(OVERLAY_ID))) {
          applyConfig(currentConfig);
        }
      }
    }, { once: true });
  }
})();
