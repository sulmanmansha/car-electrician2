import { randomBytes, timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';

const router = Router();
const sessions = new Map();
const sessionDurationMs = 8 * 60 * 60 * 1000;
const sessionCookieName = 'admin_session';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts. Please try again later.' },
});

function getCookieValue(req, name) {
  const cookie = req.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));

  return cookie ? cookie.slice(name.length + 1) : '';
}

function getSessionToken(req) {
  const token = getCookieValue(req, sessionCookieName);
  const expiresAt = sessions.get(token);

  if (!expiresAt) return '';
  if (expiresAt <= Date.now()) {
    sessions.delete(token);
    return '';
  }

  return token;
}

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function setSessionCookie(res, token) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${sessionCookieName}=${token}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=${sessionDurationMs / 1000}${secure}`,
  );
}

export function requireAdmin(req, res, next) {
  if (!getSessionToken(req)) {
    return res.status(401).json({ success: false, message: 'Admin authentication required.' });
  }

  next();
}

router.post('/login', loginLimiter, (req, res) => {
  const { email, password } = req.body || {};
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || '';
  const configuredPassword = process.env.ADMIN_PASSWORD || '';

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const emailMatches = safeEqual(email.trim().toLowerCase(), configuredEmail);
  const passwordMatches = safeEqual(password, configuredPassword);

  if (!(emailMatches && passwordMatches)) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  const token = randomBytes(32).toString('hex');
  const expiresAt = Date.now() + sessionDurationMs;
  for (const [sessionToken, sessionExpiry] of sessions) {
    if (sessionExpiry <= Date.now()) sessions.delete(sessionToken);
  }
  sessions.set(token, expiresAt);
  setSessionCookie(res, token);

  res.status(200).json({ success: true, email: configuredEmail });
});

router.get('/session', requireAdmin, (req, res) => {
  res.status(200).json({
    success: true,
    email: process.env.ADMIN_EMAIL.trim().toLowerCase(),
  });
});

router.post('/logout', (req, res) => {
  const token = getCookieValue(req, sessionCookieName);
  if (token) sessions.delete(token);

  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${sessionCookieName}=; HttpOnly; SameSite=Strict; Path=/api; Max-Age=0${secure}`,
  );
  res.status(200).json({ success: true });
});

export default router;
