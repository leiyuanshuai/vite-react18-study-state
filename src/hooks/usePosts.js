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

// 自定义 Hook: 管理帖子列表逻辑
export function usePosts({ pollingInterval = 30000 } = {}) {
  const dispatch = useDispatch();

  // 1. 使用 RTK Query 的 Hook 获取数据
  // 它会自动处理 loading, error, caching, polling 等复杂逻辑
  const {
    data: posts = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useGetPostsQuery(
    undefined, // query 参数 (这里无参数)
    {
      pollingInterval, // 轮询间隔 (毫秒)：每 30 秒自动重新获取
      refetchOnFocus: true, // 窗口获得焦点时重新获取
      refetchOnMountOrArgChange: true, // 组件挂载或参数变化时重新获取
    },
  );

  // 同步 RTK Query 数据到本地 Redux Slice (可选)
  // 在某些场景下，你可能希望将 Server State (RTK Query) 同步到 Client State (postsSlice)
  // 但通常直接使用 useGetPostsQuery 返回的 data 就足够了，这里仅作为演示
  useEffect(() => {
    if (posts.length > 0) {
      dispatch(addManyPosts(posts));
    }
  }, [dispatch, posts]);

  // 手动刷新数据
  const reloadPosts = useCallback(() => {
    refetch(); // RTK Query 提供的重取函数
  }, [refetch]);

  // 演示：乐观更新 (Optimistic UI) - 修改标题
  const optimisticUpdateTitle = useCallback(
    async (post) => {
      const originalTitle = post.title;
      const newTitle = post.title + ' *';

      // 1. 立即更新 Redux Store，UI 会立刻变化
      dispatch(
        updatePost({
          id: post.id,
          title: newTitle,
        }),
      );

      try {
        // 2. 发送请求给服务器 (模拟延迟)
        await new Promise((resolve) => setTimeout(resolve, 500));
        // 请求成功：不需要做任何事，因为 UI 已经是新的了
      } catch {
        // 3. 请求失败：回滚到原始值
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

// 自定义 Hook: 管理单个帖子的详情和评论
export function usePostDetail(postId) {
  const dispatch = useDispatch();

  // 使用 Memoized Selectors 获取状态，避免不必要的重渲染
  const comments = useSelector(selectCommentsForPost(postId));
  const commentsStatus = useSelector(selectCommentsStatusForPost(postId));
  const commentsError = useSelector(selectCommentsErrorForPost(postId));

  // 初始化加载评论
  useEffect(() => {
    if (commentsStatus === 'idle') {
      dispatch(fetchCommentsByPost(postId));
    }
  }, [dispatch, postId, commentsStatus]);

  const reloadComments = useCallback(() => {
    dispatch(fetchCommentsByPost(postId));
  }, [dispatch, postId]);

  // 演示：乐观更新 - 添加评论
  const addComment = useCallback(
    async (content) => {
      const tempId = Date.now(); // 生成临时 ID
      const optimistic = {
        id: tempId,
        postId,
        name: 'You',
        email: 'you@example.com',
        body: content,
      };

      // 1. 乐观添加：立即显示在 UI
      dispatch(
        addCommentOptimistic({
          postId,
          comment: optimistic,
        }),
      );

      try {
        // 2. 模拟服务器请求
        await new Promise((resolve) => setTimeout(resolve, 600));

        // 3. 成功：用真实数据替换临时数据 (Confirm)
        dispatch(
          confirmComment({
            postId,
            tempId,
            realComment: {
              ...optimistic,
              id: tempId + 1, // 假设服务器返回了新 ID
            },
          }),
        );
      } catch {
        // 4. 失败：移除临时数据 (Revert)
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
