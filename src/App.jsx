import './App.css';
import { useState } from 'react';
import { Login } from './components/Login';
import { PostList } from './components/PostList';
import { PostDetail } from './components/PostDetail';
import { RtkQueryPostList } from './components/RtkQueryPostList';
import { NotificationsToaster } from './components/NotificationsToaster';
import { useAuth } from './hooks/useAuth';
import {
  UseReducerDemo,
  UseContextDemo,
  UseInsertionEffectDemo,
  UseMemoCallbackDemo,
  UseDeferredValueTransitionDemo,
  UseRefImperativeHandleDemo,
} from './components/hooks-demo';

function App() {
  const { isAuthenticated } = useAuth();
  const [selectedPost, setSelectedPost] = useState(null);
  const [currentView, setCurrentView] = useState('posts'); // 'posts' | 'hooks'
  const [activeHookDemo, setActiveHookDemo] = useState('useReducer');

  const renderHooksDemo = () => {
    const demos = {
      useReducer: <UseReducerDemo />,
      useContext: <UseContextDemo />,
      useInsertionEffect: <UseInsertionEffectDemo />,
      useMemoCallback: <UseMemoCallbackDemo />,
      concurrent: <UseDeferredValueTransitionDemo />,
      refs: <UseRefImperativeHandleDemo />,
    };

    return (
      <div className="hooks-demo-container">
        <div className="hooks-nav mb-4 flex flex-wrap gap-2">
          {Object.keys(demos).map((key) => (
            <button
              key={key}
              onClick={() => setActiveHookDemo(key)}
              className={`px-3 py-1 rounded text-sm ${
                activeHookDemo === key
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              {key}
            </button>
          ))}
        </div>
        <div className="demo-content">{demos[activeHookDemo]}</div>
      </div>
    );
  };

  return (
    <div className="app-shell">
      <NotificationsToaster />
      <header className="app-header">
        <h1>Redux Toolkit & React Hooks Demo</h1>
        <p className="subtitle">认证 + 异步加载 + 状态管理最佳实践</p>
      </header>

      <main className="layout">
        <aside className="left-column">
          <Login />
          {!isAuthenticated && (
            <p className="hint-text">
              登录状态会通过 <code>redux-persist</code> 持久化到 localStorage，刷新页面仍然保持。
            </p>
          )}

          <hr className="my-4 border-gray-300" />

          <nav className="flex flex-col gap-2">
            <button
              onClick={() => setCurrentView('posts')}
              className={`text-left px-3 py-2 rounded ${currentView === 'posts' ? 'bg-blue-100 font-bold' : 'hover:bg-gray-100'}`}
            >
              📦 RTK Posts Demo
            </button>
            <button
              onClick={() => setCurrentView('hooks')}
              className={`text-left px-3 py-2 rounded ${currentView === 'hooks' ? 'bg-blue-100 font-bold' : 'hover:bg-gray-100'}`}
            >
              ⚓ React Hooks Demo
            </button>
          </nav>
        </aside>

        <section className="right-column">
          {currentView === 'posts' ? (
            <>
              <div className="columns-2">
                <PostList onSelectPost={setSelectedPost} />
                <PostDetail post={selectedPost} />
              </div>
              <RtkQueryPostList />
            </>
          ) : (
            renderHooksDemo()
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
