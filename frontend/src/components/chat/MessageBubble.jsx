import { useState, useRef } from 'react';
import {
  RiReplyLine, RiEditLine, RiDeleteBinLine, RiMore2Line,
  RiShareForwardLine, RiCheckDoubleLine, RiCheckLine, RiEmotionLine,
  RiTranslate2, RiEmotionHappyLine,
} from 'react-icons/ri';
import Avatar from '../common/Avatar';
import { formatMessageTime, classNames } from '../../utils/helpers';
import { API_URL } from '../../utils/constants';
import Translation from '../ai/Translation';
import { chatService } from '../../services/chatService';
import toast from 'react-hot-toast';

const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🎉'];

export default function MessageBubble({
  message, isMine, isContinuation, onReply, onEdit, onDelete, conversationId
}) {
  const [showActions, setShowActions] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [sentiment, setSentiment] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const editRef = useRef(null);

  if (message.isDeleted) {
    return (
      <div className={classNames('flex items-center gap-3 py-0.5 px-2 group', isMine && 'flex-row-reverse')}>
        {!isContinuation && !isMine && <div className="w-8 shrink-0" />}
        <p className="text-xs text-dark-600 italic py-1">Message deleted</p>
      </div>
    );
  }

  const handleEditSave = () => {
    if (editContent.trim() && editContent !== message.content) {
      onEdit(editContent.trim());
    }
    setEditMode(false);
  };

  const renderContent = () => {
    if (message.type === 'image' && message.media) {
      return (
        <div className="mt-1">
          <img
            src={`${API_URL}${message.media.url}`}
            alt={message.media.name || 'Image'}
            className="max-w-xs rounded-xl cursor-pointer hover:opacity-95 transition-opacity"
            style={{ maxHeight: '300px', objectFit: 'cover' }}
          />
          {message.content && <p className="text-sm mt-1.5">{message.content}</p>}
        </div>
      );
    }

    if (message.type === 'file' && message.media) {
      return (
        <a
          href={`${API_URL}${message.media.url}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 p-3 bg-dark-800/50 rounded-xl hover:bg-dark-800 transition-colors mt-1"
        >
          <div className="w-10 h-10 bg-brand-500/20 rounded-lg flex items-center justify-center text-xl">📎</div>
          <div>
            <p className="text-sm font-medium text-dark-100">{message.media.name}</p>
            <p className="text-xs text-dark-500">{(message.media.size / 1024).toFixed(1)} KB</p>
          </div>
        </a>
      );
    }

    if (message.type === 'audio' && message.media) {
      return (
        <audio controls className="mt-1 max-w-xs" src={`${API_URL}${message.media.url}`}>
          Your browser does not support audio.
        </audio>
      );
    }

    return null;
  };

  return (
    <div
      className={classNames(
        'flex gap-3 py-0.5 px-2 group hover:bg-dark-800/30 rounded-lg',
        isMine ? 'flex-row-reverse' : 'flex-row',
        isContinuation ? 'mt-0.5' : 'mt-3'
      )}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => { setShowActions(false); setShowReactions(false); }}
    >
      {/* Avatar */}
      <div className="w-8 shrink-0 mt-0.5">
        {!isContinuation && !isMine && (
          <Avatar user={message.sender} size="sm" />
        )}
      </div>

      {/* Message body */}
      <div className={classNames('flex flex-col max-w-[70%]', isMine && 'items-end')}>
        {/* Sender name + time */}
        {!isContinuation && !isMine && (
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-xs font-semibold text-dark-200">
              {message.sender?.displayName || message.sender?.username}
            </span>
            <span className="text-[10px] text-dark-600">{formatMessageTime(message.createdAt)}</span>
          </div>
        )}

        {/* Reply preview */}
        {message.replyTo && (
          <div className={classNames(
            'text-xs text-dark-400 border-l-2 border-dark-600 pl-2 mb-1',
            'bg-dark-800/50 rounded px-2 py-1'
          )}>
            <span className="text-brand-400 font-medium">
              {message.replyTo.sender?.displayName || 'Reply'}
            </span>
            <p className="truncate text-dark-500">{message.replyTo.content}</p>
          </div>
        )}

        {/* Bubble */}
        <div className="relative">
          {editMode ? (
            <div className="flex flex-col gap-2">
              <textarea
                ref={editRef}
                value={editContent}
                onChange={e => setEditContent(e.target.value)}
                className="chat-input min-h-[60px] rounded-xl text-sm resize-none"
                autoFocus
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleEditSave(); }
                  if (e.key === 'Escape') { setEditMode(false); setEditContent(message.content); }
                }}
              />
              <div className="flex gap-2 text-xs">
                <button onClick={handleEditSave} className="text-brand-400 hover:text-brand-300">Save</button>
                <button onClick={() => { setEditMode(false); setEditContent(message.content); }} className="text-dark-500 hover:text-dark-300">Cancel</button>
              </div>
            </div>
          ) : (
            <div className={classNames('message-bubble', isMine ? 'sent' : 'received')}>
              {message.content && (
                <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
              )}
              {renderContent()}
              {/* Timestamp for own messages */}
              {isMine && (
                <div className="flex items-center justify-end gap-1 mt-1 -mb-1">
                  <span className="text-[10px] opacity-70">{formatMessageTime(message.createdAt)}</span>
                  {message.seenBy?.length > 0 ? (
                    <RiCheckDoubleLine size={12} className="opacity-70" />
                  ) : (
                    <RiCheckLine size={12} className="opacity-70" />
                  )}
                </div>
              )}
            </div>
          )}

          {/* Edited label */}
          {message.isEdited && !editMode && (
            <span className="text-[10px] text-dark-600 ml-1">(edited)</span>
          )}
        </div>

        {/* Reactions display */}
        {message.reactions?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {message.reactions.map((r, i) => (
              <button
                key={i}
                className="flex items-center gap-1 px-2 py-0.5 bg-dark-750 hover:bg-dark-700 rounded-full text-xs transition-colors"
              >
                <span>{r.emoji}</span>
                <span className="text-dark-400">{r.users?.length || 0}</span>
              </button>
            ))}
          </div>
        )}
        {sentiment && (
          <div className="mt-2 text-[11px] text-dark-400">
            Sentiment: <span className="font-semibold text-brand-300">{sentiment}</span>
            {isAnalyzing && <span className="ml-2 text-dark-500">Analyzing...</span>}
          </div>
        )}
        {showTranslation && (
          <div className="mt-3">
            <Translation text={message.content} onClose={() => setShowTranslation(false)} />
          </div>
        )}
      </div>

      {/* Floating action bar */}
      {showActions && !editMode && (
        <div className={classNames(
          'flex items-center gap-0.5 self-start mt-1 bg-dark-800 border border-dark-700 rounded-lg p-0.5 shadow-xl z-10',
          isMine ? 'mr-2' : 'ml-2'
        )}>
          {/* Quick reactions */}
          <div className="relative">
            <button
              className="btn-ghost p-1.5 text-dark-400"
              onClick={() => setShowReactions(!showReactions)}
            >
              <RiEmotionLine size={15} />
            </button>
            {showReactions && (
              <div className="absolute bottom-full mb-1 bg-dark-800 border border-dark-700 rounded-lg p-1.5 flex gap-1 shadow-xl z-20">
                {QUICK_REACTIONS.map(emoji => (
                  <button
                    key={emoji}
                    className="text-base hover:scale-125 transition-transform p-0.5"
                    onClick={async () => {
                      try {
                        await chatService.reactToMessage(message._id, emoji);
                      } catch {
                        toast.error('Could not add reaction');
                      }
                      setShowReactions(false);
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button className="btn-ghost p-1.5 text-dark-400" onClick={() => onReply(message)}>
            <RiReplyLine size={15} />
          </button>
          <button className="btn-ghost p-1.5 text-dark-400" onClick={() => setShowTranslation(true)}>
            <RiTranslate2 size={15} />
          </button>
          <button
            className="btn-ghost p-1.5 text-dark-400"
            onClick={async () => {
              if (isAnalyzing || !message.content) return;
              setIsAnalyzing(true);
              try {
                const { data } = await api.post('/ai/sentiment', { text: message.content });
                setSentiment(data.data.sentiment);
              } catch {
                setSentiment('Unavailable');
              } finally {
                setIsAnalyzing(false);
              }
            }}
          >
            <RiEmotionHappyLine size={15} />
          </button>
          {isMine && (
            <button className="btn-ghost p-1.5 text-dark-400" onClick={() => setEditMode(true)}>
              <RiEditLine size={15} />
            </button>
          )}
          <button className="btn-ghost p-1.5 text-dark-400">
            <RiShareForwardLine size={15} />
          </button>
          {isMine && (
            <button
              className="btn-ghost p-1.5 text-red-400"
              onClick={() => onDelete(true)}
            >
              <RiDeleteBinLine size={15} />
            </button>
          )}
          <button className="btn-ghost p-1.5 text-dark-400">
            <RiMore2Line size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
