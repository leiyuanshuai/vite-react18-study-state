import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { authSlice } from '../features/auth/authSlice';
import { postsSlice } from '../features/posts/postsSlice';
import { commentsSlice } from '../features/comments/commentsSlice';
import { notificationsSlice } from '../features/notifications/notificationsSlice';
import { apiSlice } from '../features/api/apiSlice';
import { listenerMiddleware } from './listeners';

const rootReducer = combineReducers({
  auth: authSlice.reducer,
  posts: postsSlice.reducer,
  comments: commentsSlice.reducer,
  notifications: notificationsSlice.reducer,
  [apiSlice.reducerPath]: apiSlice.reducer,
});

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth'],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  devTools: true,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(apiSlice.middleware, listenerMiddleware.middleware),
});

export const persistor = persistStore(store);

export const selectAuth = (state) => state.auth;
export const selectPosts = (state) => state.posts;
export const selectComments = (state) => state.comments;
export const selectNotifications = (state) => state.notifications;
