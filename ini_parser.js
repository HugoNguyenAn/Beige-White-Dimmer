// Shared INI parser/serializer & SVG feComponentTransfer table generator (v1.1.0)
(function (root) {
  const DEFAULT_CONFIG = {
    enabled: true,
    tint_color: '#f5e6c8',
    dim_intensity: 80,
    brightness_cap: 0.94,
    transparency: 0,
    white_threshold: 80,
    curve_gamma: 1.0,
    render_mode: 'backdrop',
    auto_fallback: true,
    table_steps: 100,
    excluded: [],
    force_root_filter: []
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

  // Exact per-channel transfer function f(x) for SVG <feComponentTransfer type="table">
  // Below threshold: strict identity f(x) = x (no dimming/muddying of dark text or shadows)
  // Above threshold: smoothly compresses toward (tint_c * brightness_cap) scaled by effective strength
  function mapChannel(x, targetC, cfg) {
    const th = cfg.white_threshold / 100;
    if (x <= th) return x;
    const strength = (cfg.dim_intensity / 100) * (1 - cfg.transparency / 100);
    if (strength <= 0) return x;

    const span = Math.max(0.001, 1 - th);
    const t = Math.pow(Math.min(1, (x - th) / span), cfg.curve_gamma);
    const mix = strength * t;
    const out = x * (1 - mix) + targetC * mix;
    return Math.min(1, Math.max(0, out));
  }

  function buildTransferTables(cfgInput) {
    const cfg = sanitizeConfig(cfgInput);
    const [tr, tg, tb] = hexToRgbNorm(cfg.tint_color);
    const cap = cfg.brightness_cap;
    const targets = [tr * cap, tg * cap, tb * cap];
    const steps = cfg.table_steps;

    const makeTable = (targetC) => {
      const vals = new Array(steps + 1);
      for (let i = 0; i <= steps; i++) {
        const x = i / steps;
        const y = mapChannel(x, targetC, cfg);
        vals[i] = y.toFixed(4);
      }
      return vals.join(' ');
    };

    return {
      r: makeTable(targets[0]),
      g: makeTable(targets[1]),
      b: makeTable(targets[2]),
      targets
    };
  }

  function previewRgb(whiteRatio, cfgInput) {
    const cfg = sanitizeConfig(cfgInput);
    const [tr, tg, tb] = hexToRgbNorm(cfg.tint_color);
    const cap = cfg.brightness_cap;
    const r = Math.round(mapChannel(whiteRatio, tr * cap, cfg) * 255);
    const g = Math.round(mapChannel(whiteRatio, tg * cap, cfg) * 255);
    const b = Math.round(mapChannel(whiteRatio, tb * cap, cfg) * 255);
    return [r, g, b];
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
      '; Beige White Dimmer v1.1.0 - Canonical Configuration File (INI)',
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
    DEFAULT_CONFIG,
    parseIni,
    serializeIni,
    sanitizeConfig,
    buildTransferTables,
    previewRgb,
    mapChannel,
    hexToRgbNorm
  };
})(typeof self !== 'undefined' ? self : this);
