import { createSlice, createEntityAdapter } from '@reduxjs/toolkit';

// 1. createEntityAdapter: 创建实体适配器
// 用于高效管理规范化的数据结构（即 { ids: [], entities: {} } 的形式）。
// 它可以自动生成一组 CRUD (增删改查) reducer 和 selector。
const postsAdapter = createEntityAdapter({
  // sortComparer: 指定排序规则。这里按 ID 升序排列。
  // 这样无论何时添加数据，selectAll 获取到的数组都是有序的。
  sortComparer: (a, b) => a.id - b.id,
});

// 2. getInitialState: 生成初始状态
// 返回值形如：{ ids: [], entities: {}, status: 'idle', error: null }
// 可以在这里扩展除实体数据以外的其他状态字段 (如 status, error)。
const initialState = postsAdapter.getInitialState({
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
});

// 3. createSlice: 创建 Slice
export const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    // 使用 Adapter 提供的预设 Reducer 函数
    // addOne: 添加单条数据
    addPost: postsAdapter.addOne,

    // addMany: 批量添加数据
    addManyPosts: postsAdapter.addMany,

    // removeOne: 根据 ID 删除单条数据
    deletePost: postsAdapter.removeOne,

    // 自定义 Reducer，内部调用 updateOne
    updatePost(state, action) {
      const { id, ...changes } = action.payload;
      // updateOne: 更新单条数据，接收 { id, changes } 对象
      postsAdapter.updateOne(state, { id, changes });
    },

    // removeAll: 清空所有数据
    clearPosts: postsAdapter.removeAll,
  },
  extraReducers: (builder) => {
    // 如果需要处理异步 Thunk 的状态（如 loading），可以在这里添加 addCase
    // 目前此处留空，因为帖子数据主要通过 RTK Query 获取
    builder;
    // 示例：
    // .addCase(someAsyncThunk.pending, (state) => { state.status = 'loading' })
  },
});

// 导出同步 Actions
export const { addPost, addManyPosts, deletePost, updatePost, clearPosts } = postsSlice.actions;

// 4. getSelectors: 生成 Selectors
// 适配器会自动生成一组常用的 Selector：
// - selectAll: 获取所有实体数组
// - selectById: 根据 ID 获取实体
// - selectIds: 获取所有 ID 数组
// - selectTotal: 获取实体总数
// 需要传入一个 selector 函数，告诉 adapter 在全局 state 中哪里可以找到这个 slice 的状态 (state.posts)
export const {
  selectAll: selectAllPosts,
  selectById: selectPostById,
  selectIds: selectPostIds,
  selectTotal: selectTotalPosts,
} = postsAdapter.getSelectors((state) => state.posts);

// 导出 Reducer
export default postsSlice;
