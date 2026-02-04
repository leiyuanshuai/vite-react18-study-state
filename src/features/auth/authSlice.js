import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// 1. createAsyncThunk: 创建异步 Thunk
// 用于处理异步逻辑（如 API 请求）。它会自动生成三个 Action：pending, fulfilled, rejected。
// 参数 1: Action Type 的前缀 ('auth/login')
// 参数 2: 异步 Payload Creator 函数，接收组件传来的参数 ({ username, password }) 和 thunkAPI
export const login = createAsyncThunk(
  'auth/login',
  async ({ username, password }, { rejectWithValue }) => {
    try {
      // 模拟网络延迟
      await new Promise((resolve) => setTimeout(resolve, 800));

      if (!username || !password) {
        // rejectWithValue: 手动拒绝 Promise，并传递自定义错误信息 payload
        return rejectWithValue('用户名和密码不能为空');
      }

      // 模拟成功响应：返回用户数据和 Token
      // 这个返回值将成为 fulfilled Action 的 payload
      return {
        user: { id: 1, name: username },
        token: 'fake-jwt-token-' + Date.now(),
      };
    } catch (err) {
      return rejectWithValue('登录失败，请稍后重试');
    }
  },
);

// 初始状态定义
const initialState = {
  user: null,
  token: null,
  status: 'idle', // 状态机：'idle' (空闲) | 'loading' (加载中) | 'succeeded' (成功) | 'failed' (失败)
  error: null,
};

// 2. createSlice: 创建 Slice
// 自动生成 Reducer 和 Action Creators。
export const authSlice = createSlice({
  name: 'auth', // Slice 名称，生成的 Action Type 会以它为前缀 (如 'auth/logout')
  initialState,

  // reducers: 处理同步 Action
  // 这里的函数名 (logout) 会自动生成对应的 Action Creator (authSlice.actions.logout)
  reducers: {
    logout(state) {
      // Redux Toolkit 使用 Immer 库，允许我们写"可变"风格的代码
      // 直接修改 state 属性，Immer 会在底层生成新的不可变 state
      state.user = null;
      state.token = null;
      state.status = 'idle';
      state.error = null;
    },
  },

  // extraReducers: 处理外部定义的 Action (如 createAsyncThunk 生成的 Action)
  // 使用 builder 模式来监听 action
  extraReducers: (builder) => {
    builder
      // 监听 login.pending (开始请求)
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      // 监听 login.fulfilled (请求成功)
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        // action.payload 是 login Thunk 中 return 的数据
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      // 监听 login.rejected (请求失败)
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        // action.payload 是 login Thunk 中 rejectWithValue 传入的数据
        state.error = action.payload || '未知错误';
      });
  },
});

// 导出同步 Action Creator
export const { logout } = authSlice.actions;

// 导出 Reducer，供 store 配置使用
export default authSlice;
