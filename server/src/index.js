import 'dotenv/config';
import mongoose from 'mongoose';
import { app } from './app.js';

mongoose.set('bufferCommands', false);
const port = Number(process.env.PORT || 5000);
const uri = process.env.MONGODB_URI;

try {
  if (!uri) throw new Error('MONGODB_URI missing. Copy server/.env.example to server/.env and configure MongoDB.');
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  const server = app.listen(port, '127.0.0.1', () => console.log('ApplyFlow API running at http://localhost:' + port));
  const shutdown = () => server.close(async () => { await mongoose.disconnect(); process.exit(0); });
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
} catch (error) {
  console.error('Startup failed:', error.message.includes('MONGODB_URI missing') ? error.message : 'Could not connect to MongoDB. Verify the URI and database availability.');
  process.exitCode = 1;
}
