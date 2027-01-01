// Prepares the database. Vercel runs this before every new version.
import 'dotenv/config';
import mongoose from 'mongoose';
import { setUpDatabase } from './config/database.config.js';

if (process.env.MONGO_URI) {
  await setUpDatabase();
  await mongoose.disconnect();
  console.log('The database is ready');
} else {
  console.warn('MONGO_URI is not set: the website will build without data.');
}
