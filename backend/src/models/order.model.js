import { model, Schema, Types } from 'mongoose';
import { OrderStatus } from '../constants/orderStatus.js';

const LatLngSchema = new Schema(
  {
    lat: { type: String, required: true },
    lng: { type: String, required: true },
  },
  { _id: false }
);

const OrderItemSchema = new Schema(
  {
    food: { type: Types.ObjectId, required: true, ref: 'food' },
    donor: { type: Types.ObjectId, ref: 'user' }, // who listed the food
    // Copied from the food, so an old order still reads well after the food
    // is edited or deleted.
    name: { type: String },
    imageUrl: { type: String },
    price: { type: Number, required: true }, // unit price x quantity
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const OrderSchema = new Schema(
  {
    name: { type: String, required: true },
    address: { type: String, required: true },
    addressLatLng: { type: LatLngSchema, required: true },
    paypalOrderId: { type: String }, // the payment that was started
    paymentId: { type: String }, // the payment that went through
    totalPrice: { type: Number, required: true },
    items: { type: [OrderItemSchema], required: true },
    status: { type: String, default: OrderStatus.NEW },
    user: { type: Schema.Types.ObjectId, required: true, ref: 'user' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

OrderSchema.index({ user: 1, createdAt: -1 });
OrderSchema.index({ 'items.donor': 1, createdAt: -1 });

export const OrderModel = model('order', OrderSchema);
