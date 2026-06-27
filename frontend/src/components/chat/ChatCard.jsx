import { useAuth } from '../../contexts/AuthContext';
import Avatar from '../common/Avatar';
import { getConversationName, getOtherParticipant, formatConversationDate, truncate } from '../../utils/helpers';
import { classNames } from '../../utils/helpers';
import { RiGroupLine } from 'react-icons/ri';

export default function ChatCard({ conversation, isActive, onClick, unreadCount }) {
  const { user } = useAuth();
  const other = getOtherParticipant(conversation, user?._id);
  const name = getConversationName(conversation, user?._id);
  const lastMsg = conversation.lastMessage;
  const time = formatConversationDate(conversation.lastActivity || conversation.updatedAt);

  const isGroup = conversation.type !== 'direct';

  const preview = lastMsg
    ? lastMsg.type !== 'text'
      ? `📎 ${lastMsg.type}`
      : truncate(lastMsg.content, 45)
    : 'No messages yet';

  const senderName = lastMsg?.sender?.displayName || lastMsg?.sender?.username;
  const previewText = isGroup && senderName && lastMsg
    ? `${senderName}: ${preview}`
    : preview;

  return (
    <div
      onClick={onClick}
      className={classNames(
        'chat-item border-b border-dark-800/50 cursor-pointer',
        isActive && 'active bg-dark-750 border-l-2 border-l-brand-500'
      )}
    >
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        {isGroup ? (
          <div className="w-10 h-10 rounded-full bg-brand-500/20 flex items-center justify-center">
            <RiGroupLine size={20} className="text-brand-400" />
          </div>
        ) : (
          <Avatar user={other} size="md" showStatus />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2 mb-0.5">
          <span className={classNames(
            'text-sm font-medium truncate',
            unreadCount > 0 ? 'text-white' : 'text-dark-200'
          )}>
            {name}
          </span>
          <span className="text-xs text-dark-500 shrink-0">{time}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className={classNames(
            'text-xs truncate',
            unreadCount > 0 ? 'text-dark-300 font-medium' : 'text-dark-500'
          )}>
            {previewText}
          </p>
          {unreadCount > 0 && (
            <span className="badge shrink-0">{unreadCount > 99 ? '99+' : unreadCount}</span>
          )}
        </div>
      </div>
    </div>
  );
}
