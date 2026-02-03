import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';

// 带取消与超时控制的 createAsyncThunk 示例
export const fetchPosts = createAsyncThunk(
  'posts/fetchPosts',
  async (_, { rejectWithValue, signal }) => {
    const controller = new AbortController();

    // thunk 被取消时，中断请求
    signal.addEventListener('abort', () => {
      controller.abort();
    });

    // 简单超时：5 秒后自动取消
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 5000);

    try {
      const res = await fetch('https://jsonplaceholder.typicode.com/posts', {
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error('网络错误');
      }
      const data = await res.json();
      return data.slice(0, 10);
    } catch (err) {
      if (err.name === 'AbortError') {
        return rejectWithValue('请求已取消（超时或手动取消）');
      }
      return rejectWithValue(err.message || '获取帖子失败');
    } finally {
      clearTimeout(timeoutId);
    }
  },
);

const initialState = {
  entities: {}, // id -> post
  ids: [],
  status: 'idle',
  error: null,
  lastFetchedAt: null,
};

export const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    updatePostTitleOptimistic(state, action) {
      const { id, newTitle, clientMutationId } = action.payload;
      const existing = state.entities[id];
      if (!existing) return;
      state.entities[id] = {
        ...existing,
        title: newTitle,
        _optimistic: true,
        _clientMutationId: clientMutationId,
      };
    },
    revertPostTitle(state, action) {
      const { id, originalTitle } = action.payload;
      const existing = state.entities[id];
      if (!existing) return;
      state.entities[id] = {
        ...existing,
        title: originalTitle,
        _optimistic: false,
      };
    },
    confirmPostTitle(state, action) {
      const { id, newTitle } = action.payload;
      const existing = state.entities[id];
      if (!existing) return;
      state.entities[id] = {
        ...existing,
        title: newTitle,
        _optimistic: false,
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.error = null;
        state.ids = action.payload.map((p) => p.id);
        state.entities = action.payload.reduce((acc, post) => {
          acc[post.id] = post;
          return acc;
        }, {});
        state.lastFetchedAt = Date.now();
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || '未知错误';
      });
  },
});

export const { updatePostTitleOptimistic, revertPostTitle, confirmPostTitle } = postsSlice.actions;

export const selectPostsState = (state) => state.posts;
export const selectAllPosts = createSelector(selectPostsState, (posts) =>
  posts.ids.map((id) => posts.entities[id]),
);
export const selectPostById = (postId) =>
  createSelector(selectPostsState, (posts) => posts.entities[postId]);
