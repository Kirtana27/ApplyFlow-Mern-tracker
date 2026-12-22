import mongoose from 'mongoose';

export const STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];
export const isCalendarDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const applicationSchema = new mongoose.Schema({
  company: { type: String, required: true, trim: true, maxlength: 100 },
  role: { type: String, required: true, trim: true, maxlength: 120 },
  status: { type: String, enum: STATUSES, default: 'Applied', required: true },
  appliedDate: { type: String, required: true, validate: { validator: isCalendarDate, message: 'Enter a valid application date (YYYY-MM-DD).' } },
  deadline: { type: String, default: null, validate: { validator: (v) => v === null || isCalendarDate(v), message: 'Enter a valid deadline (YYYY-MM-DD).' } },
  notes: { type: String, default: '', trim: true, maxlength: 1000 },
  link: { type: String, default: '', trim: true, maxlength: 500, validate: { validator: (v) => {
    if (!v) return true;
    try { return ['http:', 'https:'].includes(new URL(v).protocol); } catch { return false; }
  }, message: 'Use a valid http or https URL.' } }
}, { timestamps: true, versionKey: false });

applicationSchema.index({ createdAt: -1 });
applicationSchema.index({ status: 1, deadline: 1 });
export default mongoose.model('Application', applicationSchema);
