import { useEffect } from 'react';
import { RiCheckLine, RiErrorWarningLine, RiInformationLine, RiCloseLine } from 'react-icons/ri';
import { classNames } from '../../utils/helpers';

const icons = {
  success: <RiCheckLine className="text-green-400" size={18} />,
  error: <RiErrorWarningLine className="text-red-400" size={18} />,
  info: <RiInformationLine className="text-blue-400" size={18} />,
  warning: <RiErrorWarningLine className="text-yellow-400" size={18} />,
};

const styles = {
  success: 'border-green-500/30 bg-green-500/10',
  error: 'border-red-500/30 bg-red-500/10',
  info: 'border-blue-500/30 bg-blue-500/10',
  warning: 'border-yellow-500/30 bg-yellow-500/10',
};

export default function Toast({ message, type = 'info', onClose, duration = 4000 }) {
  useEffect(() => {
    if (duration && onClose) {
      const t = setTimeout(onClose, duration);
      return () => clearTimeout(t);
    }
  }, [duration, onClose]);

  return (
    <div className={classNames(
      'flex items-start gap-3 px-4 py-3 rounded-xl border text-sm',
      'bg-dark-850 shadow-xl animate-slide-up max-w-sm',
      styles[type]
    )}>
      {icons[type]}
      <p className="text-dark-100 flex-1">{message}</p>
      {onClose && (
        <button onClick={onClose} className="text-dark-400 hover:text-dark-100 mt-0.5">
          <RiCloseLine size={16} />
        </button>
      )}
    </div>
  );
}
