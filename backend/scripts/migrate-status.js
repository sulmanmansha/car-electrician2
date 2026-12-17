import 'dotenv/config';
import mongoose from 'mongoose';
import Appointment from '../models/Appointment.js';
import Complaint from '../models/Complaint.js';
import { generateTrackingId } from '../utils/tracking.js';
import { APPOINTMENT_STATUSES, COMPLAINT_STATUSES } from '../constants/statuses.js';

/**
 * One-time migration: give legacy records a tracking reference, a status and
 * an initial history entry. Safe to re-run — only incomplete records are touched.
 */
async function migrate(Model, allowedStatuses, defaultStatus, prefix, label) {
  const records = await Model.find({
    $or: [
      { trackingId: { $exists: false } },
      { status: { $exists: false } },
      { statusHistory: { $exists: false } },
    ],
  });

  for (const record of records) {
    if (!record.trackingId) record.trackingId = generateTrackingId(prefix);

    if (!allowedStatuses.includes(record.status)) {
      record.status = defaultStatus;
    }

    if (!Array.isArray(record.statusHistory) || record.statusHistory.length === 0) {
      record.statusHistory = [
        {
          status: record.status,
          note: 'Migrated from an existing record',
          updatedBy: 'system',
          updatedAt: record.createdAt || new Date(),
        },
      ];
    }

    await record.save();
  }

  console.log(`${label}: ${records.length} record(s) migrated.`);
}

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/car_electrician';
  await mongoose.connect(uri);

  await migrate(Appointment, APPOINTMENT_STATUSES, 'Pending', 'VE', 'Appointments');
  await migrate(Complaint, COMPLAINT_STATUSES, 'Open', 'VC', 'Complaints');

  await mongoose.disconnect();
  console.log('Migration complete.');
}

run().catch((error) => {
  console.error('Migration failed:', error);
  process.exitCode = 1;
});
