import { useState } from 'react';
import { RiSearchLine, RiCloseLine } from 'react-icons/ri';
import { chatService } from '../../services/chatService';

export default function MessageSearch({ conversationId, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (q) => {
    setQuery(q);
    if (q.length < 2) { setResults([]); return; }
    setLoading(true);
    try {
      const { data } = await chatService.getMessages(conversationId, { search: q });
      setResults(data.data.messages || []);
    } catch (_) {} finally { setLoading(false); }
  };

  return (
    <div className="absolute top-14 right-0 w-80 bg-dark-850 border border-dark-700 rounded-xl shadow-2xl z-50 p-4">
      <div className="flex items-center gap-2 mb-3">
        <h3 className="text-sm font-semibold text-dark-100 flex-1">Search Messages</h3>
        <button className="btn-ghost p-1 text-dark-400" onClick={onClose}>
          <RiCloseLine size={16} />
        </button>
      </div>
      <div className="relative mb-3">
        <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500" size={14} />
        <input
          value={query}
          onChange={e => handleSearch(e.target.value)}
          placeholder="Search in conversation..."
          autoFocus
          className="w-full bg-dark-800 border border-dark-700 text-dark-200 placeholder-dark-500
                     rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-brand-500"
        />
      </div>
      <div className="max-h-60 overflow-y-auto scrollbar-thin space-y-1">
        {loading && <p className="text-xs text-dark-500 text-center py-2">Searching...</p>}
        {!loading && results.length === 0 && query.length >= 2 && (
          <p className="text-xs text-dark-500 text-center py-2">No results found</p>
        )}
        {results.map(msg => (
          <div key={msg._id} className="p-2 hover:bg-dark-800 rounded-lg cursor-pointer">
            <p className="text-xs text-brand-400 font-medium mb-0.5">
              {msg.sender?.displayName || msg.sender?.username}
            </p>
            <p className="text-xs text-dark-300 line-clamp-2">{msg.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
