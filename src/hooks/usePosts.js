import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchPosts,
  selectAllPosts,
  selectPostsState,
  updatePostTitleOptimistic,
  revertPostTitle,
  confirmPostTitle,
} from '../features/posts/postsSlice';
import {
  fetchCommentsByPost,
  selectCommentsForPost,
  selectCommentsStatusForPost,
  selectCommentsErrorForPost,
  addCommentOptimistic,
  confirmComment,
  revertComment,
} from '../features/comments/commentsSlice';

export function usePosts() {
  const dispatch = useDispatch();
  const posts = useSelector(selectAllPosts);
  const postsState = useSelector(selectPostsState);

  const ensurePostsLoaded = useCallback(() => {
    if (postsState.status === 'idle') {
      dispatch(fetchPosts());
    }
  }, [dispatch, postsState.status]);

  useEffect(() => {
    // 自动加载一次，模拟 React 19 新的 data loading hook（这里只用副作用实现）
    ensurePostsLoaded();
  }, [ensurePostsLoaded]);

  const reloadPosts = useCallback(() => {
    dispatch(fetchPosts());
  }, [dispatch]);

  const optimisticUpdateTitle = useCallback(
    async (post) => {
      const clientMutationId = Date.now();
      const originalTitle = post.title;
      const newTitle = post.title + ' *';

      dispatch(
        updatePostTitleOptimistic({
          id: post.id,
          newTitle,
          clientMutationId,
        }),
      );

      try {
        // 模拟服务端更新
        await new Promise((resolve) => setTimeout(resolve, 500));
        dispatch(
          confirmPostTitle({
            id: post.id,
            newTitle,
          }),
        );
      } catch {
        dispatch(
          revertPostTitle({
            id: post.id,
            originalTitle,
          }),
        );
      }
    },
    [dispatch],
  );

  return {
    posts,
    status: postsState.status,
    error: postsState.error,
    lastFetchedAt: postsState.lastFetchedAt,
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
