// Beige White Dimmer v1.2.0 - GPU Pixel-Level SVG Filter Content Script
// ZERO DOM-scanning, ZERO MutationObserver on page content, ZERO CSS override of site elements.
// Filter graph:
//   - preserve_skin=true : min(R,G,B) whiteness mask -> strictly monotonic weight w(m) -> over SourceGraphic
//   - preserve_skin=false: per-channel strictly monotonic feComponentTransfer tables
//   - kindle_mode=true   : feColorMatrix saturate(0.22) for E-Ink paper feel
//   - edge_contrast > 0  : subtle 3x3 unsharp feConvolveMatrix (edgeMode="duplicate", preserveAlpha="true")
(function () {
  const STORAGE_KEY = 'bwd_config';
  const SVG_ID = '__bwd_svg_defs__';
  const FILTER_ID = '__bwd_svg_filter__';
  const OVERLAY_ID = '__bwd_backdrop_overlay__';
  const STYLE_ID = '__bwd_filter_style__';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  let currentConfig = null;
  let lastAppliedMode = 'off';

  function svgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        el.setAttribute(k, String(v));
      }
    }
    return el;
  }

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
    const data = self.BWDConfig.buildFilterData(cfg);
    let svg = document.getElementById(SVG_ID);
    if (!svg) {
      svg = svgEl('svg', { id: SVG_ID, 'aria-hidden': 'true', width: '0', height: '0' });
      // Must NOT use display:none (Chromium can skip resolving filter URLs inside display:none SVGs)
      svg.style.cssText =
        'position:fixed !important;top:0 !important;left:0 !important;width:0 !important;height:0 !important;' +
        'overflow:hidden !important;pointer-events:none !important;opacity:0 !important;z-index:-1 !important;';
      (document.documentElement || document.body).appendChild(svg);
    }

    let filter = svg.querySelector(`#${FILTER_ID}`);
    if (!filter) {
      const defs = svgEl('defs');
      filter = svgEl('filter', {
        id: FILTER_ID,
        // CRITICAL: sRGB so thresholds match CSS rgb() values directly
        'color-interpolation-filters': 'sRGB',
        x: '0%',
        y: '0%',
        width: '100%',
        height: '100%'
      });
      defs.appendChild(filter);
      svg.textContent = '';
      svg.appendChild(defs);
    }

    filter.textContent = '';
    const effStrength = (cfg.dim_intensity / 100) * (1 - cfg.transparency / 100);
    let currentRef = 'SourceGraphic';

    if (effStrength > 0) {
      if (cfg.preserve_skin) {
        // Extract R, G, B with alpha=1 so feBlend mode="darken" avoids premultiplied alpha errors
        filter.appendChild(
          svgEl('feColorMatrix', {
            in: 'SourceGraphic',
            type: 'matrix',
            values: '1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1',
            result: 'bwd_r'
          })
        );
        filter.appendChild(
          svgEl('feColorMatrix', {
            in: 'SourceGraphic',
            type: 'matrix',
            values: '0 1 0 0 0  0 1 0 0 0  0 1 0 0 0  0 0 0 0 1',
            result: 'bwd_g'
          })
        );
        filter.appendChild(
          svgEl('feColorMatrix', {
            in: 'SourceGraphic',
            type: 'matrix',
            values: '0 0 1 0 0  0 0 1 0 0  0 0 1 0 0  0 0 0 0 1',
            result: 'bwd_b'
          })
        );
        filter.appendChild(
          svgEl('feBlend', { in: 'bwd_r', in2: 'bwd_g', mode: 'darken', result: 'bwd_rg' })
        );
        filter.appendChild(
          svgEl('feBlend', { in: 'bwd_rg', in2: 'bwd_b', mode: 'darken', result: 'bwd_min' })
        );

        const [tr, tg, tb] = data.targets;
        filter.appendChild(
          svgEl('feColorMatrix', {
            in: 'bwd_min',
            type: 'matrix',
            values: `0 0 0 0 ${tr.toFixed(4)}  0 0 0 0 ${tg.toFixed(4)}  0 0 0 0 ${tb.toFixed(4)}  1 0 0 0 0`,
            result: 'bwd_mask_raw'
          })
        );

        const transfer = svgEl('feComponentTransfer', { in: 'bwd_mask_raw', result: 'bwd_mask' });
        transfer.appendChild(svgEl('feFuncR', { type: 'identity' }));
        transfer.appendChild(svgEl('feFuncG', { type: 'identity' }));
        transfer.appendChild(svgEl('feFuncB', { type: 'identity' }));
        transfer.appendChild(svgEl('feFuncA', { type: 'table', tableValues: data.w }));
        filter.appendChild(transfer);

        filter.appendChild(
          svgEl('feComposite', {
            in: 'bwd_mask',
            in2: 'SourceGraphic',
            operator: 'over',
            result: 'bwd_dimmed'
          })
        );
      } else {
        const transfer = svgEl('feComponentTransfer', { in: 'SourceGraphic', result: 'bwd_dimmed' });
        transfer.appendChild(svgEl('feFuncR', { type: 'table', tableValues: data.r }));
        transfer.appendChild(svgEl('feFuncG', { type: 'table', tableValues: data.g }));
        transfer.appendChild(svgEl('feFuncB', { type: 'table', tableValues: data.b }));
        transfer.appendChild(svgEl('feFuncA', { type: 'identity' }));
        filter.appendChild(transfer);
      }
      currentRef = 'bwd_dimmed';
    }

    if (cfg.kindle_mode) {
      filter.appendChild(
        svgEl('feColorMatrix', {
          in: currentRef,
          type: 'saturate',
          values: '0.22',
          result: 'bwd_toned'
        })
      );
      currentRef = 'bwd_toned';
    }

    if (cfg.edge_contrast > 0) {
      const k = (cfg.edge_contrast / 100) * 0.35;
      const center = (1 + 4 * k).toFixed(4);
      const side = (-k).toFixed(4);
      filter.appendChild(
        svgEl('feConvolveMatrix', {
          in: currentRef,
          order: '3',
          kernelMatrix: `0 ${side} 0 ${side} ${center} ${side} 0 ${side} 0`,
          divisor: '1',
          bias: '0',
          edgeMode: 'duplicate',
          preserveAlpha: 'true'
        })
      );
    }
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
    if (!cfg.enabled || isHostInList(cfg.excluded) || (effStrength <= 0 && !cfg.kindle_mode && cfg.edge_contrast <= 0)) {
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

  chrome.storage.local.get([STORAGE_KEY], (data) => {
    const initial = data && data[STORAGE_KEY] ? data[STORAGE_KEY] : self.BWDConfig.DEFAULT_CONFIG;
    applyConfig(initial);
  });

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      () => {
        if (currentConfig && lastAppliedMode !== 'off') {
          if (!document.getElementById(SVG_ID) || (lastAppliedMode === 'backdrop' && !document.getElementById(OVERLAY_ID))) {
            applyConfig(currentConfig);
          }
        }
      },
      { once: true }
    );
  }
})();
