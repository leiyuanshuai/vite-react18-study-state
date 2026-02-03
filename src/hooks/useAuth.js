import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login, logout } from '../features/auth/authSlice';
import { selectAuth } from '../store';

export function useAuth() {
  const dispatch = useDispatch();
  const auth = useSelector(selectAuth);

  const loginFn = useCallback(
    (credentials) => {
      return dispatch(login(credentials));
    },
    [dispatch],
  );

  const logoutFn = useCallback(() => {
    dispatch(logout());
  }, [dispatch]);

  return {
    ...auth,
    login: loginFn,
    logout: logoutFn,
    isAuthenticated: Boolean(auth.token),
  };
}
