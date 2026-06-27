import { RiSearch2Line, RiBellLine, RiSettings4Line } from 'react-icons/ri';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Avatar from '../common/Avatar';

export default function Navbar({ title, subtitle, actions }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-between px-5 h-14 border-b border-dark-800 bg-dark-850 shrink-0">
      <div className="flex items-center gap-2">
        {title && (
          <div>
            <h1 className="font-semibold text-dark-100 text-sm leading-tight">{title}</h1>
            {subtitle && <p className="text-xs text-dark-500">{subtitle}</p>}
          </div>
        )}
      </div>
      <div className="flex items-center gap-1">
        {actions}
        <button className="btn-ghost p-2 text-dark-400">
          <RiSearch2Line size={18} />
        </button>
        <button className="btn-ghost p-2 text-dark-400" onClick={() => navigate('/settings/notifications')}>
          <RiBellLine size={18} />
        </button>
      </div>
    </div>
  );
}
