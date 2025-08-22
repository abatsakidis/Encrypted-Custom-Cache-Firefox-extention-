# Encrypted Custom Cache 

A Firefox extension that intercepts GET responses, stores an **encrypted copy** in IndexedDB, and optionally serves content from a custom cache. This demo ensures your cached data remains secure with a passphrase.

---

## Features

- Intercepts all GET requests on `<all_urls>`.
- Encrypts responses using AES-GCM.
- Stores encrypted data in **IndexedDB**.
- Simple **Options page** to set a passphrase.
- Clear cached data from Options page.
- Browser action icon opens the Options page.
- MV2 compatible for Firefox.

---

## Installation

1. Open Firefox and go to `about:debugging`.
2. Click **This Firefox** → **Load Temporary Add-on**.
3. Select the `manifest.json` of the extension folder.

---

## Usage

1. Click the browser icon to open the **Options page**.
2. Enter a passphrase and click **Save Passphrase**.
3. The extension will encrypt and cache responses for future use.
4. To remove all cached entries, click **Clear Cached Data**.

---

## Files

- `manifest.json` – Extension metadata and permissions.
- `background.js` – Handles caching, encryption, and messaging.
- `options.html` – UI for setting passphrase and clearing cache.
- `options.js` – Script for Options page interactivity.
- `icons/` – Folder containing extension icons (16x16, 32x32, 48x48, 128x128 PNGs).

---

## 📄 Screenshots

![App Screenshot](./screenshot/screen01.jpg)

---

## Security Notes

- Changing the passphrase will make previously cached data unreadable.
- Passphrase is stored securely in IndexedDB; only encrypted responses are stored.
- No data is sent to external servers.

---

## License

MIT License
