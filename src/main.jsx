import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// react-redux: 提供 Provider 组件，将 Redux Store 注入到 React 组件树中
import { Provider } from 'react-redux';
// redux-persist: 提供 PersistGate 组件，用于处理持久化数据的恢复过程
import { PersistGate } from 'redux-persist/integration/react';
import './index.css';
import App from './App.jsx';
// 导入配置好的 store 和 persistor
import { persistor, store } from './store';

createRoot(document.getElementById('root')).render(
  // <StrictMode>

  // 1. Provider
  // 必须包裹在应用的最外层（或需要访问 Store 的组件树外层）。
  // 它的 `store` prop 接收创建好的 Redux store 实例。
  // 内部所有组件都可以通过 useSelector 和 useDispatch 访问这个 store。
  <Provider store={store}>
    {/*
      2. PersistGate
      用于延迟应用的 UI 渲染，直到持久化的状态（从 localStorage）被取回并保存到 Redux Store 中。
      - loading: 在恢复状态期间显示的组件（例如 loading spinner），这里设为 null 表示不显示。
      - persistor: 传入 persistStore 创建的 persistor 实例。
    */}
    <PersistGate loading={null} persistor={persistor}>
      <App />
    </PersistGate>
  </Provider>,
  // </StrictMode>,
);
