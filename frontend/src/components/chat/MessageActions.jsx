import { useRef, useEffect } from 'react';
import {
  RiReplyLine, RiEditLine, RiDeleteBinLine,
  RiShareForwardLine, RiFileCopyLine, RiBookmarkLine,
  RiEmotionLine, RiTranslate2,
} from 'react-icons/ri';
import { classNames } from '../../utils/helpers';

export default function MessageActions({ message, isMine, position, onClose, onReply, onEdit, onDelete, onForward }) {
  const menuRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    onClose();
  };

  const items = [
    { icon: RiEmotionLine, label: 'Add Reaction', action: () => {} },
    { icon: RiReplyLine, label: 'Reply', action: () => { onReply(message); onClose(); } },
    { icon: RiShareForwardLine, label: 'Forward', action: () => { onForward(message); onClose(); } },
    { icon: RiFileCopyLine, label: 'Copy Text', action: handleCopy },
    { icon: RiBookmarkLine, label: 'Save Message', action: onClose },
    { icon: RiTranslate2, label: 'Translate', action: onClose },
    ...(isMine ? [
      { icon: RiEditLine, label: 'Edit Message', action: () => { onEdit(message); onClose(); } },
      { icon: RiDeleteBinLine, label: 'Delete Message', action: () => { onDelete(message, true); onClose(); }, danger: true },
    ] : []),
  ];

  return (
    <div
      ref={menuRef}
      className="fixed z-50 w-52 bg-dark-800 border border-dark-700 rounded-xl shadow-2xl py-1 overflow-hidden"
      style={{ top: position.y, left: position.x }}
    >
      {items.map(({ icon: Icon, label, action, danger }) => (
        <button
          key={label}
          onClick={action}
          className={classNames(
            'flex items-center gap-3 px-4 py-2.5 w-full text-sm transition-colors',
            danger
              ? 'text-red-400 hover:bg-red-500/10 hover:text-red-300'
              : 'text-dark-200 hover:bg-dark-750 hover:text-dark-100'
          )}
        >
          <Icon size={16} className="shrink-0" />
          {label}
        </button>
      ))}
    </div>
  );
}
