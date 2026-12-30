import axios from 'axios';
import { getUser, logout } from '../services/userService';

export const SESSION_ENDED = 'sharemeal:session-ended';

axios.interceptors.request.use(request => {
  const token = getUser()?.token;
  if (token) request.headers.Authorization = `Bearer ${token}`;
  return request;
});

axios.interceptors.response.use(undefined, error => {
  if (error.response?.status === 401 && getUser()) {
    logout();
    window.dispatchEvent(new Event(SESSION_ENDED));
  }
  return Promise.reject(error);
});
