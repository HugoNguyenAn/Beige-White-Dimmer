# Graph Report - beovl  (2026-12-28)

## Corpus Check
- 6 files · ~6,002 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .ini 1, .bat 1)

## Summary
- 64 nodes · 92 edges · 7 communities
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 7 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5ea6f526`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ini_parser.js
- manifest.json
- applyConfig
- action
- popup.js
- background.js
- toggle-dimmer

## God Nodes (most connected - your core abstractions)
1. `sanitizeConfig()` - 9 edges
2. `applyConfig()` - 8 edges
3. `buildFilterData()` - 6 edges
4. `previewPixelRgb()` - 6 edges
5. `resolveRenderMode()` - 4 edges
6. `action` - 4 edges
7. `default_icon` - 4 edges
8. `icons` - 4 edges
9. `updateUI()` - 4 edges
10. `scheduleLivePreview()` - 4 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (7 total, 0 thin omitted)

### Community 0 - "ini_parser.js"
Cohesion: 0.27
Nodes (15): applyKindleDesat(), buildFilterData(), buildMonotonicCurve(), clamp(), hexToRgbNorm(), normalizeBool(), normalizeHex(), normalizeList() (+7 more)

### Community 1 - "manifest.json"
Cohesion: 0.13
Nodes (14): background, service_worker, content_scripts, description, host_permissions, icons, 128, 16 (+6 more)

### Community 2 - "applyConfig"
Cohesion: 0.44
Nodes (8): applyConfig(), applyModeStyle(), ensureSvgFilter(), isHostInList(), removeAll(), resolveRenderMode(), supportsBackdropSvgUrl(), svgEl()

### Community 3 - "action"
Cohesion: 0.29
Nodes (7): action, default_icon, default_popup, default_title, 128, 16, 48

### Community 4 - "popup.js"
Cohesion: 0.52
Nodes (6): matchesMode(), refreshTabStatus(), scheduleLivePreview(), setStatus(), updateSwatch(), updateUI()

### Community 5 - "background.js"
Cohesion: 0.60
Nodes (3): applyCanonicalIni(), broadcastConfig(), loadCanonicalIni()

### Community 6 - "toggle-dimmer"
Cohesion: 0.40
Nodes (5): commands, toggle-dimmer, default, description, suggested_key

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `action` connect `action` to `manifest.json`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `manifest.json` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `commands` connect `toggle-dimmer` to `manifest.json`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._