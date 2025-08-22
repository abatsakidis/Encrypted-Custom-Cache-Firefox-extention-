// ───────────────────────────────────────────────
// background.js (MV2 Firefox)
// ───────────────────────────────────────────────
const DB_NAME = 'enc-cache-db';
const DB_VERSION = 1;
const STORE = 'cache';
const META = 'meta';

// IndexedDB helpers
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const os = db.createObjectStore(STORE, { keyPath: 'url' });
        os.createIndex('expiry', 'expiry');
      }
      if (!db.objectStoreNames.contains(META)) {
        db.createObjectStore(META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idbGet(storeName, key) {
  return openDB().then(db => new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));
}

function idbPut(storeName, value) {
  return openDB().then(db => new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.put(value);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  }));
}

function idbDelete(storeName, key) {
  return openDB().then(db => new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  }));
}

// Crypto helpers
const PBKDF2_ITERS = 150000;
const KEY_LEN = 256;

async function getOrCreateSalt() {
  let saltRec = await idbGet(META, 'salt');
  if (!saltRec) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    await idbPut(META, { key: 'salt', value: Array.from(salt) });
    return salt;
  }
  return new Uint8Array(saltRec.value);
}

async function deriveKey(password) {
  const enc = new TextEncoder();
  const salt = await getOrCreateSalt();
  const baseKey = await crypto.subtle.importKey(
    'raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveKey']
  );
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERS, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: KEY_LEN },
    false,
    ['encrypt', 'decrypt']
  );
  return key;
}

async function getActiveKey() {
  const rec = await idbGet(META, 'password');
  if (!rec || !rec.value) throw new Error('No passphrase set. Open options to set one.');
  return deriveKey(rec.value);
}

async function encryptBytes(plainBytes) {
  const key = await getActiveKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plainBytes);
  return { ct: new Uint8Array(ct), iv };
}

async function decryptBytes(ctBytes, iv) {
  const key = await getActiveKey();
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ctBytes);
  return new Uint8Array(pt);
}

// Messaging API
browser.runtime.onMessage.addListener(async (msg) => {
  if (!msg || !msg.type) return;

  switch(msg.type) {
    case 'set-password':
      if (msg.password) {
        await idbPut(META, { key: 'password', value: msg.password });
        return { ok: true };
      }
      return { ok: false, error: 'No password provided' };

    case 'get-password':
      const rec = await idbGet(META, 'password');
      return { value: rec ? rec.value : '' };

    case 'clear-cache':
      const db = await openDB();
      const tx = db.transaction(STORE, 'readwrite');
      const store = tx.objectStore(STORE);
      await new Promise((resolve, reject) => {
        const req = store.clear();
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
      return { ok: true };
  }
});

// Open Options page on browser icon click
browser.browserAction.onClicked.addListener(() => {
  browser.runtime.openOptionsPage();
});
