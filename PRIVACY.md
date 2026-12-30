# Privacy & Security Policy — Beige White Dimmer

**Beige White Dimmer** is free, open-source software (MIT License) built to run **100% locally** inside your browser.

## What we collect
- **Nothing.** Zero analytics, zero telemetry, zero cookies, zero tracking pixels, zero external network requests.

## Permissions explained
| Permission | Why it is needed |
| :--- | :--- |
| `storage` | Saves your local preferences (tint color, sliders, excluded domains) in `chrome.storage.local` on your own device only. |
| `activeTab` | Reads the current tab's hostname so you can toggle or apply per-domain fallback from the popup. |
| `tabs` | Broadcasts live configuration changes to open tabs when you adjust sliders or press `Alt+Shift+W`. |
| `<all_urls>` | Injects the lightweight GPU SVG filter on web pages you browse so white glare is dimmed immediately from `document_start`. |

## Network access
- This extension makes **no external HTTP/HTTPS requests**. The only `fetch` call reads the bundled local file `config.ini` via `chrome.runtime.getURL('config.ini')`.

## Reporting a security issue
If you spot a bug or security concern, please open an issue on [GitHub Issues](https://github.com/HugoNguyenAn/Beige-White-Dimmer/issues).
