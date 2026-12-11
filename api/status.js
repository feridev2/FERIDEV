import crypto from 'node:crypto';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const secret = process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY;
  const value = req.cookies?.feridev_verified || '';
  const [timestamp, signature] = value.split('.');
  if (!secret || !/^\d{10,13}$/.test(timestamp || '') || !signature) {
    return res.status(200).json({ verified: false });
  }
  const issuedAt = Number(timestamp);
  if (!Number.isFinite(issuedAt) || issuedAt > Date.now() + 60_000 || Date.now() - issuedAt > 12 * 60 * 60 * 1000) {
    return res.status(200).json({ verified: false });
  }
  const expected = crypto.createHmac('sha256', secret).update(timestamp).digest();
  let actual;
  try { actual = Buffer.from(signature, 'base64url'); } catch (_) { return res.status(200).json({ verified: false }); }
  const verified = actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  return res.status(200).json({ verified });
}
