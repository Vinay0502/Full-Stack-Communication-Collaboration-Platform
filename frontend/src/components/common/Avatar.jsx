import { getInitials, getAvatarColor } from '../../utils/helpers';
import { API_URL } from '../../utils/constants';
import { classNames } from '../../utils/helpers';

const sizes = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-xl',
  '2xl': 'w-20 h-20 text-2xl',
};

const statusSizes = {
  xs: 'w-2 h-2 border',
  sm: 'w-2.5 h-2.5 border',
  md: 'w-3 h-3 border-2',
  lg: 'w-3.5 h-3.5 border-2',
  xl: 'w-4 h-4 border-2',
  '2xl': 'w-5 h-5 border-2',
};

const statusColors = {
  online: 'bg-green-500',
  offline: 'bg-dark-500',
  away: 'bg-yellow-500',
  busy: 'bg-red-500',
  invisible: 'bg-dark-500',
};

export default function Avatar({ user, size = 'md', showStatus = false, className }) {
  const name = user?.displayName || user?.username || '';
  const initials = getInitials(name);
  const color = getAvatarColor(name);
  const avatarUrl = user?.avatar ? `${API_URL}/uploads/${user.avatar}` : null;

  return (
    <div className={classNames('relative flex-shrink-0', className)}>
      <div
        className={classNames(
          'rounded-full flex items-center justify-center font-semibold overflow-hidden',
          sizes[size]
        )}
        style={{ backgroundColor: avatarUrl ? undefined : color }}
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={name}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        ) : (
          <span className="text-white">{initials}</span>
        )}
      </div>
      {showStatus && user?.status && (
        <div
          className={classNames(
            'absolute bottom-0 right-0 rounded-full border-dark-900',
            statusSizes[size],
            statusColors[user.status] || statusColors.offline
          )}
        />
      )}
    </div>
  );
}
