(() => {
  const gate = document.getElementById('turnstile-gate');
  const container = document.getElementById('turnstile-container');
  const statusNode = document.getElementById('turnstile-status');
  if (!gate || !container || !statusNode) return;

  function setStatus(message, isError = false) {
    statusNode.textContent = message;
    statusNode.classList.toggle('error', isError);
  }

  function unlock() {
    gate.classList.add('unlocking');
    setTimeout(() => { gate.hidden = true; gate.classList.remove('unlocking'); }, 800);
  }

  async function verifyToken(token) {
    setStatus('Memeriksa verifikasi...');
    try {
      const response = await fetch('/api/verify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error(result.error || 'Verifikasi gagal.');
      setStatus('Verifikasi berhasil. Membuka...');
      unlock();
    } catch (error) {
      setStatus(error.message || 'Verifikasi gagal. Silakan coba lagi.', true);
      if (window.turnstileWidgetId) window.turnstile.reset(window.turnstileWidgetId);
    }
  }

  async function start() {
    try {
      const statusResponse = await fetch('/api/status', { cache: 'no-store' });
      const status = await statusResponse.json();
      if (statusResponse.ok && status.verified === true) { gate.hidden = true; return; }
      const response = await fetch('/api/config', { cache: 'no-store' });
      const config = await response.json();
      if (!response.ok || !config.siteKey) throw new Error(config.error || 'Site Key belum tersedia.');
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true; script.defer = true;
      script.onload = () => {
        window.turnstileWidgetId = window.turnstile.render(container, {
          sitekey: config.siteKey, theme: 'dark', callback: verifyToken,
          'error-callback': () => setStatus('Widget bermasalah. Muat ulang halaman.', true),
          'expired-callback': () => setStatus('Token kedaluwarsa. Silakan verifikasi lagi.', true)
        });
        setStatus('Selesaikan verifikasi untuk membuka FERIDEV.');
      };
      script.onerror = () => setStatus('Widget Cloudflare gagal dimuat. Periksa koneksi lalu muat ulang.', true);
      document.head.appendChild(script);
    } catch (error) {
      setStatus(error.message || 'Gagal memuat verifikasi.', true);
    }
  }

  start();
})();
