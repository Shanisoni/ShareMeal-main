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
  // A new code, until the visitor says that it is saved.
  const [recoveryCode, setRecoveryCode] = useState(null);

  useEffect(() => {
    const onSessionEnded = () => {
      setUser(null);
      setRecoveryCode(null);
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

  const showCode = result => {
    setRecoveryCode(result.recoveryCode);
    setUser(result.user);
  };

  const register = data =>
    withToast(
      async () => showCode(await userService.register(data)),
      'Welcome to ShareMeal'
    );

  const recover = data =>
    withToast(
      async () => showCode(await userService.recover(data)),
      "Password changed, you're logged in"
    );

  const makeRecoveryCode = password =>
    withToast(
      async () => showCode(await userService.makeRecoveryCode(password)),
      'Your new code is ready'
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
    setRecoveryCode(null);
    toast.success("You're logged out");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        register,
        recover,
        recoveryCode,
        makeRecoveryCode,
        forgetRecoveryCode: () => setRecoveryCode(null),
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
