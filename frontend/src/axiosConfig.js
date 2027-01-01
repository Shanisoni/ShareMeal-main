import axios from 'axios';

// In production the website and the backend share one address.
axios.defaults.baseURL =
  process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000';

axios.defaults.timeout = 30_000;
