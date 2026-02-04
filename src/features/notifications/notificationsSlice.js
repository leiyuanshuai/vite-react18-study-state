import { createSlice, createEntityAdapter, nanoid, createSelector } from '@reduxjs/toolkit';

// 使用 Entity Adapter 管理通知
// 按创建时间倒序排列（最新的在最前）
const notificationsAdapter = createEntityAdapter({
  sortComparer: (a, b) => b.createdAt - a.createdAt,
});

const initialState = notificationsAdapter.getInitialState();

export const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    // 1. notificationAdded: 添加通知
    // 这里使用了 `prepare` 回调的高级写法，允许我们在 Action 到达 reducer 之前定制 payload
    notificationAdded: {
      // 实际的 reducer 逻辑
      reducer: (state, action) => {
        notificationsAdapter.addOne(state, action.payload);
      },
      // prepare: 预处理函数
      // 接收组件 dispatch 时传入的参数，返回一个包含 payload 的对象
      // 这样可以在这里生成 ID (nanoid) 或时间戳，保持 reducer 的纯净性
      prepare: ({ message, type = 'info', autoHideMs = 3000 }) => ({
        payload: {
          id: nanoid(), // 生成唯一 ID
          message,
          type,
          autoHideMs,
          read: false,
          createdAt: Date.now(),
        },
      }),
    },

    // 2. notificationMarkedRead: 标记已读
    notificationMarkedRead(state, action) {
      notificationsAdapter.updateOne(state, {
        id: action.payload,
        changes: { read: true },
      });
    },

    // 3. notificationsCleared: 清空通知
    notificationsCleared(state) {
      notificationsAdapter.removeAll(state);
    },
  },
});

export const { notificationAdded, notificationMarkedRead, notificationsCleared } =
  notificationsSlice.actions;

// 获取基础 Selectors
const notificationsSelectors = notificationsAdapter.getSelectors((state) => state.notifications);

export const selectAllNotifications = notificationsSelectors.selectAll;

// 使用 createSelector 创建衍生选择器
// 计算未读消息数量
export const selectUnreadCount = createSelector(
  selectAllNotifications,
  (items) => items.filter((n) => !n.read).length,
);

// 导出 Reducer
export default notificationsSlice;
