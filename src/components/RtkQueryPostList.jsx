import { useGetPostsQuery } from '../features/api/apiSlice'

export function RtkQueryPostList() {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useGetPostsQuery()

  return (
    <section className="card">
      <div className="card-header">
        <h2>RTK Query Posts 列表示例</h2>
        <button onClick={() => refetch()} disabled={isFetching}>
          {isFetching ? '刷新中...' : '手动刷新'}
        </button>
      </div>
      {isLoading && <p>首次加载中（带缓存）...</p>}
      {isError && (
        <p className="error-text">
          {(error && error.error) || '请求失败'}
        </p>
      )}
      {data && (
        <ul className="post-list">
          {data.map((post) => (
            <li key={post.id} className="post-item">
              <div className="post-title">{post.title}</div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

