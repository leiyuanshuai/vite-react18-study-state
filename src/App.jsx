import './App.css'
import { useState } from 'react'
import { Login } from './components/Login'
import { PostList } from './components/PostList'
import { PostDetail } from './components/PostDetail'
import { RtkQueryPostList } from './components/RtkQueryPostList'
import { NotificationsToaster } from './components/NotificationsToaster'
import { useAuth } from './hooks/useAuth'

function App() {
  const { isAuthenticated } = useAuth()
  const [selectedPost, setSelectedPost] = useState(null)

  return (
    <div className="app-shell">
      <NotificationsToaster />
      <header className="app-header">
        <h1>Redux Toolkit 复杂状态 Demo</h1>
        <p className="subtitle">
          认证 + 异步加载 + Posts / Comments 嵌套 + 乐观更新 + 持久化
        </p>
      </header>

      <main className="layout">
        <aside className="left-column">
          <Login />
          {!isAuthenticated && (
            <p className="hint-text">
              登录状态会通过 <code>redux-persist</code> 持久化到
              localStorage，刷新页面仍然保持。
            </p>
          )}
        </aside>

        <section className="right-column">
          <div className="columns-2">
            <PostList onSelectPost={setSelectedPost} />
            <PostDetail post={selectedPost} />
          </div>
          <RtkQueryPostList />
        </section>
      </main>
    </div>
  )
}

export default App
