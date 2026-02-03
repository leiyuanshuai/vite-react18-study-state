import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'

export function Login() {
  const { isAuthenticated, user, status, error, login, logout } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!username || !password) return
    login({ username, password })
  }

  if (isAuthenticated) {
    return (
      <div className="card">
        <p>
          已登录用户：<strong>{user?.name}</strong>
        </p>
        <button onClick={logout}>退出登录</button>
      </div>
    )
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>用户登录（Redux Toolkit + Thunk）</h2>
      <div className="form-row">
        <label>
          用户名
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="输入任意用户名"
          />
        </label>
      </div>
      <div className="form-row">
        <label>
          密码
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="输入任意密码"
          />
        </label>
      </div>
      <button type="submit" disabled={status === 'loading'}>
        {status === 'loading' ? '登录中...' : '登录'}
      </button>
      {error && <p className="error-text">{error}</p>}
    </form>
  )
}

