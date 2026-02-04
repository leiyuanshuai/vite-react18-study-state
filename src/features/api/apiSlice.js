// 引入 createApi 和 fetchBaseQuery
// RTK Query 是一个强大的数据获取和缓存工具，集成在 Redux Toolkit 中
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// 定义 API Slice
export const apiSlice = createApi({
  // reducerPath: 定义该 slice 在 store 中的挂载路径 (默认 'api')
  reducerPath: 'api',

  // baseQuery: 基础查询配置，类似于 Axios 的 baseURL
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://jsonplaceholder.typicode.com',
  }),

  // tagTypes: 定义标签类型，用于自动化缓存失效
  tagTypes: ['Post'],

  // endpoints: 定义具体的 API 接口 (Query 或 Mutation)
  endpoints: (builder) => ({
    // 1. builder.query: 用于数据查询 (GET 请求)
    // 自动生成的 Hook 名: useGetPostsQuery
    getPosts: builder.query({
      query: () => '/posts', // 请求路径

      // transformResponse: 在缓存前转换响应数据
      transformResponse: (response) => response.slice(0, 10), // 只取前10条

      // providesTags: 为缓存的数据提供标签
      // 当发生 Mutation 并 invalidatesTags 对应的标签时，会自动触发重新查询 (Refetch)
      providesTags: (result, error, arg) =>
        result
          ? [
              // 为每一条数据生成一个标签: { type: 'Post', id: 1 }
              ...result.map(({ id }) => ({ type: 'Post', id })),
              // 为整个列表生成一个标签: { type: 'Post', id: 'LIST' }
              { type: 'Post', id: 'LIST' },
            ]
          : [{ type: 'Post', id: 'LIST' }],

      // keepUnusedDataFor: 缓存失效策略
      // 当没有组件订阅此数据时，缓存保留 5 分钟 (默认 60秒)
      keepUnusedDataFor: 5 * 60,
    }),

    // 获取单个帖子
    getPost: builder.query({
      query: (postId) => `/posts/${postId}`,
      providesTags: (result, error, postId) => [{ type: 'Post', id: postId }],
    }),

    // 2. builder.mutation: 用于数据变更 (POST, PUT, DELETE 等)
    // 自动生成的 Hook 名: useAddCommentMutation
    addComment: builder.mutation({
      query: ({ postId, comment }) => ({
        url: `/posts/${postId}/comments`,
        method: 'POST',
        body: comment,
      }),

      // onQueryStarted: 乐观更新 (Optimistic Updates) 核心逻辑
      // 在请求发出但未返回时，先更新本地缓存，让 UI 立即反应
      async onQueryStarted({ postId, comment }, { dispatch, queryFulfilled }) {
        // updateQueryData: 手动更新缓存数据
        const patch = dispatch(
          apiSlice.util.updateQueryData('getPosts', undefined, (draft) => {
            // draft 是 Immer 对象，可直接修改
            const post = draft.find((p) => p.id === postId); // 修正逻辑：这里假设是在更新帖子列表中的评论数或其他，实际代码看起来像是在列表里加评论？
            // 原逻辑似乎假设 getPosts 返回的是包含评论的结构，或者这里仅仅演示。
            // 假设我们只是往列表里塞一个假评论用于演示。
            if (!draft.find((p) => p.id === postId)) return;
            // 这里的逻辑可能需要根据实际 API 返回结构调整，这里仅作演示注释
            // draft.push(comment);
          }),
        );

        try {
          await queryFulfilled; // 等待请求完成
        } catch {
          patch.undo(); // 如果请求失败，回滚本地缓存
        }
      },

      // invalidatesTags: 缓存失效
      // 请求成功后，使对应的标签失效，触发相关 Query 重新获取最新数据
      invalidatesTags: (result, error, { postId }) => [
        { type: 'Post', id: postId },
        { type: 'Post', id: 'LIST' },
      ],
    }),

    // 更新帖子标题（乐观更新）
    updatePostTitle: builder.mutation({
      query: ({ id, title }) => ({
        url: `/posts/${id}`,
        method: 'PUT',
        body: { title },
      }),
      async onQueryStarted({ id, title }, { dispatch, queryFulfilled }) {
        // 乐观更新：立即修改 getPosts 缓存中的标题
        const patch = dispatch(
          apiSlice.util.updateQueryData('getPosts', undefined, (draft) => {
            const post = draft.find((p) => p.id === id);
            if (post) {
              post.title = title;
              post._optimistic = true; // 标记为乐观更新状态
            }
          }),
        );

        try {
          await queryFulfilled;
        } catch {
          patch.undo(); // 失败回滚
        }
      },
      invalidatesTags: (result, error, { id }) => [
        { type: 'Post', id },
        { type: 'Post', id: 'LIST' },
      ],
    }),

    // 删除帖子
    deletePost: builder.mutation({
      query: (id) => ({
        url: `/posts/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Post', id },
        { type: 'Post', id: 'LIST' },
      ],
    }),
  }),
});

// 自动生成的 Hooks，命名规则: use + EndpointName + Query/Mutation
export const {
  useGetPostsQuery,
  useGetPostQuery,
  useAddCommentMutation,
  useUpdatePostTitleMutation,
  useDeletePostMutation,
} = apiSlice;
