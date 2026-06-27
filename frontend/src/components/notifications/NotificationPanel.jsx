import { useEffect } from 'react';
import { RiBellLine, RiCheckDoubleLine, RiCloseLine } from 'react-icons/ri';
import { useNotification } from '../../hooks/useNotification';
import Avatar from '../common/Avatar';
import { formatLastSeen } from '../../utils/helpers';

export default function NotificationPanel({ onClose }) {
  const { notifications, unreadCount, fetchNotifications, markRead, markAllRead } = useNotification();

  useEffect(() => { fetchNotifications(); }, []);

  return (
    <div className="absolute top-12 right-0 w-80 bg-dark-850 border border-dark-700 rounded-xl shadow-2xl z-50">
      <div className="flex items-center justify-between px-4 py-3 border-b border-dark-700">
        <div className="flex items-center gap-2">
          <RiBellLine size={18} className="text-brand-400" />
          <h3 className="font-semibold text-dark-100 text-sm">Notifications</h3>
          {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
        </div>
        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <button
              className="btn-ghost p-1.5 text-dark-400 text-xs"
              onClick={markAllRead}
            >
              <RiCheckDoubleLine size={16} />
            </button>
          )}
          <button className="btn-ghost p-1.5 text-dark-400" onClick={onClose}>
            <RiCloseLine size={16} />
          </button>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto scrollbar-thin">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 gap-2">
            <RiBellLine size={28} className="text-dark-600" />
            <p className="text-dark-500 text-sm">All caught up!</p>
          </div>
        ) : (
          notifications.map(n => (
            <div
              key={n._id}
              className={`flex items-start gap-3 px-4 py-3 hover:bg-dark-800 cursor-pointer border-b border-dark-800/50 transition-colors ${!n.isRead ? 'bg-brand-500/5' : ''}`}
              onClick={() => markRead(n._id)}
            >
              {n.sender && <Avatar user={n.sender} size="sm" />}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-dark-200 leading-snug">{n.body}</p>
                <p className="text-xs text-dark-600 mt-0.5">{formatLastSeen(n.createdAt)}</p>
              </div>
              {!n.isRead && <div className="w-2 h-2 bg-brand-500 rounded-full mt-1 shrink-0" />}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
