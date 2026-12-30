import { model, Schema } from 'mongoose';

const FoodSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 }, // USD, 0 means free
    quantity: { type: Number, min: 0 }, // kg
    portions: { type: Number, default: 20, min: 0 }, // how many are left
    tags: { type: [String], default: [] }, // city
    favorite: { type: Boolean, default: false },
    stars: { type: Number, default: 3, min: 1, max: 5 },
    imageUrl: { type: String, required: true },
    origins: { type: [String], required: true }, // locality
    cookTime: { type: String, required: true, trim: true }, // hours it stays good
    // Who listed it. Empty for sample food and for food added before this field.
    owner: { type: Schema.Types.ObjectId, ref: 'user', index: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

export const FoodModel = model('food', FoodSchema);
