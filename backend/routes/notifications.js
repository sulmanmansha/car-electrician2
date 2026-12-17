import { Router } from 'express';
import { requireAdmin } from './auth.js';
import {
  addSubscription,
  getSubscriptionCount,
  getVapidPublicKey,
  isEmailConfigured,
  isPushConfigured,
  removeSubscription,
} from '../services/notifications.js';

const router = Router();

/** Public key the browser needs to create a push subscription. */
router.get('/config', (req, res) => {
  res.status(200).json({
    success: true,
    emailEnabled: isEmailConfigured(),
    pushEnabled: isPushConfigured(),
    publicKey: getVapidPublicKey(),
  });
});

/** Store a browser push subscription. */
router.post('/subscribe', (req, res) => {
  const { endpoint, keys } = req.body || {};

  if (!endpoint || !keys?.p256dh || !keys?.auth) {
    return res.status(400).json({
      success: false,
      message: 'A complete push subscription (endpoint + keys) is required.',
    });
  }

  if (!isPushConfigured()) {
    return res.status(503).json({
      success: false,
      message: 'Web push is not configured on the server.',
    });
  }

  addSubscription({ endpoint, keys });
  return res.status(201).json({ success: true, subscribers: getSubscriptionCount() });
});

/** Remove a browser push subscription when alerts are switched off. */
router.delete('/unsubscribe', (req, res) => {
  const { endpoint } = req.body || {};
  removeSubscription(endpoint);
  return res.status(200).json({ success: true, subscribers: getSubscriptionCount() });
});

/** Admin-only overview for debugging delivery. */
router.get('/subscribers', requireAdmin, (req, res) => {
  res.status(200).json({ success: true, count: getSubscriptionCount() });
});

export default router;
