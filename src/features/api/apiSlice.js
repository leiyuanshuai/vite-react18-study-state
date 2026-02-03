import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://jsonplaceholder.typicode.com',
  }),
  tagTypes: ['Post', 'Comment'],
  endpoints: (builder) => ({
    getPosts: builder.query({
      query: () => '/posts?_limit=10',
      providesTags: (result) =>
        result
          ? [...result.map((post) => ({ type: 'Post', id: post.id })), { type: 'Post', id: 'LIST' }]
          : [{ type: 'Post', id: 'LIST' }],
    }),
  }),
});

export const { useGetPostsQuery } = apiSlice;
