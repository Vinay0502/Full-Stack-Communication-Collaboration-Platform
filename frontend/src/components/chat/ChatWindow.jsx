import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  RiPhoneLine, RiVideoLine, RiSearchLine,
  RiMoreLine, RiUserAddLine, RiStarLine,
} from 'react-icons/ri';
import { useAuth } from '../../contexts/AuthContext';
import { useChatStore } from '../../store/chatStore';
import { chatService } from '../../services/chatService';
import { getConversationName, getOtherParticipant } from '../../utils/helpers';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import MessageSearch from './MessageSearch';
import ChatSummary from '../ai/ChatSummary';
import TypingIndicator from './TypingIndicator';
import Avatar from '../common/Avatar';
import Loader from '../common/Loader';
import { useMessages } from '../../hooks/useMessages';
import { useInView } from 'react-intersection-observer';
import { callService } from '../../services/callService';
import toast from 'react-hot-toast';
import { useCallStore } from '../../store/callStore';

export default function ChatWindow() {
  const { conversationId } = useParams();
  const { user } = useAuth();
  const { conversations, typingUsers, clearUnread } = useChatStore();
  const bottomRef = useRef(null);
  const [conversation, setConversation] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [showSearch, setShowSearch] = useState(false);
  const { ref: topRef, inView: topInView } = useInView();

  const {
    messages, loading, hasMore, sending,
    sendMessage, editMessage, deleteMessage,
    startTyping, stopTyping, loadMore,
  } = useMessages(conversationId);

  const typingList = typingUsers[conversationId] || [];

  // Load conversation details
  useEffect(() => {
    if (!conversationId) return;
    const existing = conversations.find(c => c._id === conversationId);
    if (existing) {
      setConversation(existing);
    } else {
      chatService.getConversation(conversationId)
        .then(({ data }) => setConversation(data.data.conversation))
        .catch(() => {});
    }
    clearUnread(conversationId);
  }, [conversationId, conversations]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // Load more when scrolled to top
  useEffect(() => {
    if (topInView && hasMore && !loading) loadMore();
  }, [topInView]);

  const handleSend = async ({ content, type, media }) => {
    await sendMessage({ content, type, media, replyTo: replyTo?._id });
    setReplyTo(null);
  };

  const handleVoiceCall = async () => {
    const other = getOtherParticipant(conversation, user?._id);
    if (!other) return;
    try {
      const { data } = await callService.initiateVoiceCall(other._id || other, conversationId);
      // open call UI as caller
      const call = { callId: data.data.callId, type: 'voice', isCaller: true, caller: user._id, targetUser: other };
      useCallStore.getState().setActiveCall(call);
      toast.success('Calling...');
    } catch { toast.error('Failed to initiate call'); }
  };

  const handleVideoCall = async () => {
    const other = getOtherParticipant(conversation, user?._id);
    if (!other) return;
    try {
      const { data } = await callService.initiateVideoCall(other._id || other, conversationId);
      const call = { callId: data.data.callId, type: 'video', isCaller: true, caller: user._id, targetUser: other };
      useCallStore.getState().setActiveCall(call);
      toast.success('Video calling...');
    } catch { toast.error('Failed to initiate call'); }
  };

  if (!conversationId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-dark-900 gap-4">
        <div className="w-20 h-20 bg-brand-500/10 rounded-full flex items-center justify-center">
          <span className="text-4xl">💬</span>
        </div>
        <h2 className="text-xl font-semibold text-dark-200">Select a conversation</h2>
        <p className="text-dark-500 text-sm">Choose from your existing conversations or start a new one</p>
      </div>
    );
  }

  const name = conversation ? getConversationName(conversation, user?._id) : '...';
  const other = conversation ? getOtherParticipant(conversation, user?._id) : null;
  const subtitle = conversation?.type === 'channel'
    ? conversation.description || 'Channel'
    : other?.status === 'online' ? 'Online' : 'Offline';

  // Group messages by date
  const groupedMessages = messages.reduce((groups, msg) => {
    const date = new Date(msg.createdAt).toDateString();
    if (!groups[date]) groups[date] = [];
    groups[date].push(msg);
    return groups;
  }, {});

  return (
    <div className="flex-1 flex flex-col bg-dark-900 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 h-14 border-b border-dark-800 bg-dark-850 shrink-0">
        <div className="flex items-center gap-3">
          {conversation?.type === 'channel' ? (
            <div className="flex items-center gap-2">
              <span className="text-dark-400 font-medium text-lg">#</span>
              <div>
                <h2 className="font-semibold text-dark-100 text-sm leading-tight">
                  {name}
                  <span className="text-dark-500 ml-1">▾</span>
                </h2>
                <p className="text-xs text-dark-500">{subtitle}</p>
              </div>
            </div>
          ) : (
            <>
              {other && <Avatar user={other} size="sm" showStatus />}
              <div>
                <h2 className="font-semibold text-dark-100 text-sm leading-tight">{name}</h2>
                <p className="text-xs text-dark-500">{subtitle}</p>
              </div>
            </>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button className="btn-ghost p-2 text-dark-400" onClick={handleVoiceCall}>
            <RiPhoneLine size={18} />
          </button>
          <button className="btn-ghost p-2 text-dark-400" onClick={handleVideoCall}>
            <RiVideoLine size={18} />
          </button>
          <ChatSummary conversationId={conversationId} />
          <button className="btn-ghost p-2 text-dark-400" onClick={() => setShowSearch(true)}>
            <RiSearchLine size={18} />
          </button>
          <button className="btn-ghost p-2 text-dark-400">
            <RiMoreLine size={18} />
          </button>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4 space-y-1 relative">
        {showSearch && (
          <MessageSearch conversationId={conversationId} onClose={() => setShowSearch(false)} />
        )}
        {/* Top sentinel for infinite scroll */}
        <div ref={topRef} />
        {loading && <Loader text="Loading messages..." />}

        {Object.entries(groupedMessages).map(([date, msgs]) => (
          <div key={date}>
            {/* Date separator */}
            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-dark-700" />
              <span className="text-xs text-dark-500 bg-dark-900 px-2">
                {new Date(date).toDateString() === new Date().toDateString() ? 'Today' :
                 new Date(date).toDateString() === new Date(Date.now() - 86400000).toDateString() ? 'Yesterday' :
                 new Date(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </span>
              <div className="flex-1 h-px bg-dark-700" />
            </div>

            {/* Messages */}
            {msgs.map((msg, idx) => {
              const prevMsg = msgs[idx - 1];
              const isContinuation = prevMsg &&
                prevMsg.sender?._id === msg.sender?._id &&
                new Date(msg.createdAt) - new Date(prevMsg.createdAt) < 5 * 60 * 1000;

              return (
                <MessageBubble
                  key={msg._id}
                  message={msg}
                  isMine={msg.sender?._id === user?._id || msg.sender === user?._id}
                  isContinuation={isContinuation}
                  onReply={() => setReplyTo(msg)}
                  onEdit={(content) => editMessage(msg._id, content)}
                  onDelete={(forEveryone) => deleteMessage(msg._id, forEveryone)}
                  conversationId={conversationId}
                />
              );
            })}
          </div>
        ))}

        {/* Typing indicator */}
        {typingList.length > 0 && (
          <TypingIndicator userIds={typingList} participants={conversation?.participants} />
        )}

        <div ref={bottomRef} />
      </div>

      {/* Reply preview */}
      {replyTo && (
        <div className="mx-4 mb-0 px-4 py-2 bg-dark-800 rounded-t-lg border-l-2 border-brand-500 flex items-center justify-between">
          <div>
            <p className="text-xs text-brand-400 font-medium">
              Replying to {replyTo.sender?.displayName || replyTo.sender?.username}
            </p>
            <p className="text-xs text-dark-400 truncate">{replyTo.content}</p>
          </div>
          <button
            className="text-dark-400 hover:text-dark-100 text-lg ml-4"
            onClick={() => setReplyTo(null)}
          >×</button>
        </div>
      )}

      {/* Input */}
      <MessageInput
        conversationId={conversationId}
        onSend={handleSend}
        onTyping={startTyping}
        onStopTyping={stopTyping}
        sending={sending}
        replyTo={replyTo}
        placeholder={`Message ${conversation?.type === 'channel' ? '#' + name : name}`}
      />
    </div>
  );
}
