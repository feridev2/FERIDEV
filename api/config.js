export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const siteKey = process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY;
  if (!siteKey) return res.status(500).json({ error: 'Turnstile Site Key belum diatur di Vercel.' });
  return res.status(200).json({ siteKey });
}
