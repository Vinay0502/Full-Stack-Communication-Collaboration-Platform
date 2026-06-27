import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  RiMessage3Line, RiThreadsLine, RiAtLine, RiBookmarkLine,
  RiFolderLine, RiGroupLine, RiHistoryLine, RiAppsFill, RiSettings4Line,
  RiAddLine, RiBellLine, RiHashtag, RiSearch2Line,
} from 'react-icons/ri';
import { useAuth } from '../../contexts/AuthContext';
import { useChatStore } from '../../store/chatStore';
import { useCallStore } from '../../store/callStore';
import Avatar from '../common/Avatar';
import CreateChannelModal from '../channel/CreateChannel';
import CreateGroupModal from '../group/CreateGroupModal';
import { classNames } from '../../utils/helpers';

const navItems = [
  { icon: RiMessage3Line, label: 'Chats', path: '/channels/@me' },
  { icon: RiThreadsLine, label: 'Threads', path: '/threads' },
  { icon: RiAtLine, label: 'Mentions', path: '/mentions' },
  { icon: RiBookmarkLine, label: 'Saved', path: '/saved' },
  { icon: RiFolderLine, label: 'Files', path: '/files' },
  { icon: RiGroupLine, label: 'People', path: '/people' },
  { icon: RiHistoryLine, label: 'Call History', path: '/call-history' },
  { icon: RiAppsFill, label: 'Apps', path: '/apps' },
  { icon: RiSettings4Line, label: 'Settings', path: '/settings' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { conversations } = useChatStore();
  const { missedCount } = useCallStore();
  const [showChannelModal, setShowChannelModal] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const navigate = useNavigate();

  // Extract channels from conversations
  const channels = conversations.filter(c => c.type === 'channel');
  const dms = conversations.filter(c => c.type === 'direct').slice(0, 6);

  return (
    <div className="w-60 bg-dark-900 flex flex-col border-r border-dark-800 shrink-0">
      {/* Workspace header */}
      <div className="flex items-center justify-between px-4 h-14 border-b border-dark-800">
        <div className="flex items-center gap-2 cursor-pointer group">
          <div className="w-7 h-7 bg-brand-500 rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-bold">CF</span>
          </div>
          <span className="font-semibold text-dark-100 text-sm">ChatFlow</span>
          <span className="text-dark-500 text-xs">▾</span>
        </div>
        <button className="btn-ghost p-1.5 text-dark-400">
          <RiBellLine size={18} />
        </button>
      </div>

      {/* Search */}
      <div className="px-3 py-2">
        <button
          className="w-full flex items-center gap-2 px-3 py-2 bg-dark-800 hover:bg-dark-750 rounded-lg text-dark-400 hover:text-dark-200 text-sm transition-colors"
          onClick={() => {}}
        >
          <RiSearch2Line size={15} />
          <span>Search</span>
          <span className="ml-auto text-xs text-dark-600">⌘K</span>
        </button>
      </div>

      {/* Nav items */}
      <nav className="px-2 flex flex-col gap-0.5">
        {navItems.map(({ icon: Icon, label, path }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              classNames('nav-item', isActive && 'active')
            }
          >
            <Icon size={18} />
            <span>{label}</span>
            {path === '/call-history' && missedCount > 0 && (
              <span className="ml-auto inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-red-500 text-[10px] uppercase tracking-[0.12em] text-white">
                {missedCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Channels section */}
      <div className="mt-4 px-3">
        <div className="flex items-center justify-between mb-1 px-1">
          <span className="text-xs font-semibold text-dark-500 uppercase tracking-wider">Channels</span>
          <button
            className="btn-ghost p-0.5 text-dark-500 hover:text-dark-200"
            onClick={() => setShowChannelModal(true)}
          >
            <RiAddLine size={16} />
          </button>
        </div>
        <div className="flex flex-col gap-0.5">
          {channels.length === 0 && (
            <button
              className="channel-item text-dark-600"
              onClick={() => setShowChannelModal(true)}
            >
              <RiHashtag size={14} />
              <span>Create channel</span>
            </button>
          )}
          {channels.map(ch => (
            <NavLink
              key={ch._id}
              to={`/channels/${ch._id}`}
              className={({ isActive }) =>
                classNames('channel-item', isActive && 'active')
              }
            >
              <RiHashtag size={14} />
              <span className="truncate">{ch.name || 'general'}</span>
            </NavLink>
          ))}
          {/* Default channels */}
          {channels.length === 0 && (
            <>
              <NavLink to="/channels/@me" className={({ isActive }) => classNames('channel-item', isActive && 'active')}>
                <RiHashtag size={14} /><span>general</span>
              </NavLink>
              <div className="channel-item"><RiHashtag size={14} /><span className="text-dark-600">design-team</span></div>
              <div className="channel-item"><RiHashtag size={14} /><span className="text-dark-600">project-alpha</span></div>
              <div className="channel-item"><RiHashtag size={14} /><span className="text-dark-600">random</span></div>
            </>
          )}
        </div>
      </div>

      {/* DMs section */}
      <div className="mt-4 px-3 flex-1 overflow-y-auto scrollbar-thin">
        <div className="flex items-center justify-between mb-1 px-1">
          <span className="text-xs font-semibold text-dark-500 uppercase tracking-wider">Direct Messages</span>
          <button
            className="btn-ghost p-0.5 text-dark-500 hover:text-dark-200"
            onClick={() => setShowGroupModal(true)}
          >
            <RiAddLine size={16} />
          </button>
        </div>
        <div className="flex flex-col gap-0.5">
          {dms.map(dm => {
            const other = dm.participants?.find(p =>
              (p.user?._id || p.user) !== user?._id
            )?.user;
            return (
              <NavLink
                key={dm._id}
                to={`/channels/@me/${dm._id}`}
                className={({ isActive }) =>
                  classNames('flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-all duration-150 text-sm select-none',
                    isActive ? 'bg-dark-750 text-dark-100' : 'text-dark-400 hover:text-dark-100 hover:bg-dark-750'
                  )
                }
              >
                <Avatar user={other} size="xs" showStatus />
                <span className="truncate">{other?.displayName || other?.username || 'User'}</span>
              </NavLink>
            );
          })}
          {dms.length === 0 && (
            <div className="px-2 py-1.5 text-xs text-dark-600">No direct messages yet</div>
          )}
        </div>
      </div>

      {/* Current user footer */}
      <div className="px-3 py-3 border-t border-dark-800">
        <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-dark-800 cursor-pointer transition-colors"
          onClick={() => setShowStatusMenu(!showStatusMenu)}
        >
          <Avatar user={user} size="sm" showStatus />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-dark-100 truncate">
              {user?.displayName || user?.username}
            </p>
            <p className="text-xs text-dark-500 capitalize">{user?.status || 'Online'}</p>
          </div>
          <button
            className="btn-ghost p-1 text-dark-500"
            onClick={(e) => { e.stopPropagation(); navigate('/settings'); }}
          >
            <RiSettings4Line size={15} />
          </button>
        </div>
      </div>

      {/* Modals */}
      {showChannelModal && <CreateChannelModal onClose={() => setShowChannelModal(false)} />}
      {showGroupModal && <CreateGroupModal onClose={() => setShowGroupModal(false)} />}
    </div>
  );
}
