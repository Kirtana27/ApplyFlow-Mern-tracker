import { Router } from 'express';
import mongoose from 'mongoose';
import Application from '../models/Application.js';
import { asyncRoute, HttpError } from '../middleware/errors.js';
import { validateApplication, validateTimeline } from '../services/validation.js';

const router = Router();
router.param('id', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) return next(new HttpError(400, 'Invalid application ID.'));
  next();
});

router.get('/', asyncRoute(async (req, res) => {
  const applications = await Application.find().sort({ createdAt: -1 }).lean();
  res.json({ applications });
}));

router.get('/:id', asyncRoute(async (req, res) => {
  const application = await Application.findById(req.params.id).lean();
  if (!application) throw new HttpError(404, 'Application not found.');
  res.json({ application });
}));

router.post('/', asyncRoute(async (req, res) => {
  const data = validateApplication(req.body);
  validateTimeline(data);
  const application = await Application.create(data);
  res.status(201).json({ application });
}));

router.patch('/:id', asyncRoute(async (req, res) => {
  const data = validateApplication(req.body, true);
  const application = await Application.findById(req.params.id);
  if (!application) throw new HttpError(404, 'Application not found.');
  Object.assign(application, data);
  validateTimeline(application);
  await application.save();
  res.json({ application });
}));

router.delete('/:id', asyncRoute(async (req, res) => {
  const application = await Application.findByIdAndDelete(req.params.id);
  if (!application) throw new HttpError(404, 'Application not found.');
  res.status(204).end();
}));

export default router;
