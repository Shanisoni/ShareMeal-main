import axios from 'axios';

const get = async path => (await axios.get(`/api/foods${path}`)).data;

export const getAll = () => get('');

export const search = term => get(`/search/${encodeURIComponent(term)}`);

export const getAllTags = () => get('/tags');

export const getAllByTag = tag =>
  tag === 'All' ? getAll() : get(`/tag/${encodeURIComponent(tag)}`);

export const getById = foodId => get(`/${encodeURIComponent(foodId)}`);

/** Food the visitor may change: their own, or everything for an admin. */
export const getMine = term =>
  get(`/mine/${term ? encodeURIComponent(term) : ''}`);

export const deleteById = foodId => axios.delete(`/api/foods/${foodId}`);

export const update = food => axios.put('/api/foods', food);

export const add = async food => (await axios.post('/api/foods', food)).data;
