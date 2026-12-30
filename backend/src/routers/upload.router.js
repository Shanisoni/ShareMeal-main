import { Router } from 'express';
import multer from 'multer';
import handler from 'express-async-handler';
import { rateLimit } from 'express-rate-limit';
import auth from '../middleware/auth.mid.js';
import {
  BAD_GATEWAY,
  BAD_REQUEST,
  SERVICE_UNAVAILABLE,
} from '../constants/httpStatus.js';
import {
  configCloudinary,
  isCloudinaryReady,
} from '../config/cloudinary.config.js';
import { HttpError } from '../utils/httpError.js';

const router = Router();

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, done) =>
    IMAGE_TYPES.includes(file.mimetype)
      ? done(null, true)
      : done(new HttpError(BAD_REQUEST, 'Use a JPG, PNG or WebP photo')),
});

const limitUploads = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 30,
  keyGenerator: req => req.user.id,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many photos, please try again in an hour' },
});

router.post(
  '/',
  auth,
  limitUploads,
  (req, res, next) =>
    next(
      isCloudinaryReady()
        ? undefined
        : new HttpError(SERVICE_UNAVAILABLE, 'Photo upload is not set up yet')
    ),
  upload.single('image'),
  handler(async (req, res) => {
    if (!req.file) throw new HttpError(BAD_REQUEST, 'Choose a photo first');
    res.send({ imageUrl: await uploadToCloudinary(req.file.buffer) });
  })
);

const uploadToCloudinary = buffer =>
  new Promise((resolve, reject) => {
    configCloudinary()
      .uploader.upload_stream(
        { folder: 'sharemeal', resource_type: 'image' },
        (error, result) => {
          if (result) return resolve(result.secure_url);
          console.error('Cloudinary upload failed:', error?.message);
          reject(new HttpError(BAD_GATEWAY, 'The photo could not be uploaded'));
        }
      )
      .end(buffer);
  });

export default router;
