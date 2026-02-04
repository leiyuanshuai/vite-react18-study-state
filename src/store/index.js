import { configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';
// 默认存储引擎，Web 端使用 localStorage
import storage from 'redux-persist/lib/storage';
import { combineReducers } from '@reduxjs/toolkit';

// 导入各个功能模块的 Slice（切片）
import { apiSlice } from '../features/api/apiSlice';
import authSlice from '../features/auth/authSlice';
import postsSlice from '../features/posts/postsSlice';
import commentsSlice from '../features/comments/commentsSlice';
import notificationsSlice from '../features/notifications/notificationsSlice';

// 1. 组合 Root Reducer
// combineReducers 将多个 reducer 函数合并成一个根 reducer
// key (如 'auth') 决定了该 slice 在全局 state 中的属性名 (state.auth)
const rootReducer = combineReducers({
  auth: authSlice.reducer,
  posts: postsSlice.reducer,
  comments: commentsSlice.reducer,
  notifications: notificationsSlice.reducer,
  // RTK Query 的 reducer，路径由 apiSlice.reducerPath 定义（默认为 'api'）
  [apiSlice.reducerPath]: apiSlice.reducer,
});

// 2. 配置 Redux Persist (持久化)
// 这允许将 Redux state 保存到 localStorage，刷新页面不丢失
const persistConfig = {
  key: 'root', // 存储在 localStorage 中的 key 前缀
  storage, // 使用 localStorage 作为存储引擎
  whitelist: ['auth'], // 白名单：只持久化 'auth' slice，其他 slice 刷新后重置
  // blacklist: ['posts'], // 黑名单：除了 'posts' 外都持久化 (与 whitelist 二选一)
};

// 使用 persistReducer 包装 rootReducer，使其具备持久化能力
const persistedReducer = persistReducer(persistConfig, rootReducer);

// 3. 配置 Store (仓库)
// configureStore 是 Redux Toolkit 的核心 API，简化了 Store 创建
export const store = configureStore({
  // 使用包装后的持久化 reducer
  reducer: persistedReducer,

  // 配置中间件 (Middleware)
  // getDefaultMiddleware 返回 RTK 默认包含的中间件列表 (如 thunk, immutability check)
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      // 序列化检查配置：忽略 redux-persist 特有的非序列化 Action
      // 否则 Redux DevTools 会报错，因为 persist action 包含非序列化数据
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }).concat(apiSlice.middleware), // 必须添加 RTK Query 的中间件，以支持缓存、轮询等功能

  // 开启 Redux DevTools (仅在非生产环境)
  // eslint-disable-next-line no-undef
  devTools: process.env.NODE_ENV !== 'production',
});

// 4. 创建 Persistor
// 用于在组件树中通过 PersistGate 控制渲染延迟
export const persistor = persistStore(store);
