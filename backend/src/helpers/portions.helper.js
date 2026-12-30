import { FoodModel } from '../models/food.model.js';
import { CONFLICT } from '../constants/httpStatus.js';
import { HttpError } from '../utils/httpError.js';

export const releasePortions = items =>
  Promise.all(
    items.map(item =>
      FoodModel.updateOne(
        { _id: item.food?._id ?? item.food },
        { $inc: { portions: item.quantity } }
      )
    )
  );

/**
 * Takes the portions out of stock. Each update only works while enough is
 * left, so two people can never get the last portion.
 */
export const reservePortions = async items => {
  const reserved = [];
  for (const item of items) {
    const { modifiedCount } = await FoodModel.updateOne(
      {
        _id: item.food?._id ?? item.food,
        portions: { $gte: item.quantity },
      },
      { $inc: { portions: -item.quantity } }
    );
    if (modifiedCount === 0) {
      await releasePortions(reserved);
      throw new HttpError(
        CONFLICT,
        `Sorry, there is not enough "${item.name}" left`
      );
    }
    reserved.push(item);
  }
};
