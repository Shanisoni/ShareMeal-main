import { number } from './validate.js';

const PAGE_SIZE = 24;

/** Sends one page of a list, newest first unless another order is given. */
export const paginate = async (model, filter, req, change = query => query) => {
  const wanted = Math.floor(
    number(req.query.page ?? 1, 'Page', { min: 1, max: 100000 })
  );
  const total = await model.countDocuments(filter);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  // The last page can disappear when something is deleted.
  const page = Math.min(wanted, pages);

  const items = await change(
    model
      .find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
  );
  return { items, total, page, pages };
};
