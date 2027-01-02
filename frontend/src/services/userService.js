import axios from 'axios';

const USER_KEY = 'user';

const save = user => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
};

export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
};

export const logout = () => localStorage.removeItem(USER_KEY);

export const login = async (email, password) =>
  save((await axios.post('/api/users/login', { email, password })).data);

// The recovery code is shown once and never kept in the browser.
const saveWithCode = ({ recoveryCode, ...user }) => ({
  user: save(user),
  recoveryCode,
});

export const register = async ({ name, email, password, address }) =>
  saveWithCode(
    (
      await axios.post('/api/users/register', {
        name,
        email,
        password,
        address,
      })
    ).data
  );

export const recover = async ({ email, code, password }) =>
  saveWithCode(
    (await axios.post('/api/users/recover', { email, code, password })).data
  );

export const makeRecoveryCode = async password => {
  const { recoveryCode } = (
    await axios.post('/api/users/recoveryCode', { password })
  ).data;
  return saveWithCode({ ...getUser(), hasRecoveryCode: true, recoveryCode });
};

export const updateProfile = async user =>
  save((await axios.put('/api/users/updateProfile', user)).data);

export const changePassword = ({ currentPassword, newPassword }) =>
  axios.put('/api/users/changePassword', { currentPassword, newPassword });

export const getAll = async (searchTerm, page) =>
  (
    await axios.get(
      `/api/users/getAll/${searchTerm ? encodeURIComponent(searchTerm) : ''}`,
      { params: { page } }
    )
  ).data;

export const toggleBlock = async userId =>
  (await axios.put(`/api/users/toggleBlock/${userId}`)).data.isBlocked;

export const getById = async userId =>
  (await axios.get(`/api/users/getById/${encodeURIComponent(userId)}`)).data;

export const updateUser = async userData =>
  (await axios.put('/api/users/update', userData)).data;
