import axios from 'axios';

const get = async (path, page) =>
  (await axios.get(`/api/foods${path}`, { params: { page } })).data;

export const getAll = page => get('', page);

export const search = (term, page) =>
  get(`/search/${encodeURIComponent(term)}`, page);

export const getAllTags = () => get('/tags');

export const getAllByTag = (tag, page) =>
  tag === 'All' ? getAll(page) : get(`/tag/${encodeURIComponent(tag)}`, page);

export const getById = foodId => get(`/${encodeURIComponent(foodId)}`);

/** Food the visitor may change: their own, or everything for an admin. */
export const getMine = (term, page) =>
  get(`/mine/${term ? encodeURIComponent(term) : ''}`, page);

export const deleteById = foodId => axios.delete(`/api/foods/${foodId}`);

export const update = food => axios.put('/api/foods', food);

export const add = async food => (await axios.post('/api/foods', food)).data;
