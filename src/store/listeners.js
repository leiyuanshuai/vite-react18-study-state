import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { login } from '../features/auth/authSlice';
import {
  notificationAdded,
  notificationMarkedRead,
} from '../features/notifications/notificationsSlice';

export const listenerMiddleware = createListenerMiddleware();

listenerMiddleware.startListening({
  matcher: isAnyOf(login.fulfilled),
  effect: async (action, listenerApi) => {
    const userName = action.payload?.user?.name ?? '用户';

    const resultAction = listenerApi.dispatch(
      notificationAdded({
        message: `欢迎回来，${userName}！(来自 listenerMiddleware)`,
        type: 'success',
      }),
    );

    const notificationId = resultAction.payload.id;
    await listenerApi.delay(2500);
    listenerApi.dispatch(notificationMarkedRead(notificationId));
  },
});
