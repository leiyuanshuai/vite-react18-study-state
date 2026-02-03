import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';

// Fetch comments for a single post
export const fetchCommentsByPost = createAsyncThunk(
  'comments/fetchByPost',
  async (postId, { rejectWithValue }) => {
    try {
      const res = await fetch(`https://jsonplaceholder.typicode.com/posts/${postId}/comments`);
      if (!res.ok) {
        throw new Error('网络错误');
      }
      const data = await res.json();
      return { postId, comments: data };
    } catch (err) {
      return rejectWithValue(err.message || '获取评论失败');
    }
  },
);

const initialState = {
  // postId -> [comments]
  byPostId: {},
  statusByPostId: {}, // postId -> 'idle' | 'loading' | 'succeeded' | 'failed'
  errorByPostId: {}, // postId -> error msg
};

export const commentsSlice = createSlice({
  name: 'comments',
  initialState,
  reducers: {
    // optimistic add comment for a post
    addCommentOptimistic(state, action) {
      const { postId, comment } = action.payload;
      const list = state.byPostId[postId] || [];
      state.byPostId[postId] = [
        ...list,
        { ...comment, _optimistic: true, id: comment.id ?? Date.now() },
      ];
    },
    confirmComment(state, action) {
      const { postId, tempId, realComment } = action.payload;
      const list = state.byPostId[postId] || [];
      state.byPostId[postId] = list.map((c) =>
        c.id === tempId ? { ...realComment, _optimistic: false } : c,
      );
    },
    revertComment(state, action) {
      const { postId, tempId } = action.payload;
      const list = state.byPostId[postId] || [];
      state.byPostId[postId] = list.filter((c) => c.id !== tempId);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCommentsByPost.pending, (state, action) => {
        const postId = action.meta.arg;
        state.statusByPostId[postId] = 'loading';
        state.errorByPostId[postId] = null;
      })
      .addCase(fetchCommentsByPost.fulfilled, (state, action) => {
        const { postId, comments } = action.payload;
        state.statusByPostId[postId] = 'succeeded';
        state.byPostId[postId] = comments;
      })
      .addCase(fetchCommentsByPost.rejected, (state, action) => {
        const postId = action.meta.arg;
        state.statusByPostId[postId] = 'failed';
        state.errorByPostId[postId] = action.payload || '未知错误';
      });
  },
});

export const { addCommentOptimistic, confirmComment, revertComment } = commentsSlice.actions;

// Selectors
export const selectCommentsState = (state) => state.comments;
export const selectCommentsForPost = (postId) =>
  createSelector(selectCommentsState, (comments) => comments.byPostId[postId] || []);
export const selectCommentsStatusForPost = (postId) =>
  createSelector(selectCommentsState, (comments) => comments.statusByPostId[postId] || 'idle');
export const selectCommentsErrorForPost = (postId) =>
  createSelector(selectCommentsState, (comments) => comments.errorByPostId[postId] || null);

// 添加默认导出
export default commentsSlice;
