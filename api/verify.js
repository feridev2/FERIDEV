import crypto from 'node:crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const secret = process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY;
  if (!secret) return res.status(500).json({ success: false, error: 'Turnstile Secret Key belum diatur di Vercel.' });

  const token = typeof req.body?.token === 'string' ? req.body.token : '';
  if (!token || token.length > 2048) return res.status(400).json({ success: false, error: 'Token verifikasi tidak valid.' });

  try {
    const form = new URLSearchParams({
      secret,
      response: token,
      remoteip: req.headers['x-forwarded-for']?.split(',')[0]?.trim() || ''
    });
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString()
    });
    const result = await response.json();
    if (!response.ok || result.success !== true) {
      return res.status(403).json({ success: false, error: 'Verifikasi gagal. Silakan coba lagi.' });
    }

    const timestamp = String(Date.now());
    const signature = crypto.createHmac('sha256', secret).update(timestamp).digest('base64url');
    const cookieValue = `${timestamp}.${signature}`;
    res.setHeader('Set-Cookie', `${'feridev_verified'}=${cookieValue}; Path=/; Max-Age=43200; HttpOnly; Secure; SameSite=Lax`);
    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(502).json({ success: false, error: 'Tidak dapat menghubungi layanan verifikasi. Coba lagi.' });
  }
}
