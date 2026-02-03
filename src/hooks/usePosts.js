import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addPost, deletePost, updatePost, addManyPosts } from '../features/posts/postsSlice';
import {
  fetchCommentsByPost,
  selectCommentsForPost,
  selectCommentsStatusForPost,
  selectCommentsErrorForPost,
  addCommentOptimistic,
  confirmComment,
  revertComment,
} from '../features/comments/commentsSlice';
import { useGetPostsQuery } from '../features/api/apiSlice';

export function usePosts({ pollingInterval = 30000 } = {}) {
  const dispatch = useDispatch();
  const { data: posts = [], isLoading, isError, error, refetch } = useGetPostsQuery(
    undefined, // 无参数
    {
      pollingInterval, // 30秒轮询一次
      refetchOnFocus: true, // 窗口获得焦点时重新获取
      refetchOnMountOrArgChange: true, // 组件挂载或参数变化时重新获取
    }
  );

  // 当帖子数据变化时，更新本地状态
  useEffect(() => {
    if (posts.length > 0) {
      dispatch(addManyPosts(posts));
    }
  }, [dispatch, posts]);

  const reloadPosts = useCallback(() => {
    refetch();
  }, [refetch]);

  const optimisticUpdateTitle = useCallback(
    async (post) => {
      const originalTitle = post.title;
      const newTitle = post.title + ' *';

      dispatch(
        updatePost({
          id: post.id,
          title: newTitle,
        }),
      );

      try {
        // 模拟服务端更新
        await new Promise((resolve) => setTimeout(resolve, 500));
        // 确认更新
      } catch {
        // 回滚更新
        dispatch(
          updatePost({
            id: post.id,
            title: originalTitle,
          }),
        );
      }
    },
    [dispatch],
  );

  return {
    posts,
    status: isLoading ? 'loading' : isError ? 'failed' : 'succeeded',
    error: isError ? error?.error || '加载失败' : null,
    reloadPosts,
    optimisticUpdateTitle,
  };
}

export function usePostDetail(postId) {
  const dispatch = useDispatch();
  const comments = useSelector(selectCommentsForPost(postId));
  const commentsStatus = useSelector(selectCommentsStatusForPost(postId));
  const commentsError = useSelector(selectCommentsErrorForPost(postId));

  useEffect(() => {
    if (commentsStatus === 'idle') {
      dispatch(fetchCommentsByPost(postId));
    }
  }, [dispatch, postId, commentsStatus]);

  const reloadComments = useCallback(() => {
    dispatch(fetchCommentsByPost(postId));
  }, [dispatch, postId]);

  const addComment = useCallback(
    async (content) => {
      const tempId = Date.now();
      const optimistic = {
        id: tempId,
        postId,
        name: 'You',
        email: 'you@example.com',
        body: content,
      };

      dispatch(
        addCommentOptimistic({
          postId,
          comment: optimistic,
        }),
      );

      try {
        // 模拟服务端创建
        await new Promise((resolve) => setTimeout(resolve, 600));
        dispatch(
          confirmComment({
            postId,
            tempId,
            realComment: {
              ...optimistic,
              id: tempId + 1,
            },
          }),
        );
      } catch {
        dispatch(
          revertComment({
            postId,
            tempId,
          }),
        );
      }
    },
    [dispatch, postId],
  );

  return {
    comments,
    commentsStatus,
    commentsError,
    reloadComments,
    addComment,
  };
}
