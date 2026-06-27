import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  RiEditLine, RiMessageLine, RiPhoneLine, RiVideoLine,
  RiCalendarLine, RiMapPinLine, RiArrowLeftLine,
} from 'react-icons/ri';
import { chatService } from '../../services/chatService';
import { useAuth } from '../../contexts/AuthContext';
import Avatar from '../../components/common/Avatar';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import { formatLastSeen } from '../../utils/helpers';
import { STATUS_LABELS } from '../../utils/constants';

export default function Profile() {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const isOwnProfile = userId === currentUser?._id || userId === 'me';

  useEffect(() => {
    const id = isOwnProfile ? currentUser?._id : userId;
    if (!id) return;
    chatService.getProfile(id)
      .then(({ data }) => setUser(data.data.user))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [userId]);

  const handleMessage = async () => {
    if (!user) return;
    try {
      const { data } = await chatService.createConversation({
        type: 'direct',
        participantIds: [user._id],
      });
      navigate(`/channels/@me/${data.data.conversation._id}`);
    } catch (_) {}
  };

  if (loading) return (
    <div className="flex-1 flex items-center justify-center">
      <Loader text="Loading profile..." />
    </div>
  );

  if (!user) return null;

  return (
    <div className="flex-1 flex flex-col bg-dark-900 overflow-y-auto">
      {/* Banner */}
      <div className="relative h-40 bg-gradient-to-br from-brand-600 to-brand-900 shrink-0">
        <button
          className="absolute top-4 left-4 btn-ghost bg-black/20 text-white p-2 rounded-lg"
          onClick={() => navigate(-1)}
        >
          <RiArrowLeftLine size={18} />
        </button>
      </div>

      <div className="px-6 pb-8">
        {/* Avatar row */}
        <div className="flex items-end justify-between -mt-12 mb-4">
          <div className="relative">
            <Avatar user={user} size="2xl" showStatus />
          </div>
          {isOwnProfile ? (
            <Button variant="secondary" icon={<RiEditLine size={15} />} onClick={() => navigate('/settings/profile')}>
              Edit Profile
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => chatService.initiateVoiceCall?.(user._id, null)}>
                <RiPhoneLine size={15} />
              </Button>
              <Button variant="secondary" size="sm" onClick={() => chatService.initiateVideoCall?.(user._id, null)}>
                <RiVideoLine size={15} />
              </Button>
              <Button icon={<RiMessageLine size={15} />} onClick={handleMessage}>
                Message
              </Button>
            </div>
          )}
        </div>

        {/* User info */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">{user.displayName || user.username}</h1>
          <p className="text-dark-400 text-sm">@{user.username}</p>
          {user.bio && <p className="text-dark-300 text-sm mt-2 max-w-lg">{user.bio}</p>}
        </div>

        {/* Meta info */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-dark-850 rounded-xl p-4 border border-dark-700">
            <p className="text-xs text-dark-500 mb-1">Status</p>
            <p className="text-sm text-dark-200 font-medium capitalize">
              {STATUS_LABELS[user.status] || user.status || 'Unknown'}
            </p>
          </div>
          <div className="bg-dark-850 rounded-xl p-4 border border-dark-700">
            <p className="text-xs text-dark-500 mb-1">Last Seen</p>
            <p className="text-sm text-dark-200 font-medium">
              {user.status === 'online' ? 'Right now' : formatLastSeen(user.lastSeen)}
            </p>
          </div>
          <div className="bg-dark-850 rounded-xl p-4 border border-dark-700">
            <p className="text-xs text-dark-500 mb-1">Joined</p>
            <p className="text-sm text-dark-200 font-medium">
              {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div className="bg-dark-850 rounded-xl p-4 border border-dark-700">
            <p className="text-xs text-dark-500 mb-1">Email</p>
            <p className="text-sm text-dark-200 font-medium truncate">{user.email}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
