import { configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { combineReducers } from '@reduxjs/toolkit';
import { apiSlice } from '../features/api/apiSlice';
import authSlice from '../features/auth/authSlice';
import postsSlice from '../features/posts/postsSlice';
import commentsSlice from '../features/comments/commentsSlice';
import notificationsSlice from '../features/notifications/notificationsSlice';

// 组合所有 slices
const rootReducer = combineReducers({
  auth: authSlice.reducer,
  posts: postsSlice.reducer,
  comments: commentsSlice.reducer,
  notifications: notificationsSlice.reducer,
  [apiSlice.reducerPath]: apiSlice.reducer,
});

// 持久化配置
const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth'],
};

// 创建持久化 reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// 配置 store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }).concat(apiSlice.middleware),
  // eslint-disable-next-line no-undef
  devTools: process.env.NODE_ENV !== 'production',
});

// 创建 persistor
export const persistor = persistStore(store);
