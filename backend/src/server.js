import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import app from './app.js';
import { setUpDatabase } from './config/database.config.js';

/*
 * Runs ShareMeal on your own computer or on a normal server. Vercel does not
 * use this file: it serves the website itself and runs api/index.mjs.
 */
const PORT = process.env.PORT || 5000;
const publicFolder = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  'public'
);

// These file names change with every build, so browsers may keep them.
app.use(
  '/static',
  express.static(path.join(publicFolder, 'static'), {
    immutable: true,
    maxAge: '1y',
    fallthrough: false,
  })
);
app.use(express.static(publicFolder, { index: false, maxAge: '1h' }));
app.get('*', (req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.sendFile(path.join(publicFolder, 'index.html'));
});

const RETRY_MS = 5_000;

/** The website is already online meanwhile, so this can take its time. */
const prepareDatabase = async () => {
  try {
    await setUpDatabase();
    console.log('The database is ready');
  } catch (error) {
    console.error('The database setup failed, trying again:', error.message);
    setTimeout(prepareDatabase, RETRY_MS);
  }
};

const server = app.listen(PORT, () => {
  console.log(`Listening on port ${PORT}`);
  prepareDatabase();
});

// The host sends this before a new version starts. Finish open requests first.
process.on('SIGTERM', () => server.close(() => process.exit(0)));
