import { Router } from 'express';
import handler from 'express-async-handler';
import { FoodModel } from '../models/food.model.js';
import auth from '../middleware/auth.mid.js';
import { limitNewFoods } from '../middleware/limits.mid.js';
import { isOwnPhoto } from '../config/cloudinary.config.js';
import {
  BAD_REQUEST,
  FORBIDDEN,
  NOT_FOUND,
} from '../constants/httpStatus.js';
import { HttpError } from '../utils/httpError.js';
import { paginate } from '../utils/paginate.js';
import { isId, list, number, searchRegex, text } from '../utils/validate.js';

const router = Router();

// Only our own photos: a picture from another website could be swapped later
// or be used to track visitors. An edited food may keep the photo it has.
const readImageUrl = (value, currentUrl) => {
  const url = text(value, 'Photo', { max: 500 });
  if (
    url !== currentUrl &&
    !isOwnPhoto(url) &&
    !/^\/foods\/[\w-]+\.jpg$/.test(url)
  ) {
    throw new HttpError(BAD_REQUEST, 'Please upload the photo here');
  }
  return url;
};

const isEmpty = value =>
  value === undefined || value === null || value === '';

const readPortions = (value, min) => {
  const portions = number(value, 'Portions', { min, max: 1000 });
  if (!Number.isInteger(portions)) {
    throw new HttpError(BAD_REQUEST, 'Portions must be a whole number');
  }
  return portions;
};

const readFood = (body, currentUrl) => ({
  name: text(body.name, 'Food name', { min: 3, max: 80 }),
  price: Math.round(number(body.price, 'Price', { max: 10000 }) * 100) / 100,
  quantity: isEmpty(body.quantity)
    ? undefined
    : number(body.quantity, 'Quantity', { max: 10000 }),
  tags: list(body.tags, 'City', { required: true }),
  origins: list(body.origins, 'Locality', { required: true }),
  cookTime: text(body.cookTime, 'Expiry time', { max: 40 }),
  imageUrl: readImageUrl(body.imageUrl, currentUrl),
});

// Visitors do not need to know which account listed the food.
const withoutOwner = query => query.select('-owner');

const findFood = async id => {
  const food = isId(id) ? await FoodModel.findById(id) : null;
  if (!food) throw new HttpError(NOT_FOUND, 'Food not found');
  return food;
};

const findOwnFood = async (id, user) => {
  const food = await findFood(id);
  if (!user.isAdmin && !food.owner?.equals(user._id)) {
    throw new HttpError(FORBIDDEN, 'You can only change food you listed');
  }
  return food;
};

router.get(
  '/',
  handler(async (req, res) => {
    res.send(await paginate(FoodModel, {}, req, withoutOwner));
  })
);

// An admin manages all food, everyone else the food they listed.
router.get(
  '/mine/:searchTerm?',
  auth,
  handler(async (req, res) => {
    const filter = req.user.isAdmin ? {} : { owner: req.user._id };
    if (req.params.searchTerm) {
      filter.name = searchRegex(req.params.searchTerm);
    }
    res.send(await paginate(FoodModel, filter, req));
  })
);

router.post(
  '/',
  auth,
  limitNewFoods,
  handler(async (req, res) => {
    const food = await FoodModel.create({
      ...readFood(req.body),
      portions: readPortions(req.body.portions, 1),
      owner: req.user._id,
    });
    res.status(201).send(food);
  })
);

router.put(
  '/',
  auth,
  handler(async (req, res) => {
    const food = await findOwnFood(req.body.id, req.user);
    food.set(readFood(req.body, food.imageUrl));
    // Sent only when the donor changed it, so an open edit page does not bring
    // back portions that were ordered meanwhile.
    if (!isEmpty(req.body.portions)) {
      food.portions = readPortions(req.body.portions, 0);
    }
    await food.save();
    res.send(food);
  })
);

router.delete(
  '/:foodId',
  auth,
  handler(async (req, res) => {
    const food = await findOwnFood(req.params.foodId, req.user);
    await FoodModel.deleteOne({ _id: food._id });
    res.sendStatus(204);
  })
);

router.get(
  '/tags',
  handler(async (req, res) => {
    const [tags, count] = await Promise.all([
      FoodModel.aggregate([
        { $unwind: '$tags' },
        { $group: { _id: '$tags', count: { $sum: 1 } } },
        { $project: { _id: 0, name: '$_id', count: '$count' } },
        { $sort: { count: -1, name: 1 } },
      ]),
      FoodModel.countDocuments(),
    ]);
    res.send([{ name: 'All', count }, ...tags]);
  })
);

router.get(
  '/search/:searchTerm',
  handler(async (req, res) => {
    const term = searchRegex(req.params.searchTerm);
    const filter = { $or: [{ name: term }, { tags: term }, { origins: term }] };
    res.send(await paginate(FoodModel, filter, req, withoutOwner));
  })
);

router.get(
  '/tag/:tag',
  handler(async (req, res) => {
    const filter = { tags: req.params.tag };
    res.send(await paginate(FoodModel, filter, req, withoutOwner));
  })
);

router.get(
  '/:foodId',
  handler(async (req, res) => {
    const { owner, ...food } = (await findFood(req.params.foodId)).toJSON();
    res.send(food);
  })
);

export default router;
