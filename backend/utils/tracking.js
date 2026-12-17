import { randomBytes } from 'node:crypto';

/** Short, human-friendly reference such as VE-2026-4F2A9C8D. */
export function generateTrackingId(prefix = 'VE') {
  const year = new Date().getFullYear();
  return `${prefix}-${year}-${randomBytes(4).toString('hex').toUpperCase()}`;
}

export function normalisePhone(value) {
  return String(value || '').replace(/[^0-9]/g, '');
}

export function normaliseTrackingId(value) {
  return String(value || '').trim().toUpperCase();
}

/** Fields safe to return from the public tracking endpoint. */
export function publicAppointment(record) {
  return {
    trackingId: record.trackingId,
    fullName: record.fullName,
    carBrand: record.carBrand,
    carModel: record.carModel,
    service: record.service,
    preferredDate: record.preferredDate,
    status: record.status,
    statusHistory: record.statusHistory || [],
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export function publicComplaint(record) {
  return {
    trackingId: record.trackingId,
    fullName: record.fullName,
    carBrand: record.carBrand,
    carModel: record.carModel,
    complaintDate: record.complaintDate || record.createdAt,
    status: record.status,
    statusHistory: record.statusHistory || [],
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}
