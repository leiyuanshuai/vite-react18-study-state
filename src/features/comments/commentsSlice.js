import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';

// 1. 创建异步 Thunk：获取特定帖子的评论
export const fetchCommentsByPost = createAsyncThunk(
  'comments/fetchByPost',
  async (postId, { rejectWithValue }) => {
    try {
      const res = await fetch(`https://jsonplaceholder.typicode.com/posts/${postId}/comments`);
      if (!res.ok) {
        throw new Error('网络错误');
      }
      const data = await res.json();
      // 返回的数据将作为 action.payload
      return { postId, comments: data };
    } catch (err) {
      // 传递错误信息
      return rejectWithValue(err.message || '获取评论失败');
    }
  },
);

// 初始状态：采用“按 ID 索引”的结构，方便按需存取
const initialState = {
  // 结构：{ [postId]: [comments] }
  byPostId: {},
  // 结构：{ [postId]: 'loading' | 'succeeded' | 'failed' }
  statusByPostId: {},
  // 结构：{ [postId]: errorMsg }
  errorByPostId: {},
};

export const commentsSlice = createSlice({
  name: 'comments',
  initialState,
  reducers: {
    // 乐观更新：在服务器响应前先将评论显示在 UI 上
    addCommentOptimistic(state, action) {
      const { postId, comment } = action.payload;
      const list = state.byPostId[postId] || [];
      // 标记为 _optimistic: true，UI 可以据此显示不同的样式（如灰色文字）
      state.byPostId[postId] = [
        ...list,
        { ...comment, _optimistic: true, id: comment.id ?? Date.now() },
      ];
    },
    // 确认评论：当服务器返回成功，替换乐观评论为正式数据
    confirmComment(state, action) {
      const { postId, tempId, realComment } = action.payload;
      const list = state.byPostId[postId] || [];
      state.byPostId[postId] = list.map((c) =>
        c.id === tempId ? { ...realComment, _optimistic: false } : c,
      );
    },
    // 回滚评论：当服务器返回失败，移除乐观插入的评论
    revertComment(state, action) {
      const { postId, tempId } = action.payload;
      const list = state.byPostId[postId] || [];
      state.byPostId[postId] = list.filter((c) => c.id !== tempId);
    },
  },
  extraReducers: (builder) => {
    builder
      // 监听 fetchCommentsByPost.pending
      .addCase(fetchCommentsByPost.pending, (state, action) => {
        // action.meta.arg 包含了传给 Thunk 的第一个参数 (即 postId)
        const postId = action.meta.arg;
        state.statusByPostId[postId] = 'loading';
        state.errorByPostId[postId] = null;
      })
      // 监听 fetchCommentsByPost.fulfilled
      .addCase(fetchCommentsByPost.fulfilled, (state, action) => {
        const { postId, comments } = action.payload;
        state.statusByPostId[postId] = 'succeeded';
        state.byPostId[postId] = comments;
      })
      // 监听 fetchCommentsByPost.rejected
      .addCase(fetchCommentsByPost.rejected, (state, action) => {
        const postId = action.meta.arg;
        state.statusByPostId[postId] = 'failed';
        state.errorByPostId[postId] = action.payload || '未知错误';
      });
  },
});

export const { addCommentOptimistic, confirmComment, revertComment } = commentsSlice.actions;

// --- Selectors (选择器) ---
// 作用：封装从 state 中提取数据的逻辑，方便组件调用。

export const selectCommentsState = (state) => state.comments;

// createSelector: 创建记忆化选择器（Memoized Selector）
// 只有当依赖的 state 发生变化时，才会重新计算，提升性能。
export const selectCommentsForPost = (postId) =>
  createSelector(selectCommentsState, (comments) => comments.byPostId[postId] || []);

export const selectCommentsStatusForPost = (postId) =>
  createSelector(selectCommentsState, (comments) => comments.statusByPostId[postId] || 'idle');

export const selectCommentsErrorForPost = (postId) =>
  createSelector(selectCommentsState, (comments) => comments.errorByPostId[postId] || null);

// 导出 Reducer
export default commentsSlice;
