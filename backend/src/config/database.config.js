import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { UserModel } from '../models/user.model.js';
import { FoodModel } from '../models/food.model.js';
import { sample_foods } from '../data.js';

const PASSWORD_HASH_SALT_ROUNDS = 10;
const DEFAULT_PORTIONS = 20;
const FIRST_RETRY_MS = 5_000;
const LONGEST_RETRY_MS = 60_000;

// Older versions created these two accounts with a password that anyone can
// read on GitHub, and one of them is an admin.
const SAMPLE_ACCOUNTS = ['john@gmail.com', 'jane@gmail.com'];
const SAMPLE_PASSWORD = '12345';

mongoose.set('strictQuery', true);

export const isDatabaseReady = () => mongoose.connection.readyState === 1;

/**
 * Keeps trying until the database answers. The website stays online meanwhile,
 * and /api replies "try again shortly" instead of the whole server crashing.
 */
export const connectToDatabase = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('MONGO_URI is not set. Add it to the environment variables.');
    return;
  }

  for (let wait = FIRST_RETRY_MS; ; wait = Math.min(wait * 2, LONGEST_RETRY_MS)) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
      console.log('Database connected');
      break;
    } catch (error) {
      console.error(
        `Database not reachable, next try in ${wait / 1000}s: ${error.message}`
      );
      await new Promise(resolve => setTimeout(resolve, wait));
    }
  }

  try {
    await prepareAdmin();
    await closeSampleAccounts();
    await addMissingPortions();
    await seedFoods();
  } catch (error) {
    console.error('Database is connected, but the first setup failed:', error);
  }
};

mongoose.connection.on('error', error =>
  console.error('Database error:', error.message)
);
mongoose.connection.on('disconnected', () =>
  console.warn('Database disconnected')
);

async function prepareAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  if (password.length < 10 || password === SAMPLE_PASSWORD) {
    console.error('ADMIN_PASSWORD needs at least 10 characters. Admin skipped.');
    return;
  }

  const user = await UserModel.findOne({ email });
  const isSafeAdmin =
    user?.isAdmin && !(await bcrypt.compare(SAMPLE_PASSWORD, user.password));
  if (isSafeAdmin) return;

  const hash = await bcrypt.hash(password, PASSWORD_HASH_SALT_ROUNDS);
  if (!user) {
    await UserModel.create({
      name: 'Admin',
      email,
      password: hash,
      address: 'ShareMeal',
      isAdmin: true,
    });
  } else {
    // Someone else may have registered this email first, so the password from
    // the environment always replaces theirs before the account becomes admin.
    user.set({
      password: hash,
      passwordChangedAt: new Date(),
      isAdmin: true,
      isBlocked: false,
    });
    await user.save();
  }
  console.log('Admin account is ready');
}

async function closeSampleAccounts() {
  const accounts = await UserModel.find({
    email: { $in: SAMPLE_ACCOUNTS },
    isBlocked: { $ne: true },
  });
  for (const account of accounts) {
    if (!(await bcrypt.compare(SAMPLE_PASSWORD, account.password))) continue;
    account.isBlocked = true;
    await account.save();
    console.warn(`Blocked ${account.email}: it still used the public password`);
  }
}

// Food from before portions existed gets the usual starting amount, because
// orders only work on food that has a number saved.
async function addMissingPortions() {
  await FoodModel.updateMany(
    { portions: { $exists: false } },
    { $set: { portions: DEFAULT_PORTIONS } }
  );
}

async function seedFoods() {
  if ((await FoodModel.countDocuments()) > 0) return;
  await FoodModel.insertMany(
    sample_foods.map(food => ({ ...food, imageUrl: `/foods/${food.imageUrl}` }))
  );
  console.log('Sample foods added');
}
