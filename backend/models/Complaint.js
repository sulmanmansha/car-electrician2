import mongoose from 'mongoose';
import { COMPLAINT_STATUSES } from '../constants/statuses.js';

/**
 * Complaint schema.
 * Stores complaints submitted through the /complaints page form.
 */
const complaintSchema = new mongoose.Schema(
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
    complaintDescription: {
      type: String,
      required: [true, 'Complaint description is required'],
      trim: true,
      minlength: [10, 'Please describe the complaint in at least 10 characters'],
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
      enum: COMPLAINT_STATUSES,
      default: 'Open',
      index: true,
    },
    statusHistory: [
      {
        status: { type: String, enum: COMPLAINT_STATUSES, required: true },
        note: { type: String, trim: true, default: '' },
        updatedBy: { type: String, default: 'system' },
        updatedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Complaint', complaintSchema);
