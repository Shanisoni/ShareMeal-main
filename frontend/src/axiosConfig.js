import axios from 'axios';

// In production the backend serves this website, so both share one address.
axios.defaults.baseURL =
  process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000';

// A free server can need about a minute to wake up.
axios.defaults.timeout = 90_000;
