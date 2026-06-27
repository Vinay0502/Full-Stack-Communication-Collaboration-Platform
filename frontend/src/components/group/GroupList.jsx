import { useNavigate } from 'react-router-dom';
import { RiAddLine, RiGroupLine } from 'react-icons/ri';
import { useChatStore } from '../../store/chatStore';
import { useState } from 'react';
import CreateGroupModal from './CreateGroupModal';
import { formatConversationDate, truncate } from '../../utils/helpers';
import { classNames } from '../../utils/helpers';

export default function GroupList({ activeId }) {
  const { conversations } = useChatStore();
  const navigate = useNavigate();
  const [showCreate, setShowCreate] = useState(false);

  const groups = conversations.filter(c => c.type === 'group');

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold text-dark-500 uppercase tracking-wider">Groups</h3>
        <button className="btn-ghost p-0.5 text-dark-500" onClick={() => setShowCreate(true)}>
          <RiAddLine size={14} />
        </button>
      </div>

      {groups.length === 0 ? (
        <button
          className="w-full flex flex-col items-center gap-2 p-4 border border-dashed border-dark-700 rounded-xl text-dark-600 hover:border-dark-600 hover:text-dark-500 transition-colors text-xs"
          onClick={() => setShowCreate(true)}
        >
          <RiGroupLine size={20} />
          Create your first group
        </button>
      ) : (
        <div className="space-y-1">
          {groups.map(g => (
            <div
              key={g._id}
              className={classNames(
                'flex items-center gap-3 p-2 rounded-xl cursor-pointer transition-colors',
                activeId === g._id ? 'bg-dark-750' : 'hover:bg-dark-800'
              )}
              onClick={() => navigate(`/channels/@me/${g._id}`)}
            >
              <div className="w-9 h-9 bg-brand-500/20 rounded-xl flex items-center justify-center shrink-0">
                <RiGroupLine size={16} className="text-brand-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-dark-200 font-medium truncate">{g.name}</p>
                <p className="text-xs text-dark-500">{g.participants?.length || 0} members</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && <CreateGroupModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
