import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { RiFilter3Line, RiAddLine, RiSearch2Line } from 'react-icons/ri';
import { useAuth } from '../../contexts/AuthContext';
import { useChatStore } from '../../store/chatStore';
import { chatService } from '../../services/chatService';
import ChatCard from './ChatCard';
import Loader from '../common/Loader';
import NewConversationModal from './NewConversationModal';
import { classNames } from '../../utils/helpers';

const TABS = ['All', 'Unread', 'Mentions'];

export default function ChatList() {
  const { user } = useAuth();
  const { conversations, setConversations, unreadCounts } = useChatStore();
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('All');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const { data } = await chatService.getConversations();
        setConversations(data.data.conversations);
      } catch (err) {
        console.error('Failed to load conversations:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
  }, []);

  const filtered = conversations.filter(conv => {
    if (activeTab === 'Unread' && !unreadCounts[conv._id]) return false;
    if (search) {
      const other = conv.participants?.find(p => (p.user?._id || p.user) !== user?._id)?.user;
      const name = conv.name || other?.displayName || other?.username || '';
      return name.toLowerCase().includes(search.toLowerCase());
    }
    return true;
  });

  return (
    <div className="w-80 bg-dark-850 flex flex-col border-r border-dark-800 shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between px-5 h-14 border-b border-dark-800">
        <h2 className="font-semibold text-dark-100">Chats</h2>
        <div className="flex items-center gap-1">
          <button className="btn-ghost p-1.5 text-dark-400">
            <RiFilter3Line size={18} />
          </button>
          <button
            className="btn-ghost p-1.5 text-dark-400"
            onClick={() => setShowNewModal(true)}
          >
            <RiAddLine size={18} />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="px-4 py-3">
        <div className="relative">
          <RiSearch2Line className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500" size={15} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search conversations..."
            className="w-full bg-dark-800 border border-dark-700 text-dark-200 placeholder-dark-500
                       rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-brand-500 transition-colors"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex px-4 gap-1 mb-1">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={classNames(
              'px-3 py-1.5 text-xs font-medium rounded-full transition-colors',
              activeTab === tab
                ? 'bg-brand-500/20 text-brand-300'
                : 'text-dark-400 hover:text-dark-200'
            )}
          >
            {tab}
            {tab === 'Unread' && Object.values(unreadCounts).some(v => v > 0) && (
              <span className="ml-1.5 badge text-[9px] min-w-[14px] h-[14px]">
                {Object.values(unreadCounts).filter(v => v > 0).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {loading ? (
          <Loader text="Loading chats..." />
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-6">
            <div className="w-12 h-12 rounded-full bg-dark-800 flex items-center justify-center">
              <RiAddLine size={24} className="text-dark-500" />
            </div>
            <p className="text-dark-400 text-sm">
              {search ? 'No conversations found' : 'No conversations yet'}
            </p>
            {!search && (
              <button
                className="btn-primary text-xs py-1.5 px-3"
                onClick={() => setShowNewModal(true)}
              >
                Start a chat
              </button>
            )}
          </div>
        ) : (
          filtered.map(conv => (
            <ChatCard
              key={conv._id}
              conversation={conv}
              isActive={conv._id === conversationId}
              onClick={() => navigate(`/channels/@me/${conv._id}`)}
              unreadCount={unreadCounts[conv._id] || 0}
            />
          ))
        )}
      </div>

      {showNewModal && <NewConversationModal onClose={() => setShowNewModal(false)} />}
    </div>
  );
}
