import { createSlice, createEntityAdapter, nanoid, createSelector } from '@reduxjs/toolkit';

const notificationsAdapter = createEntityAdapter({
  sortComparer: (a, b) => b.createdAt - a.createdAt,
});

const initialState = notificationsAdapter.getInitialState();

export const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    notificationAdded: {
      reducer: (state, action) => {
        notificationsAdapter.addOne(state, action.payload);
      },
      prepare: ({ message, type = 'info', autoHideMs = 3000 }) => ({
        payload: {
          id: nanoid(),
          message,
          type,
          autoHideMs,
          read: false,
          createdAt: Date.now(),
        },
      }),
    },
    notificationMarkedRead(state, action) {
      notificationsAdapter.updateOne(state, {
        id: action.payload,
        changes: { read: true },
      });
    },
    notificationsCleared(state) {
      notificationsAdapter.removeAll(state);
    },
  },
});

export const { notificationAdded, notificationMarkedRead, notificationsCleared } =
  notificationsSlice.actions;

const notificationsSelectors = notificationsAdapter.getSelectors((state) => state.notifications);

export const selectAllNotifications = notificationsSelectors.selectAll;
export const selectUnreadCount = createSelector(
  selectAllNotifications,
  (items) => items.filter((n) => !n.read).length,
);

// 添加默认导出
export default notificationsSlice;
