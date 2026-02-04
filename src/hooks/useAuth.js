import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login, logout } from '../features/auth/authSlice';

// 自定义 Hook: 封装身份验证逻辑
// 优点：组件不需要直接与 Redux 交互，只需要调用这个 Hook 暴露的方法和状态
export function useAuth() {
  // 1. 获取 dispatch 函数，用于发送 Action
  const dispatch = useDispatch();

  // 2. useSelector: 从 Redux Store 获取 auth 状态
  // 当 state.auth 发生变化时，使用此 Hook 的组件会自动重新渲染
  const auth = useSelector((state) => state.auth);

  // 3. 封装 Action Dispatch
  // 使用 useCallback 避免函数在每次渲染时重新创建，优化性能
  const loginFn = useCallback(
    (credentials) => {
      // 分发 login Thunk (异步 Action)
      // login 是一个 createAsyncThunk 创建的 Action Creator
      // 它返回一个 Promise，可以被组件链式调用 (await dispatch(...))
      return dispatch(login(credentials));
    },
    [dispatch],
  );

  const logoutFn = useCallback(() => {
    // 分发 logout Action (同步 Action)
    dispatch(logout());
  }, [dispatch]);

  return {
    ...auth, // 展开 auth 状态 (user, token, status, error)
    login: loginFn,
    logout: logoutFn,
    // 派生状态：是否已认证
    isAuthenticated: Boolean(auth.token),
  };
}
