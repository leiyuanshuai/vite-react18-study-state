import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const apiSlice = createApi({
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://jsonplaceholder.typicode.com',
  }),
  endpoints: (builder) => ({
    // 获取帖子列表
    getPosts: builder.query({
      query: () => '/posts',
      transformResponse: (response) => response.slice(0, 10),
      providesTags: (result, error, arg) => 
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Post', id })),
              { type: 'Post', id: 'LIST' },
            ]
          : [{ type: 'Post', id: 'LIST' }],
      // 缓存失效策略
      keepUnusedDataFor: 5 * 60, // 5分钟
    }),

    // 获取单个帖子
    getPost: builder.query({
      query: (postId) => `/posts/${postId}`,
      providesTags: (result, error, postId) => [{ type: 'Post', id: postId }],
    }),

    // 创建评论（乐观更新）
    addComment: builder.mutation({
      query: ({ postId, comment }) => ({
        url: `/posts/${postId}/comments`,
        method: 'POST',
        body: comment,
      }),
      // 乐观更新：立即在 UI 显示新评论
      async onQueryStarted({ postId, comment }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          apiSlice.util.updateQueryData('getPosts', undefined, (draft) => {
            if (!draft.find((p) => p.id === postId)) return;
            draft.push(comment);
          })
        );
        
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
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
        const patch = dispatch(
          apiSlice.util.updateQueryData('getPosts', undefined, (draft) => {
            const post = draft.find((p) => p.id === id);
            if (post) {
              post.title = title;
              post._optimistic = true;
            }
          })
        );

        try {
          await queryFulfilled;
        } catch {
          patch.undo();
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

export const {
  useGetPostsQuery,
  useGetPostQuery,
  useAddCommentMutation,
  useUpdatePostTitleMutation,
  useDeletePostMutation,
} = apiSlice;
