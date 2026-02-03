import React, { useEffect, useState } from 'react';
import { useGetPostsQuery } from '../features/api/apiSlice';

export function RtkQueryPostList() {
  const [polling, setPolling] = useState(false);
  const { data: posts, isLoading, error, refetch } = useGetPostsQuery();

  // 轮询控制
  useEffect(() => {
    let intervalId;
    if (polling && !isLoading) {
      intervalId = setInterval(() => {
        refetch();
      }, 30000); // 每30秒轮询一次
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [polling, isLoading, refetch]);

  const togglePolling = () => {
    setPolling(!polling);
  };

  if (isLoading) return <div>加载中...</div>;
  if (error) return <div>错误: {error.message}</div>;

  return (
    <div className="rtk-query-demo">
      <h3>RTK Query Demo</h3>
      <button onClick={togglePolling}>
        {polling ? '停止轮询' : '开始轮询'}
      </button>
      <ul>
        {posts?.map((post) => (
          <li key={post.id}>
            <strong>{post.title}</strong>
            <p>{post.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}