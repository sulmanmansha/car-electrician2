import { Router } from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import Appointment from '../models/Appointment.js';
import { requireAdmin } from './auth.js';
import { notifyNewRequest, notifyStatusChange } from '../services/notifications.js';
import { APPOINTMENT_STATUSES, TERMINAL_STATUSES } from '../constants/statuses.js';
import {
  generateTrackingId,
  normalisePhone,
  normaliseTrackingId,
  publicAppointment,
} from '../utils/tracking.js';

const router = Router();
const offlineAppointments = [];

/** Protect the public lookup from reference-number enumeration. */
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

function buildAppointmentData(body = {}) {
  return {
    fullName: body.fullName || body.name || '',
    phone: body.phone || body.contactNumber || '',
    carBrand: body.carBrand || '',
    carModel: body.carModel || '',
    service: body.service || '',
    preferredDate: body.preferredDate || body.date || '',
    problemDescription: body.problemDescription || body.description || body.notes || '',
    contactEmail:
      typeof body.contactEmail === 'string' ? body.contactEmail.trim().toLowerCase() : '',
    trackingId: generateTrackingId('VE'),
    status: 'Pending',
    statusHistory: [
      {
        status: 'Pending',
        note: 'Appointment request received',
        updatedBy: 'system',
        updatedAt: new Date(),
      },
    ],
  };
}

async function createAppointment(data) {
  try {
    return await Appointment.create(data);
  } catch (error) {
    // Extremely unlikely, but regenerate if the random reference collides.
    if (error.code === 11000 && error.keyPattern?.trackingId) {
      return Appointment.create({ ...data, trackingId: generateTrackingId('VE') });
    }
    throw error;
  }
}

/**
 * POST /api/appointments
 * Create a new appointment booking. Validation is handled by Mongoose schema rules.
 */
router.post('/', async (req, res) => {
  try {
    const data = buildAppointmentData(req.body || {});

    if (mongoose.connection.readyState !== 1) {
      const offlineAppointment = {
        ...data,
        _id: `offline-appointment-${Date.now()}`,
        _offline: true,
        createdAt: new Date().toISOString(),
      };
      offlineAppointments.unshift(offlineAppointment);
      notifyNewRequest('appointment', offlineAppointment);

      return res.status(201).json({
        success: true,
        message: 'Appointment request received successfully.',
        data: offlineAppointment,
      });
    }

    const appointment = await createAppointment(data);
    notifyNewRequest('appointment', appointment);

    return res.status(201).json({
      success: true,
      message: 'Appointment request received successfully.',
      data: appointment,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(' ') });
    }
    console.error('Appointment creation error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while creating appointment. Please try again.',
    });
  }
});

/**
 * POST /api/appointments/track
 * Public status lookup. Requires BOTH the reference and the booking phone number.
 */
router.post('/track', trackLimiter, async (req, res) => {
  try {
    const trackingId = normaliseTrackingId(req.body?.trackingId);
    const phone = normalisePhone(req.body?.phone);

    if (!trackingId || phone.length < 7) {
      return res.status(400).json({
        success: false,
        message: 'Enter your reference number and the phone number used when booking.',
      });
    }

    const record =
      mongoose.connection.readyState !== 1
        ? offlineAppointments.find((item) => normaliseTrackingId(item.trackingId) === trackingId)
        : await Appointment.findOne({ trackingId }).lean();

    // Same message for both cases so a reference cannot be probed for personal data.
    const notFound = () =>
      res.status(404).json({
        success: false,
        message: 'No appointment matched that reference and phone number.',
      });

    if (!record || normalisePhone(record.phone) !== phone) return notFound();

    return res.status(200).json({ success: true, data: publicAppointment(record) });
  } catch (error) {
    console.error('Appointment tracking error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to look up your appointment right now. Please try again.',
    });
  }
});

/** GET /api/appointments — list all appointments (admin only). */
router.get('/', requireAdmin, async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const data = [...offlineAppointments];
      return res.status(200).json({ success: true, count: data.length, data });
    }

    const appointments = await Appointment.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    console.error('Fetch appointments error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching appointments.',
    });
  }
});

/** PATCH /api/appointments/:id/status — admin-only status change. */
router.patch('/:id/status', requireAdmin, async (req, res) => {
  try {
    const { status, note } = req.body || {};

    if (!APPOINTMENT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${APPOINTMENT_STATUSES.join(', ')}.`,
      });
    }
    if (typeof note === 'string' && note.length > 500) {
      return res.status(400).json({ success: false, message: 'Note is too long (max 500 characters).' });
    }

    const id = String(req.params.id || '');
    const isOffline = id.startsWith('offline-');
    if (!isOffline && !mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment reference.' });
    }

    const record = isOffline
      ? offlineAppointments.find((item) => item._id === id)
      : await Appointment.findById(id);

    if (!record) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    const previousStatus = record.status || 'Pending';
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
        message: `A ${previousStatus} appointment cannot be changed.`,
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
    notifyStatusChange('appointment', record, previousStatus);

    return res.status(200).json({
      success: true,
      message: `Appointment marked ${status}.`,
      data: record,
    });
  } catch (error) {
    console.error('Appointment status update error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while updating the appointment status.',
    });
  }
});

export default router;
