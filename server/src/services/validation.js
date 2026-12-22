import { isCalendarDate, STATUSES } from '../models/Application.js';
import { HttpError } from '../middleware/errors.js';

const ALLOWED = ['company', 'role', 'status', 'appliedDate', 'deadline', 'notes', 'link'];

export function validateApplication(body, partial = false) {
  if (!body || Array.isArray(body) || typeof body !== 'object') throw new HttpError(400, 'Provide a JSON object.');
  const errors = {};
  const data = {};
  for (const key of Object.keys(body)) if (!ALLOWED.includes(key)) errors[key] = 'Unexpected field.';
  for (const key of ['company', 'role', 'notes', 'link']) {
    const required = key === 'company' || key === 'role';
    if (!(key in body)) {
      if (required && !partial) errors[key] = 'Required.';
      continue;
    }
    const limit = { company: 100, role: 120, notes: 1000, link: 500 }[key];
    if (typeof body[key] !== 'string') { errors[key] = 'Must be text.'; continue; }
    const value = body[key].trim();
    if (required && !value) errors[key] = 'Required.';
    if (value.length > limit) errors[key] = 'Maximum ' + limit + ' characters.';
    if (key === 'link' && value) {
      try { if (!['http:', 'https:'].includes(new URL(value).protocol)) throw Error(); }
      catch { errors[key] = 'Enter a valid http or https URL.'; }
    }
    data[key] = value;
  }
  if ('status' in body) {
    if (!STATUSES.includes(body.status)) errors.status = 'Choose a valid status.';
    else data.status = body.status;
  } else if (!partial) data.status = 'Applied';
  if ('appliedDate' in body || !partial) {
    if (!isCalendarDate(body.appliedDate)) errors.appliedDate = 'Enter a valid date.';
    else data.appliedDate = body.appliedDate;
  }
  if ('deadline' in body) {
    if (body.deadline === '' || body.deadline === null) data.deadline = null;
    else if (isCalendarDate(body.deadline)) data.deadline = body.deadline;
    else errors.deadline = 'Enter a valid deadline.';
  }
  if (Object.keys(errors).length) throw new HttpError(400, 'Please check the highlighted fields.', errors);
  if (partial && !Object.keys(data).length) throw new HttpError(400, 'Provide at least one field to update.');
  return data;
}

export function validateTimeline(data) {
  if (data.deadline && data.deadline < data.appliedDate) {
    throw new HttpError(400, 'Please check the highlighted fields.', { deadline: 'Deadline must be on or after the application date.' });
  }
}
