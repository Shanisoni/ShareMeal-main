import { createHash, randomInt, timingSafeEqual } from 'node:crypto';

// Without letters and numbers that look alike: I, O, 0 and 1.
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const LENGTH = 20;
const NO_CODE = Buffer.alloc(32);

// Small letters, spaces and missing lines are fine when someone types it.
const clean = code => code.toUpperCase().replace(/[^A-Z0-9]/g, '');

// The code is random with 100 bits. Nobody can try them all, so a fast hash
// is enough here, unlike for passwords.
const hash = code => createHash('sha256').update(clean(code)).digest();

/** A code like "K7MQ2-XW9RT-4HPBN-E6VYC" and the hash to store. */
export const makeRecoveryCode = () => {
  const letters = Array.from(
    { length: LENGTH },
    () => LETTERS[randomInt(LETTERS.length)]
  );
  const code = letters.join('').match(/.{5}/g).join('-');
  return { code, hash: hash(code).toString('hex') };
};

/** Takes the same time for an unknown account and for one without a code. */
export const isRecoveryCode = (code, stored) =>
  timingSafeEqual(hash(code), stored ? Buffer.from(stored, 'hex') : NO_CODE) &&
  Boolean(stored);
