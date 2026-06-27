import { useState } from 'react';
import { RiRobot2Line, RiCloseLine, RiRefreshLine } from 'react-icons/ri';
import api from '../../services/api';

export default function SmartReply({ messageContent, onSelect }) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [shown, setShown] = useState(false);

  const fetchSuggestions = async () => {
    setLoading(true);
    setShown(true);
    try {
      const { data } = await api.post('/ai/smart-reply', { messageContent });
      setSuggestions(data.data.suggestions);
    } catch (_) {
      setSuggestions(['Got it!', 'Sounds good!', 'Let me check.']);
    } finally {
      setLoading(false);
    }
  };

  if (!shown) {
    return (
      <button
        className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 rounded-full text-xs transition-colors"
        onClick={fetchSuggestions}
      >
        <RiRobot2Line size={13} />
        Smart Reply
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <RiRobot2Line size={14} className="text-brand-400 shrink-0" />
      {loading ? (
        <div className="w-4 h-4 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      ) : (
        suggestions.map((s, i) => (
          <button
            key={i}
            className="px-3 py-1.5 bg-dark-750 hover:bg-brand-500/20 hover:text-brand-300 text-dark-300 rounded-full text-xs transition-colors border border-dark-600 hover:border-brand-500/50"
            onClick={() => onSelect(s)}
          >
            {s}
          </button>
        ))
      )}
      <button
        className="btn-ghost p-1 text-dark-500 hover:text-dark-300"
        onClick={() => { setSuggestions([]); setShown(false); }}
      >
        <RiCloseLine size={14} />
      </button>
    </div>
  );
}
