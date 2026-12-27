// Shared INI parser/serializer & strictly monotonic SVG filter curve builder (v1.2.0)
(function (root) {
  const VERSION = '1.2.0';

  const DEFAULT_CONFIG = {
    enabled: true,
    tint_color: '#f5e6c8',
    dim_intensity: 80,
    brightness_cap: 0.94,
    transparency: 0,
    white_threshold: 80,
    curve_gamma: 1.0,
    edge_contrast: 25,
    preserve_skin: true,
    kindle_mode: false,
    render_mode: 'backdrop',
    auto_fallback: true,
    table_steps: 100,
    excluded: [],
    force_root_filter: []
  };

  const PRESET_MODES = {
    default: {
      tint_color: '#f5e6c8',
      dim_intensity: 80,
      brightness_cap: 0.94,
      transparency: 0,
      white_threshold: 80,
      curve_gamma: 1.0,
      edge_contrast: 25,
      preserve_skin: true,
      kindle_mode: false
    },
    deep: {
      tint_color: '#e8dcc0',
      dim_intensity: 88,
      brightness_cap: 0.78,
      transparency: 0,
      white_threshold: 72,
      curve_gamma: 1.0,
      edge_contrast: 32,
      preserve_skin: true,
      kindle_mode: false
    },
    kindle: {
      tint_color: '#ebe4d5',
      dim_intensity: 78,
      brightness_cap: 0.88,
      transparency: 0,
      white_threshold: 76,
      curve_gamma: 1.0,
      edge_contrast: 45,
      preserve_skin: true,
      kindle_mode: true
    }
  };

  function clamp(num, min, max, fallback) {
    const n = Number(num);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function normalizeHex(val, fallback) {
    if (typeof val !== 'string') return fallback;
    const s = val.trim();
    if (/^#[0-9a-f]{6}$/i.test(s)) return s.toLowerCase();
    if (/^#[0-9a-f]{3}$/i.test(s)) {
      return '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
    }
    return fallback;
  }

  function normalizeBool(val, fallback) {
    if (typeof val === 'boolean') return val;
    if (typeof val === 'string') {
      const s = val.trim().toLowerCase();
      if (s === 'true' || s === '1' || s === 'yes' || s === 'on') return true;
      if (s === 'false' || s === '0' || s === 'no' || s === 'off') return false;
    }
    return fallback;
  }

  function normalizeList(val) {
    if (Array.isArray(val)) {
      return val.map((x) => String(x).trim().toLowerCase()).filter(Boolean);
    }
    if (typeof val === 'string') {
      return val
        .split(/[\n,;]+/)
        .map((x) => x.trim().toLowerCase())
        .filter(Boolean);
    }
    return [];
  }

  function sanitizeConfig(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    return {
      enabled: normalizeBool(src.enabled, DEFAULT_CONFIG.enabled),
      tint_color: normalizeHex(src.tint_color, DEFAULT_CONFIG.tint_color),
      dim_intensity: Math.round(clamp(src.dim_intensity, 0, 100, DEFAULT_CONFIG.dim_intensity)),
      brightness_cap: Number(clamp(src.brightness_cap, 0.5, 1.0, DEFAULT_CONFIG.brightness_cap).toFixed(2)),
      transparency: Math.round(clamp(src.transparency, 0, 100, DEFAULT_CONFIG.transparency)),
      white_threshold: Math.round(clamp(src.white_threshold, 0, 99, DEFAULT_CONFIG.white_threshold)),
      curve_gamma: Number(clamp(src.curve_gamma, 0.2, 4.0, DEFAULT_CONFIG.curve_gamma).toFixed(2)),
      edge_contrast: Math.round(clamp(src.edge_contrast, 0, 100, DEFAULT_CONFIG.edge_contrast)),
      preserve_skin: normalizeBool(src.preserve_skin, DEFAULT_CONFIG.preserve_skin),
      kindle_mode: normalizeBool(src.kindle_mode, DEFAULT_CONFIG.kindle_mode),
      render_mode: src.render_mode === 'root_filter' ? 'root_filter' : 'backdrop',
      auto_fallback: normalizeBool(src.auto_fallback, DEFAULT_CONFIG.auto_fallback),
      table_steps: Math.round(clamp(src.table_steps, 32, 256, DEFAULT_CONFIG.table_steps)),
      excluded: src.excluded !== undefined ? normalizeList(src.excluded) : [],
      force_root_filter: src.force_root_filter !== undefined ? normalizeList(src.force_root_filter) : []
    };
  }

  function hexToRgbNorm(hex) {
    const clean = normalizeHex(hex, '#f5e6c8').slice(1);
    return [
      parseInt(clean.slice(0, 2), 16) / 255,
      parseInt(clean.slice(2, 4), 16) / 255,
      parseInt(clean.slice(4, 6), 16) / 255
    ];
  }

  function rgbToLuma(r, g, b) {
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  // Build a strictly monotonically increasing curve y(x) from x=0..1 blended toward targetVal,
  // auto-relaxing effectiveThreshold below output(1.0) so highlights never fold backward.
  function buildMonotonicCurve(thPct, targetVal, dimPct, transPct, gamma, steps) {
    const thCfg = thPct / 100;
    const strength = (dimPct / 100) * (1 - transPct / 100);
    const ys = new Array(steps + 1);
    const ws = new Array(steps + 1);

    if (strength <= 0 || targetVal >= 0.999) {
      for (let i = 0; i <= steps; i++) {
        ys[i] = i / steps;
        ws[i] = 0;
      }
      return { weights: ws, outputs: ys, effectiveThreshold: thCfg };
    }

    // Preserve at least 16% top-end gradient headroom so #FFFFFF remains clearly brighter than #F5F5F5
    const sEff = Math.min(strength, 0.84);
    const yEnd = 1 * (1 - sEff) + targetVal * sEff;

    const minDelta = Math.max(0.08, 0.55 * (1 - thCfg));
    const effTh = Math.max(0.10, Math.min(thCfg, yEnd - minDelta));
    const span = Math.max(0.001, 1 - effTh);

    const yMins = new Array(steps + 1);
    const yMaxs = new Array(steps + 1);

    for (let i = 0; i <= steps; i++) {
      const x = i / steps;
      if (x <= effTh) {
        yMins[i] = x;
        yMaxs[i] = x;
        ys[i] = x;
      } else {
        const yLo = x * (1 - sEff) + targetVal * sEff;
        yMins[i] = Math.min(x, yLo);
        yMaxs[i] = Math.max(x, yLo);
        const t = Math.min(1, (x - effTh) / span);
        const w = sEff * Math.pow(t, gamma);
        ys[i] = x * (1 - w) + targetVal * w;
      }
    }

    const dx = 1 / steps;
    const avgSlope = Math.max(0.05, (yEnd - effTh) / span);
    const eps = Math.max(1e-4, 0.72 * dx * Math.min(1 - sEff, avgSlope));

    // Backward clamp: prevent any downward dip anywhere below x = 1.0
    ys[steps] = yEnd;
    for (let i = steps - 1; i >= 0; i--) {
      const x = i / steps;
      if (x <= effTh) break;
      const hi = Math.min(yMaxs[i], ys[i + 1] - eps);
      ys[i] = Math.max(yMins[i], Math.min(hi, ys[i]));
    }

    // Forward guard: guarantee strict monotonicity y[i] > y[i - 1]
    for (let i = 1; i <= steps; i++) {
      const x = i / steps;
      if (x <= effTh) continue;
      if (ys[i] <= ys[i - 1]) {
        ys[i] = Math.min(yMaxs[i], Math.max(yMins[i], ys[i - 1] + eps));
      }
    }

    for (let i = 0; i <= steps; i++) {
      const x = i / steps;
      if (x <= effTh || Math.abs(x - targetVal) < 1e-4) {
        ws[i] = 0;
      } else {
        ws[i] = Math.max(0, Math.min(sEff, (x - ys[i]) / (x - targetVal)));
        ys[i] = x * (1 - ws[i]) + targetVal * ws[i];
      }
    }

    return { weights: ws, outputs: ys, effectiveThreshold: effTh };
  }

  function sampleArray(arr, ratio) {
    const clamped = Math.min(1, Math.max(0, ratio));
    const idx = clamped * (arr.length - 1);
    const lo = Math.floor(idx);
    const hi = Math.min(arr.length - 1, lo + 1);
    const frac = idx - lo;
    return arr[lo] * (1 - frac) + arr[hi] * frac;
  }

  function buildFilterData(cfgInput) {
    const cfg = sanitizeConfig(cfgInput);
    const [tr, tg, tb] = hexToRgbNorm(cfg.tint_color);
    const cap = cfg.brightness_cap;
    const targets = [tr * cap, tg * cap, tb * cap];
    const targetLuma = rgbToLuma(targets[0], targets[1], targets[2]);
    const steps = cfg.table_steps;

    const maskCurve = buildMonotonicCurve(
      cfg.white_threshold,
      targetLuma,
      cfg.dim_intensity,
      cfg.transparency,
      cfg.curve_gamma,
      steps
    );

    const rCurve = buildMonotonicCurve(cfg.white_threshold, targets[0], cfg.dim_intensity, cfg.transparency, cfg.curve_gamma, steps);
    const gCurve = buildMonotonicCurve(cfg.white_threshold, targets[1], cfg.dim_intensity, cfg.transparency, cfg.curve_gamma, steps);
    const bCurve = buildMonotonicCurve(cfg.white_threshold, targets[2], cfg.dim_intensity, cfg.transparency, cfg.curve_gamma, steps);

    const format = (arr) => arr.map((v) => v.toFixed(4)).join(' ');

    return {
      w: format(maskCurve.weights),
      r: format(rCurve.outputs),
      g: format(gCurve.outputs),
      b: format(bCurve.outputs),
      weights: maskCurve.weights,
      rOutputs: rCurve.outputs,
      gOutputs: gCurve.outputs,
      bOutputs: bCurve.outputs,
      targets,
      targetLuma,
      effectiveThreshold: Math.round(
        (cfg.preserve_skin ? maskCurve.effectiveThreshold : Math.min(rCurve.effectiveThreshold, gCurve.effectiveThreshold, bCurve.effectiveThreshold)) * 100
      )
    };
  }

  function applyKindleDesat(r, g, b, enabled) {
    if (!enabled) return [r, g, b];
    const sat = 0.22;
    const lum = rgbToLuma(r, g, b);
    return [
      lum + (r - lum) * sat,
      lum + (g - lum) * sat,
      lum + (b - lum) * sat
    ];
  }

  function previewPixelRgb(rgb255, cfgInput, filterData) {
    const cfg = sanitizeConfig(cfgInput);
    const data = filterData || buildFilterData(cfg);
    let r = rgb255[0] / 255;
    let g = rgb255[1] / 255;
    let b = rgb255[2] / 255;

    if (cfg.enabled) {
      if (cfg.preserve_skin) {
        const m = Math.min(r, g, b);
        const w = sampleArray(data.weights, m);
        r = r * (1 - w) + data.targets[0] * w;
        g = g * (1 - w) + data.targets[1] * w;
        b = b * (1 - w) + data.targets[2] * w;
      } else {
        r = sampleArray(data.rOutputs, r);
        g = sampleArray(data.gOutputs, g);
        b = sampleArray(data.bOutputs, b);
      }
      [r, g, b] = applyKindleDesat(r, g, b, cfg.kindle_mode);
    }

    return [
      Math.round(Math.min(1, Math.max(0, r)) * 255),
      Math.round(Math.min(1, Math.max(0, g)) * 255),
      Math.round(Math.min(1, Math.max(0, b)) * 255)
    ];
  }

  function previewRgb(whiteRatio, cfgInput, filterData) {
    const v = Math.round(Math.min(1, Math.max(0, whiteRatio)) * 255);
    return previewPixelRgb([v, v, v], cfgInput, filterData);
  }

  function parseIni(text) {
    const raw = {};
    if (typeof text !== 'string') return sanitizeConfig(raw);
    const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
    for (const originalLine of lines) {
      const line = originalLine.trim();
      if (!line || line.startsWith(';') || line.startsWith('#') || (line.startsWith('[') && line.endsWith(']'))) {
        continue;
      }
      const eq = line.indexOf('=');
      if (eq <= 0) continue;
      const key = line.slice(0, eq).trim().toLowerCase();
      let val = line.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      } else {
        const semi = val.search(/\s+;/);
        if (semi !== -1) val = val.slice(0, semi).trim();
      }
      raw[key] = val;
    }
    return sanitizeConfig(raw);
  }

  function serializeIni(cfgInput) {
    const c = sanitizeConfig(cfgInput);
    return [
      `; Beige White Dimmer v${VERSION} - Canonical Configuration File (INI)`,
      '; Exported from popup live-preview. Save into config.ini then click "Reload từ INI".',
      '',
      '[general]',
      `enabled = ${c.enabled}`,
      `tint_color = ${c.tint_color}`,
      `dim_intensity = ${c.dim_intensity}`,
      `brightness_cap = ${c.brightness_cap}`,
      `transparency = ${c.transparency}`,
      `white_threshold = ${c.white_threshold}`,
      `curve_gamma = ${c.curve_gamma}`,
      `edge_contrast = ${c.edge_contrast}`,
      `preserve_skin = ${c.preserve_skin}`,
      `kindle_mode = ${c.kindle_mode}`,
      `render_mode = ${c.render_mode}`,
      `auto_fallback = ${c.auto_fallback}`,
      `table_steps = ${c.table_steps}`,
      '',
      '[sites]',
      `excluded = ${c.excluded.join(', ')}`,
      `force_root_filter = ${c.force_root_filter.join(', ')}`,
      ''
    ].join('\n');
  }

  root.BWDConfig = {
    VERSION,
    DEFAULT_CONFIG,
    PRESET_MODES,
    parseIni,
    serializeIni,
    sanitizeConfig,
    buildTransferTables: buildFilterData,
    buildFilterData,
    previewRgb,
    previewPixelRgb,
    hexToRgbNorm
  };
})(typeof self !== 'undefined' ? self : this);
