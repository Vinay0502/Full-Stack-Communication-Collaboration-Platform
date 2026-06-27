import Avatar from '../common/Avatar';
import Button from '../common/Button';
import { RiUserAddLine, RiLogoutBoxLine, RiShieldLine } from 'react-icons/ri';
import { chatService } from '../../services/chatService';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function GroupMembers({ conversation, onAddMember }) {
  const { user } = useAuth();
  const myParticipant = conversation?.participants?.find(
    p => (p.user?._id || p.user) === user?._id
  );
  const isAdmin = myParticipant?.role === 'admin';

  const handleRemove = async (userId) => {
    try {
      await chatService.removeMember(conversation._id, userId);
      toast.success('Member removed');
    } catch {
      toast.error('Failed to remove member');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-dark-300">
          Members ({conversation?.participants?.length || 0})
        </h3>
        {isAdmin && (
          <Button variant="ghost" size="xs" icon={<RiUserAddLine size={14} />} onClick={onAddMember}>
            Add
          </Button>
        )}
      </div>
      <div className="space-y-1">
        {conversation?.participants?.map(p => {
          const member = p.user;
          const memberId = member?._id || member;
          return (
            <div key={memberId} className="flex items-center gap-3 p-2 rounded-lg hover:bg-dark-800 group">
              <Avatar user={typeof member === 'object' ? member : null} size="sm" showStatus />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-dark-200 truncate">
                  {typeof member === 'object' ? (member.displayName || member.username) : 'Member'}
                </p>
              </div>
              {p.role === 'admin' && (
                <span className="text-[10px] text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <RiShieldLine size={10} /> Admin
                </span>
              )}
              {isAdmin && memberId !== user?._id && (
                <button
                  className="text-dark-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                  onClick={() => handleRemove(memberId)}
                >
                  <RiLogoutBoxLine size={14} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
