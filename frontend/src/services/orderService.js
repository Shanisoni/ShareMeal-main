import axios from 'axios';

const get = async (path, page) =>
  (await axios.get(`/api/orders${path}`, { params: { page } })).data;

export const createOrder = async order =>
  (await axios.post('/api/orders/create', order)).data;

export const getNewOrderForCurrentUser = () => get('/newOrderForCurrentUser');

export const confirmFreeOrder = async () =>
  (await axios.put('/api/orders/confirmFree')).data;

export const createPaypalOrder = async () =>
  (await axios.post('/api/orders/paypal/create')).data;

export const capturePaypalOrder = async paypalOrderId =>
  (await axios.post('/api/orders/paypal/capture', { paypalOrderId })).data;

export const trackOrderById = orderId =>
  get(`/track/${encodeURIComponent(orderId)}`);

export const getAll = (status, page) => get(`/${status ?? ''}`, page);

/** Orders other people made for food this user listed. */
export const getReceived = page => get('/received', page);

export const getAllStatus = () => get('/allstatus');

export const getPaymentConfig = async () =>
  (await axios.get('/api/config')).data;
