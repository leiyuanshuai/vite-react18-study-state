import { createSlice, createEntityAdapter } from '@reduxjs/toolkit';

// 创建 entity adapter 来管理帖子数据
const postsAdapter = createEntityAdapter({
  // 按 ID 排序
  sortComparer: (a, b) => a.id - b.id,
});

// 使用 adapter 的 getInitialState 方法创建初始状态
const initialState = postsAdapter.getInitialState({
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
});

export const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    addPost: postsAdapter.addOne,
    addManyPosts: postsAdapter.addMany,
    deletePost: postsAdapter.removeOne,
    updatePost(state, action) {
      const { id, ...changes } = action.payload;
      postsAdapter.updateOne(state, { id, changes });
    },
    // 清除所有帖子
    clearPosts: postsAdapter.removeAll,
  },
  extraReducers: (builder) => {
    builder
    // 移除对未定义的 fetchPosts 的引用
    // 帖子数据将通过 RTK Query 获取
  },
});

// 导出 actions
export const { addPost, addManyPosts, deletePost, updatePost, clearPosts } = postsSlice.actions;

// 导出 selectors

export const {
  selectAll: selectAllPosts,
  selectById: selectPostById,
  selectIds: selectPostIds,
  selectTotal: selectTotalPosts,
} = postsAdapter.getSelectors(state => state.posts);

// 添加默认导出
export default postsSlice;
