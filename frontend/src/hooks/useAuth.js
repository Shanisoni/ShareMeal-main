import { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import * as userService from '../services/userService';
import { SESSION_ENDED } from '../interceptors/authInterceptor';
import { errorMessage } from '../utils/errorMessage';

const AuthContext = createContext(null);

/** Runs an action, shows how it went, and returns true when it worked. */
const withToast = async (action, success) => {
  try {
    await action();
    toast.success(success);
    return true;
  } catch (error) {
    toast.error(errorMessage(error));
    return false;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(userService.getUser);

  useEffect(() => {
    const onSessionEnded = () => {
      setUser(null);
      toast.info('Please log in again');
    };
    window.addEventListener(SESSION_ENDED, onSessionEnded);
    return () => window.removeEventListener(SESSION_ENDED, onSessionEnded);
  }, []);

  const login = (email, password) =>
    withToast(
      async () => setUser(await userService.login(email, password)),
      "You're logged in"
    );

  const register = data =>
    withToast(
      async () => setUser(await userService.register(data)),
      'Welcome to ShareMeal'
    );

  const updateProfile = data =>
    withToast(
      async () => setUser(await userService.updateProfile(data)),
      'Profile updated'
    );

  const changePassword = passwords =>
    withToast(async () => {
      await userService.changePassword(passwords);
      userService.logout();
      setUser(null);
    }, 'Password changed, please log in again');

  const logout = () => {
    userService.logout();
    setUser(null);
    toast.success("You're logged out");
  };

  return (
    <AuthContext.Provider
      value={{ user, login, logout, register, updateProfile, changePassword }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
