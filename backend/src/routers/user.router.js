import { Router } from 'express';
import handler from 'express-async-handler';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {
  BAD_REQUEST,
  CONFLICT,
  FORBIDDEN,
  NOT_FOUND,
} from '../constants/httpStatus.js';
import { UserModel } from '../models/user.model.js';
import auth from '../middleware/auth.mid.js';
import admin from '../middleware/admin.mid.js';
import {
  limitAccountGuesses,
  limitGuesses,
  limitNewAccounts,
  limitRecovery,
} from '../middleware/limits.mid.js';
import { HttpError } from '../utils/httpError.js';
import { paginate } from '../utils/paginate.js';
import { isRecoveryCode, makeRecoveryCode } from '../utils/recoveryCode.js';
import {
  email as readEmail,
  isId,
  newPassword as readNewPassword,
  searchRegex,
  text,
} from '../utils/validate.js';

const router = Router();

const PASSWORD_HASH_SALT_ROUNDS = 10;
// Compared when the email is unknown, so both cases take the same time and
// nobody can find out which emails have an account.
const UNKNOWN_USER_HASH = bcrypt.hashSync('unknown', PASSWORD_HASH_SALT_ROUNDS);

const hashPassword = password =>
  bcrypt.hash(password, PASSWORD_HASH_SALT_ROUNDS);

const findUser = async id => {
  const user = isId(id) ? await UserModel.findById(id) : null;
  if (!user) throw new HttpError(NOT_FOUND, 'User not found');
  return user;
};

router.post(
  '/login',
  limitGuesses,
  limitAccountGuesses,
  handler(async (req, res) => {
    const { password } = req.body;
    const email = readEmail(req.body.email);
    const user = await UserModel.findOne({ email });
    const matches = await bcrypt.compare(
      typeof password === 'string' ? password : '',
      user?.password ?? UNKNOWN_USER_HASH
    );

    if (!user || !matches) {
      throw new HttpError(BAD_REQUEST, 'Email or password is wrong');
    }
    if (user.isBlocked) {
      throw new HttpError(FORBIDDEN, 'This account is blocked');
    }
    res.send(generateTokenResponse(user));
  })
);

router.post(
  '/register',
  limitNewAccounts,
  handler(async (req, res) => {
    const newUser = {
      name: text(req.body.name, 'Name', { min: 2, max: 80 }),
      email: readEmail(req.body.email),
      address: text(req.body.address, 'Address', { min: 5, max: 300 }),
    };
    const password = readNewPassword(req.body.password, newUser);

    if (await UserModel.exists({ email: newUser.email })) {
      throw new HttpError(
        CONFLICT,
        'There is already an account with this email'
      );
    }

    const recovery = makeRecoveryCode();
    const user = await UserModel.create({
      ...newUser,
      password: await hashPassword(password),
      recoveryHash: recovery.hash,
    });
    res
      .status(201)
      .send({ ...generateTokenResponse(user), recoveryCode: recovery.code });
  })
);

/** A forgotten password: the recovery code sets a new one, and works once. */
router.post(
  '/recover',
  limitRecovery,
  handler(async (req, res) => {
    const email = readEmail(req.body.email);
    const code = text(req.body.code, 'Recovery code', { max: 100 });
    readNewPassword(req.body.password, { email });

    const user = await UserModel.findOne({ email });
    const wrong = new HttpError(BAD_REQUEST, 'Email or recovery code is wrong');
    if (!isRecoveryCode(code, user?.recoveryHash)) throw wrong;
    if (user.isBlocked) {
      throw new HttpError(FORBIDDEN, 'This account is blocked');
    }
    const password = readNewPassword(req.body.password, user);

    const recovery = makeRecoveryCode();
    // The old code is part of the search, so it cannot be used twice at once.
    const saved = await UserModel.findOneAndUpdate(
      { _id: user._id, recoveryHash: user.recoveryHash },
      {
        $set: {
          password: await hashPassword(password),
          passwordChangedAt: new Date(),
          recoveryHash: recovery.hash,
        },
      },
      { returnDocument: 'after' }
    );
    if (!saved) throw wrong;
    res.send({ ...generateTokenResponse(saved), recoveryCode: recovery.code });
  })
);

