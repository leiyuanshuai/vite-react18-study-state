import { useState } from 'react'
import { usePosts } from '../hooks/usePosts'

export function PostList({ onSelectPost }) {
  const { posts, status, error, reloadPosts, optimisticUpdateTitle } = usePosts()
  const [selectedId, setSelectedId] = useState(null)

  const handleSelect = (post) => {
    setSelectedId(post.id)
    onSelectPost?.(post)
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2>Posts（异步加载 + 缓存 + 乐观更新）</h2>
        <button onClick={reloadPosts} disabled={status === 'loading'}>
          重新加载
        </button>
      </div>
      {status === 'loading' && <p>加载中...</p>}
      {status === 'failed' && <p className="error-text">{error}</p>}
      {status === 'succeeded' && (
        <ul className="post-list">
          {posts.map((post) => (
            <li
              key={post.id}
              className={
                'post-item' +
                (post.id === selectedId ? ' selected' : '') +
                (post._optimistic ? ' optimistic' : '')
              }
              onClick={() => handleSelect(post)}
            >
              <div className="post-title">{post.title}</div>
              <div className="post-actions">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    optimisticUpdateTitle(post)
                  }}
                >
                  乐观更新标题
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

