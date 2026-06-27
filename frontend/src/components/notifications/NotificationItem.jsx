import Avatar from '../common/Avatar';
import { formatLastSeen } from '../../utils/helpers';
import { classNames } from '../../utils/helpers';

const TYPE_ICONS = {
  message: '💬',
  mention: '@',
  reaction: '❤️',
  group_invite: '👥',
  call_missed: '📞',
  system: '⚙️',
};

export default function NotificationItem({ notification, onMarkRead }) {
  return (
    <div
      className={classNames(
        'flex items-start gap-3 px-4 py-3 hover:bg-dark-800 cursor-pointer transition-colors',
        !notification.isRead && 'bg-brand-500/5'
      )}
      onClick={() => !notification.isRead && onMarkRead(notification._id)}
    >
      <div className="relative shrink-0">
        {notification.sender ? (
          <Avatar user={notification.sender} size="sm" />
        ) : (
          <div className="w-8 h-8 bg-dark-700 rounded-full flex items-center justify-center text-sm">
            {TYPE_ICONS[notification.type] || '🔔'}
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-dark-200 leading-snug">{notification.body}</p>
        <p className="text-xs text-dark-600 mt-0.5">{formatLastSeen(notification.createdAt)}</p>
      </div>
      {!notification.isRead && (
        <div className="w-2 h-2 bg-brand-500 rounded-full mt-1.5 shrink-0" />
      )}
    </div>
  );
}
