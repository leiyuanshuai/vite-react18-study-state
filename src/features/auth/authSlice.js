import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Simulated async login API
export const login = createAsyncThunk(
  'auth/login',
  async ({ username, password }, { rejectWithValue }) => {
    try {
      // Fake latency
      await new Promise((resolve) => setTimeout(resolve, 800));

      if (!username || !password) {
        return rejectWithValue('用户名和密码不能为空');
      }

      // Demo: any username/password is accepted
      return {
        user: { id: 1, name: username },
        token: 'fake-jwt-token-' + Date.now(),
      };
    } catch (err) {
      return rejectWithValue('登录失败，请稍后重试');
    }
  },
);

const initialState = {
  user: null,
  token: null,
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || '未知错误';
      });
  },
});

export const { logout } = authSlice.actions;

// 添加默认导出
export default authSlice;