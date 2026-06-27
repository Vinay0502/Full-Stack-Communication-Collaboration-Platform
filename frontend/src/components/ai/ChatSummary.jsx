import { useState } from 'react';
import { RiMagicLine, RiCloseLine } from 'react-icons/ri';
import api from '../../services/api';

export default function ChatSummary({ conversationId }) {
  const [summary, setSummary] = useState('');
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);
  const [shown, setShown] = useState(false);

  const fetchSummary = async () => {
    setLoading(true);
    setShown(true);
    try {
      const [{ data: summaryData }, { data: insightsData }] = await Promise.all([
        api.post('/ai/summarizer', { conversationId }),
        api.post('/ai/insights', { conversationId }),
      ]);

      setSummary(summaryData.data.summary);
      setInsights(insightsData.data);
    } catch {
      setSummary('Could not generate summary and insights at this time.');
      setInsights(null);
    } finally {
      setLoading(false);
    }
  };

  if (!shown) {
    return (
      <button
        className="flex items-center gap-1.5 btn-ghost text-xs text-dark-400"
        onClick={fetchSummary}
      >
        <RiMagicLine size={14} />
        Insights
      </button>
    );
  }

  return (
    <div className="bg-brand-500/10 border border-brand-500/20 rounded-xl px-4 py-3 mb-2 max-w-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-brand-400 text-xs font-medium">
          <RiMagicLine size={13} />
          AI Insights
        </div>
        <button className="btn-ghost p-0.5 text-dark-500" onClick={() => setShown(false)}>
          <RiCloseLine size={14} />
        </button>
      </div>
      {loading ? (
        <div className="flex items-center gap-2 text-xs text-dark-400">
          <div className="w-3 h-3 border border-brand-500 border-t-transparent rounded-full animate-spin" />
          Gathering conversation insights...
        </div>
      ) : (
        <>
          <p className="text-xs text-dark-300 leading-relaxed mb-3">{summary}</p>
          {insights ? (
            <div className="space-y-2 text-xs text-dark-300">
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded-xl bg-dark-850 border border-dark-700">
                  <p className="text-[10px] uppercase text-dark-500">Messages</p>
                  <p className="mt-1 font-semibold text-dark-100">{insights.totalMessages}</p>
                </div>
                <div className="p-2 rounded-xl bg-dark-850 border border-dark-700">
                  <p className="text-[10px] uppercase text-dark-500">Participants</p>
                  <p className="mt-1 font-semibold text-dark-100">{insights.participantCount}</p>
                </div>
              </div>

              <div className="p-2 rounded-xl bg-dark-850 border border-dark-700">
                <p className="text-[10px] uppercase text-dark-500">Sentiment</p>
                <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                  {Object.entries(insights.sentiment).map(([label, value]) => (
                    <div key={label} className="rounded-lg bg-dark-800 p-2">
                      <p className="text-[10px] text-dark-500">{label}</p>
                      <p className="font-semibold text-dark-100">{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {insights.topTopics?.length > 0 && (
                <div className="p-2 rounded-xl bg-dark-850 border border-dark-700">
                  <p className="text-[10px] uppercase text-dark-500">Top topics</p>
                  <div className="mt-2 space-y-1">
                    {insights.topTopics.map((topic, index) => (
                      <div key={topic.term} className="flex items-center justify-between text-[11px] text-dark-300">
                        <span>{index + 1}. {topic.term}</span>
                        <span className="text-dark-500">{topic.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {insights.activeParticipants?.length > 0 && (
                <div className="p-2 rounded-xl bg-dark-850 border border-dark-700">
                  <p className="text-[10px] uppercase text-dark-500">Active participants</p>
                  <div className="mt-2 space-y-1">
                    {insights.activeParticipants.map((participant) => (
                      <div key={participant.sender} className="flex items-center justify-between text-[11px] text-dark-300">
                        <span>{participant.sender}</span>
                        <span className="text-dark-500">{participant.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-dark-400">No conversation insights available.</p>
          )}
        </>
      )}
    </div>
  );
}
