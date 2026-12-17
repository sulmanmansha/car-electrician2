import { Router } from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import Complaint from '../models/Complaint.js';
import { requireAdmin } from './auth.js';
import { notifyNewRequest, notifyStatusChange } from '../services/notifications.js';
import { COMPLAINT_STATUSES, TERMINAL_STATUSES } from '../constants/statuses.js';
import {
  generateTrackingId,
  normalisePhone,
  normaliseTrackingId,
  publicComplaint,
} from '../utils/tracking.js';

const router = Router();
const offlineComplaints = [];

const trackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many lookup attempts. Please try again later.',
  },
});

function buildComplaintData(body = {}) {
  return {
    fullName: body.fullName || body.name || '',
    phone: body.phone || body.contactNumber || '',
    carBrand: body.carBrand || '',
    carModel: body.carModel || '',
    complaintDate: body.complaintDate || body.date || '',
    complaintDescription:
      body.complaintDescription || body.description || body.message || '',
    contactEmail:
      typeof body.contactEmail === 'string' ? body.contactEmail.trim().toLowerCase() : '',
    trackingId: generateTrackingId('VC'),
    status: 'Open',
    statusHistory: [
      {
        status: 'Open',
        note: 'Complaint received',
        updatedBy: 'system',
        updatedAt: new Date(),
      },
    ],
  };
}

async function createComplaint(data) {
  try {
    return await Complaint.create(data);
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.trackingId) {
      return Complaint.create({ ...data, trackingId: generateTrackingId('VC') });
    }
    throw error;
  }
}

/** POST /api/complaints — create a new complaint. */
router.post('/', async (req, res) => {
  try {
    const data = buildComplaintData(req.body || {});

    if (mongoose.connection.readyState !== 1) {
      const offlineComplaint = {
        ...data,
        _id: `offline-complaint-${Date.now()}`,
        _offline: true,
        createdAt: new Date().toISOString(),
      };
      offlineComplaints.unshift(offlineComplaint);
      notifyNewRequest('complaint', offlineComplaint);

      return res.status(201).json({
        success: true,
        message: 'Complaint submitted successfully.',
        data: offlineComplaint,
      });
    }

    const complaint = await createComplaint(data);
    notifyNewRequest('complaint', complaint);

    return res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully.',
      data: complaint,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(' ') });
    }
    console.error('Complaint creation error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while submitting complaint. Please try again.',
    });
  }
});

/** POST /api/complaints/track — public lookup with reference + phone. */
router.post('/track', trackLimiter, async (req, res) => {
  try {
    const trackingId = normaliseTrackingId(req.body?.trackingId);
    const phone = normalisePhone(req.body?.phone);

    if (!trackingId || phone.length < 7) {
      return res.status(400).json({
        success: false,
        message: 'Enter your reference number and the phone number used when submitting.',
      });
    }

    const record =
      mongoose.connection.readyState !== 1
        ? offlineComplaints.find((item) => normaliseTrackingId(item.trackingId) === trackingId)
        : await Complaint.findOne({ trackingId }).lean();

    const notFound = () =>
      res.status(404).json({
        success: false,
        message: 'No complaint matched that reference and phone number.',
      });

    if (!record || normalisePhone(record.phone) !== phone) return notFound();

    return res.status(200).json({ success: true, data: publicComplaint(record) });
  } catch (error) {
    console.error('Complaint tracking error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to look up your complaint right now. Please try again.',
    });
  }
});

/** GET /api/complaints — list all complaints (admin only). */
router.get('/', requireAdmin, async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const data = [...offlineComplaints];
      return res.status(200).json({ success: true, count: data.length, data });
    }

    const complaints = await Complaint.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: complaints.length,
      data: complaints,
    });
  } catch (error) {
    console.error('Fetch complaints error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching complaints.',
    });
  }
});

/** PATCH /api/complaints/:id/status — admin-only status change. */
router.patch('/:id/status', requireAdmin, async (req, res) => {
  try {
    const { status, note } = req.body || {};

    if (!COMPLAINT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${COMPLAINT_STATUSES.join(', ')}.`,
      });
    }
    if (typeof note === 'string' && note.length > 500) {
      return res.status(400).json({ success: false, message: 'Note is too long (max 500 characters).' });
    }

    const id = String(req.params.id || '');
    const isOffline = id.startsWith('offline-');
    if (!isOffline && !mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid complaint reference.' });
    }

    const record = isOffline
      ? offlineComplaints.find((item) => item._id === id)
      : await Complaint.findById(id);

    if (!record) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    const previousStatus = record.status || 'Open';
    if (previousStatus === status) {
      return res.status(200).json({
        success: true,
        message: 'Status is already up to date.',
        data: record,
      });
    }
    if (TERMINAL_STATUSES.includes(previousStatus)) {
      return res.status(400).json({
        success: false,
        message: `A ${previousStatus} complaint cannot be changed.`,
      });
    }

    const entry = {
      status,
      note: typeof note === 'string' ? note.trim() : '',
      updatedBy: 'admin',
      updatedAt: new Date(),
    };

    record.status = status;
    record.statusHistory = [...(record.statusHistory || []), entry];

    if (!isOffline) await record.save();
    notifyStatusChange('complaint', record, previousStatus);

    return res.status(200).json({
      success: true,
      message: `Complaint marked ${status}.`,
      data: record,
    });
  } catch (error) {
    console.error('Complaint status update error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while updating the complaint status.',
    });
  }
});

export default router;
