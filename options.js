document.addEventListener('DOMContentLoaded', () => {
  const passInput = document.querySelector('#pw');
  const saveBtn = document.querySelector('#save');
  const clearCacheBtn = document.querySelector('#clear');
  const statusEl = document.querySelector('#status');

  // Load saved passphrase
  async function loadPassphrase() {
    try {
      const resp = await browser.runtime.sendMessage({ type: 'get-password' });
      if (resp && resp.value) {
        passInput.value = resp.value;
      }
    } catch (e) {
      console.error('Failed to load passphrase:', e);
    }
  }

  loadPassphrase();

  // Save passphrase
  saveBtn.addEventListener('click', async () => {
    const val = passInput.value;
    try {
      const resp = await browser.runtime.sendMessage({ type: 'set-password', password: val });
      if (resp && resp.ok) {
        statusEl.textContent = 'Passphrase saved successfully';
        statusEl.className = 'ok';
      } else {
        statusEl.textContent = 'Error saving passphrase';
        statusEl.className = 'err';
      }
    } catch (e) {
      console.error(e);
      statusEl.textContent = 'Error saving passphrase';
      statusEl.className = 'err';
    }
  });

  // Clear cache
  clearCacheBtn.addEventListener('click', async () => {
    try {
      const resp = await browser.runtime.sendMessage({ type: 'clear-cache' });
      if (resp && resp.ok) {
        statusEl.textContent = 'Cache cleared';
        statusEl.className = 'ok';
      } else {
        statusEl.textContent = 'Error clearing cache';
        statusEl.className = 'err';
      }
    } catch (e) {
      console.error(e);
      statusEl.textContent = 'Error clearing cache';
      statusEl.className = 'err';
    }
  });
});
