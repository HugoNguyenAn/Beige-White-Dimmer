# Graph Report - beovl  (2026-12-28)

## Corpus Check
- 6 files · ~3,687 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .ini 1, .bat 1)

## Summary
- 58 nodes · 80 edges · 9 communities (8 shown, 1 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 7 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0fa1f7b8`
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
- icons
- background

## God Nodes (most connected - your core abstractions)
1. `sanitizeConfig()` - 9 edges
2. `applyConfig()` - 8 edges
3. `resolveRenderMode()` - 4 edges
4. `hexToRgbNorm()` - 4 edges
5. `buildTransferTables()` - 4 edges
6. `previewRgb()` - 4 edges
7. `action` - 4 edges
8. `default_icon` - 4 edges
9. `icons` - 4 edges
10. `scheduleLivePreview()` - 4 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (9 total, 1 thin omitted)

### Community 0 - "ini_parser.js"
Cohesion: 0.36
Nodes (11): buildTransferTables(), clamp(), hexToRgbNorm(), mapChannel(), normalizeBool(), normalizeHex(), normalizeList(), parseIni() (+3 more)

### Community 1 - "manifest.json"
Cohesion: 0.22
Nodes (8): content_scripts, description, host_permissions, manifest_version, name, permissions, version, web_accessible_resources

### Community 2 - "applyConfig"
Cohesion: 0.50
Nodes (7): applyConfig(), applyModeStyle(), ensureSvgFilter(), isHostInList(), removeAll(), resolveRenderMode(), supportsBackdropSvgUrl()

### Community 3 - "action"
Cohesion: 0.29
Nodes (7): action, default_icon, default_popup, default_title, 128, 16, 48

### Community 4 - "popup.js"
Cohesion: 0.60
Nodes (5): refreshTabStatus(), scheduleLivePreview(), setStatus(), updateSwatch(), updateUI()

### Community 5 - "background.js"
Cohesion: 0.60
Nodes (3): applyCanonicalIni(), broadcastConfig(), loadCanonicalIni()

### Community 6 - "toggle-dimmer"
Cohesion: 0.40
Nodes (5): commands, toggle-dimmer, default, description, suggested_key

### Community 7 - "icons"
Cohesion: 0.50
Nodes (4): icons, 128, 16, 48

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `action` connect `action` to `manifest.json`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Why does `commands` connect `toggle-dimmer` to `manifest.json`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._