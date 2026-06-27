import { useEffect, useState } from 'react';
import { callService } from '../../services/callService';
import Avatar from '../../components/common/Avatar';

const statusLabels = {
  ringing: 'Ringing',
  active: 'In progress',
  ended: 'Ended',
  rejected: 'Missed',
};

const typeLabels = {
  voice: 'Voice',
  video: 'Video',
};

const formatTime = (value) => new Date(value).toLocaleString();

export default function CallHistory() {
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true);
      try {
        const { data } = await callService.getHistory();
        setCalls(data.data.calls || []);
      } catch (err) {
        setError('Unable to load call history.');
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  return (
    <div className="flex-1 flex flex-col bg-dark-900 overflow-hidden">
      <div className="px-6 py-5 border-b border-dark-800 bg-dark-950">
        <h1 className="text-2xl font-semibold text-white">Call History</h1>
        <p className="text-sm text-dark-400 mt-1">Review your voice and video calls, including missed and completed sessions.</p>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin">
        {loading && <div className="text-sm text-dark-400">Loading call history...</div>}
        {error && <div className="text-sm text-red-400">{error}</div>}
        {!loading && !error && calls.length === 0 && (
          <div className="text-sm text-dark-400">No call history available yet.</div>
        )}

        {!loading && !error && calls.map((call) => {
          const otherUser = call.callerUser ?? call.calleeUser;
          const title = `${typeLabels[call.type] || 'Call'} ${statusLabels[call.status] || 'Status'}`;
          const duration = call.duration !== null ? `${call.duration}s` : (call.endedAt ? 'Completed' : '—');
          return (
            <div key={call.callId} className="bg-dark-950 border border-dark-800 rounded-3xl p-5 flex items-center gap-4">
              <Avatar user={otherUser} size="lg" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-3 mb-1">
                  <div>
                    <p className="text-sm font-semibold text-white truncate">{otherUser?.displayName || otherUser?.username || 'Unknown User'}</p>
                    <p className="text-xs text-dark-500">{title}</p>
                  </div>
                  <span className="text-xs uppercase tracking-wider text-dark-500">{duration}</span>
                </div>
                <div className="grid grid-cols-3 gap-3 text-xs text-dark-400">
                  <div>
                    <p className="text-dark-500">Status</p>
                    <p>{statusLabels[call.status] || call.status}</p>
                  </div>
                  <div>
                    <p className="text-dark-500">Date</p>
                    <p>{formatTime(call.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-dark-500">Conversation</p>
                    <p>{call.conversationId || 'Direct'}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
