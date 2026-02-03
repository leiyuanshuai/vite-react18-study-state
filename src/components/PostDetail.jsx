import { useState } from 'react'
import { usePostDetail } from '../hooks/usePosts'

export function PostDetail({ post }) {
  const [commentText, setCommentText] = useState('')
  const {
    comments,
    commentsStatus,
    commentsError,
    reloadComments,
    addComment,
  } = usePostDetail(post?.id)

  if (!post) {
    return (
      <section className="card">
        <p>请选择左侧列表中的一篇文章。</p>
      </section>
    )
  }

  const handleAddComment = async (e) => {
    e.preventDefault()
    if (!commentText.trim()) return
    await addComment(commentText.trim())
    setCommentText('')
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2>Post Detail（嵌套 comments + 乐观更新）</h2>
        <button onClick={reloadComments} disabled={commentsStatus === 'loading'}>
          重新加载评论
        </button>
      </div>

      <article className="post-detail">
        <h3>{post.title}</h3>
        <p>{post.body}</p>
      </article>

      <form className="comment-form" onSubmit={handleAddComment}>
        <label>
          新评论
          <textarea
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="输入评论内容，提交后立即乐观显示"
          />
        </label>
        <button type="submit" disabled={commentsStatus === 'loading'}>
          {commentsStatus === 'loading' ? '提交中...' : '添加评论（乐观）'}
        </button>
      </form>

      {commentsStatus === 'loading' && <p>评论加载中...</p>}
      {commentsStatus === 'failed' && (
        <p className="error-text">{commentsError}</p>
      )}

      <ul className="comment-list">
        {comments?.map((c) => (
          <li
            key={c.id}
            className={'comment-item' + (c._optimistic ? ' optimistic' : '')}
          >
            <div className="comment-meta">
              <span>{c.email}</span>
              {c._optimistic && <span className="badge">本地乐观</span>}
            </div>
            <p>{c.body}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

