import { useState } from 'react';
import { RiTranslate2, RiCloseLine } from 'react-icons/ri';
import api from '../../services/api';

const LANGUAGES = [
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'hi', label: 'Hindi' },
  { code: 'zh', label: 'Chinese' },
  { code: 'ja', label: 'Japanese' },
  { code: 'ar', label: 'Arabic' },
  { code: 'pt', label: 'Portuguese' },
];

export default function Translation({ text, onClose }) {
  const [targetLang, setTargetLang] = useState('es');
  const [translated, setTranslated] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTranslate = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/ai/translator', { text, targetLanguage: targetLang });
      setTranslated(data.data.translated);
    } catch {
      setTranslated('Translation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-2 p-3 bg-dark-800 rounded-xl border border-dark-700 max-w-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-brand-400 text-xs font-medium">
          <RiTranslate2 size={13} />
          Translate
        </div>
        <button className="btn-ghost p-0.5 text-dark-500" onClick={onClose}>
          <RiCloseLine size={13} />
        </button>
      </div>
      <div className="flex gap-2 mb-2">
        <select
          value={targetLang}
          onChange={e => setTargetLang(e.target.value)}
          className="flex-1 bg-dark-750 border border-dark-600 text-dark-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none"
        >
          {LANGUAGES.map(l => (
            <option key={l.code} value={l.code}>{l.label}</option>
          ))}
        </select>
        <button
          className="btn-primary text-xs px-3 py-1.5"
          onClick={handleTranslate}
          disabled={loading}
        >
          {loading ? '...' : 'Translate'}
        </button>
      </div>
      {translated && (
        <p className="text-xs text-dark-300 bg-dark-750 rounded-lg p-2 leading-relaxed">{translated}</p>
      )}
    </div>
  );
}
