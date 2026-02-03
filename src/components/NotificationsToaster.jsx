import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  selectAllNotifications,
  selectUnreadCount,
  notificationMarkedRead,
  notificationsCleared,
} from '../features/notifications/notificationsSlice'

// 全局右上角 Toast 组件，展示 listenerMiddleware 等地方派发的通知
export function NotificationsToaster() {
  const dispatch = useDispatch()
  const notifications = useSelector(selectAllNotifications)
  const unreadCount = useSelector(selectUnreadCount)

  // 额外保险：根据 autoHideMs 自动标记为已读
  useEffect(() => {
    const timers = notifications.map((n) => {
      if (n.read || !n.autoHideMs) return null
      const id = window.setTimeout(() => {
        dispatch(notificationMarkedRead(n.id))
      }, n.autoHideMs)
      return id
    })
    return () => {
      timers.forEach((t) => t != null && window.clearTimeout(t))
    }
  }, [notifications, dispatch])

  if (!notifications.length) return null

  return (
    <div className="toast-root" aria-live="polite">
      <div className="toast-header">
        <span className="toast-title">
          通知
          {unreadCount > 0 ? `（未读 ${unreadCount}）` : ''}
        </span>
        <button
          type="button"
          className="toast-clear"
          onClick={() => dispatch(notificationsCleared())}
        >
          清空
        </button>
      </div>
      <div className="toast-list">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={
              'toast-item ' +
              (n.type ? `toast-${n.type}` : '') +
              (n.read ? ' toast-read' : '')
            }
            onClick={() => dispatch(notificationMarkedRead(n.id))}
          >
            <span className="toast-dot" />
            <span className="toast-message">{n.message}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

