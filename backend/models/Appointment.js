import mongoose from 'mongoose';
import { APPOINTMENT_STATUSES } from '../constants/statuses.js';

/**
 * Appointment schema.
 * Stores every appointment request submitted through the /book page form.
 */
const appointmentSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      // Accepts digits, spaces, +, -, parentheses; 7-20 characters
      match: [/^[0-9+\-\s()]{7,20}$/, 'Please enter a valid phone number'],
    },
    carBrand: {
      type: String,
      required: [true, 'Car brand is required'],
      trim: true,
    },
    carModel: {
      type: String,
      required: [true, 'Car model is required'],
      trim: true,
    },
    service: {
      type: String,
      required: [true, 'Required service is needed'],
      trim: true,
    },
    preferredDate: {
      type: String, // kept as string so the user's chosen date is preserved exactly
      required: [true, 'Preferred date is required'],
    },
    problemDescription: {
      type: String,
      required: [true, 'Problem description is required'],
      trim: true,
      minlength: [10, 'Please describe the problem in at least 10 characters'],
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
      validate: {
        validator: (value) => !value || /^\S+@\S+\.\S+$/.test(value),
        message: 'Please enter a valid email address',
      },
    },
    trackingId: {
      type: String,
      unique: true,
      sparse: true, // legacy records may not have one yet
      trim: true,
      index: true,
    },
    status: {
      type: String,
      enum: APPOINTMENT_STATUSES,
      default: 'Pending',
      index: true,
    },
    statusHistory: [
      {
        status: { type: String, enum: APPOINTMENT_STATUSES, required: true },
        note: { type: String, trim: true, default: '' },
        updatedBy: { type: String, default: 'system' },
        updatedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true } // adds createdAt / updatedAt automatically
);

export default mongoose.model('Appointment', appointmentSchema);