router.put(
  '/updateProfile',
  auth,
  handler(async (req, res) => {
    req.user.set({
      name: text(req.body.name, 'Name', { min: 2, max: 80 }),
      address: text(req.body.address, 'Address', { min: 5, max: 300 }),
    });
    await req.user.save();
    res.send(generateTokenResponse(req.user));
  })
);

router.put(
  '/changePassword',
  limitGuesses,
  auth,
  limitAccountGuesses,
  handler(async (req, res) => {
    const { currentPassword } = req.body;
    const newPassword = readNewPassword(req.body.newPassword, req.user);
    const matches = await bcrypt.compare(
      typeof currentPassword === 'string' ? currentPassword : '',
      req.user.password
    );
    if (!matches) {
      throw new HttpError(BAD_REQUEST, 'Current password is not correct');
    }
    if (newPassword === currentPassword) {
      throw new HttpError(BAD_REQUEST, 'Please choose a different password');
    }

    req.user.set({
      password: await hashPassword(newPassword),
      passwordChangedAt: new Date(),
    });
    await req.user.save();
    res.sendStatus(204);
  })
);

/** Makes a new recovery code. The one before stops working. */
router.post(
  '/recoveryCode',
  limitGuesses,
  auth,
  limitAccountGuesses,
  handler(async (req, res) => {
    const { password } = req.body;
    const matches = await bcrypt.compare(
      typeof password === 'string' ? password : '',
      req.user.password
    );
    if (!matches) throw new HttpError(BAD_REQUEST, 'Password is not correct');

    const recovery = makeRecoveryCode();
    req.user.recoveryHash = recovery.hash;
    await req.user.save();
    res.send({ recoveryCode: recovery.code });
  })
);

router.get(
  '/getall/:searchTerm?',
  admin,
  handler(async (req, res) => {
    const { searchTerm } = req.params;
    const term = searchTerm && searchRegex(searchTerm);
    const filter = term ? { $or: [{ name: term }, { email: term }] } : {};
    res.send(await paginate(UserModel, filter, req));
  })
);

router.put(
  '/toggleBlock/:userId',
  admin,
  handler(async (req, res) => {
    const user = await findUser(req.params.userId);
    if (user.id === req.user.id) {
      throw new HttpError(BAD_REQUEST, "Can't block yourself!");
    }
    user.isBlocked = !user.isBlocked;
    await user.save();
    res.send({ isBlocked: user.isBlocked });
  })
);

router.get(
  '/getById/:userId',
  admin,
  handler(async (req, res) => {
    res.send(await findUser(req.params.userId));
  })
);

router.put(
  '/update',
  admin,
  handler(async (req, res) => {
    const user = await findUser(req.body.id);
    const isAdmin = req.body.isAdmin === true;
    if (user.id === req.user.id && !isAdmin) {
      throw new HttpError(BAD_REQUEST, "Can't remove your own admin role!");
    }

    const email = readEmail(req.body.email);
    if (await UserModel.exists({ email, _id: { $ne: user._id } })) {
      throw new HttpError(CONFLICT, 'Another user already has this email');
    }

    user.set({
      name: text(req.body.name, 'Name', { min: 2, max: 80 }),
      email,
      address: text(req.body.address, 'Address', { min: 5, max: 300 }),
      isAdmin,
    });
    await user.save();
    res.send(user);
  })
);

const generateTokenResponse = user => ({
  id: user.id,
  email: user.email,
  name: user.name,
  address: user.address,
  isAdmin: user.isAdmin,
  hasRecoveryCode: Boolean(user.recoveryHash),
  token: jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' }),
});

export default router;
