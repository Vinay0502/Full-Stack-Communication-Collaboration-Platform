import { useNavigate } from 'react-router-dom';
import { RiHashtag, RiAddLine, RiLockLine } from 'react-icons/ri';
import { useChatStore } from '../../store/chatStore';
import { useState } from 'react';
import CreateChannel from './CreateChannel';
import { classNames } from '../../utils/helpers';

export default function ChannelList({ activeId }) {
  const { conversations } = useChatStore();
  const navigate = useNavigate();
  const [showCreate, setShowCreate] = useState(false);

  const channels = conversations.filter(c => c.type === 'channel');

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold text-dark-500 uppercase tracking-wider">Channels</h3>
        <button className="btn-ghost p-0.5 text-dark-500" onClick={() => setShowCreate(true)}>
          <RiAddLine size={14} />
        </button>
      </div>

      <div className="space-y-0.5">
        {channels.map(ch => (
          <div
            key={ch._id}
            className={classNames(
              'channel-item',
              activeId === ch._id && 'active'
            )}
            onClick={() => navigate(`/channels/${ch._id}`)}
          >
            {ch.isPrivate ? <RiLockLine size={14} /> : <RiHashtag size={14} />}
            <span className="truncate">{ch.name}</span>
          </div>
        ))}

        {channels.length === 0 && (
          <button
            className="channel-item w-full text-dark-600 hover:text-dark-400"
            onClick={() => setShowCreate(true)}
          >
            <RiAddLine size={14} />
            <span>Browse or create channel</span>
          </button>
        )}
      </div>

      {showCreate && <CreateChannel onClose={() => setShowCreate(false)} />}
    </div>
  );
}
