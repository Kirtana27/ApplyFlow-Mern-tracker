export class HttpError extends Error {
  constructor(status, message, details = {}) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
export const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

export function handleError(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof HttpError) return res.status(error.status).json({ message: error.message, errors: error.details });
  if (error.name === 'ValidationError') {
    const errors = Object.fromEntries(Object.entries(error.errors).map(([key, value]) => [key, value.message]));
    return res.status(400).json({ message: 'Please check the highlighted fields.', errors });
  }
  if (error.type === 'entity.too.large') return res.status(413).json({ message: 'Request body is too large.' });
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) return res.status(400).json({ message: 'Invalid JSON body.' });
  if (['MongoServerSelectionError','MongoNetworkError','MongooseServerSelectionError'].includes(error.name)) {
    return res.status(503).json({ message: 'Database is temporarily unavailable. Try again.' });
  }
  console.error('Unhandled request error:', error.name);
  return res.status(500).json({ message: 'Something went wrong. Try again.' });
}
