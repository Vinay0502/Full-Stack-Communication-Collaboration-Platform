import { useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button';
import { RiArrowLeftLine, RiHome4Line } from 'react-icons/ri';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-dark-900 flex flex-col items-center justify-center gap-6 px-4 text-center">
      <div className="text-8xl select-none">🔍</div>
      <div>
        <h1 className="text-6xl font-black text-dark-700 mb-2">404</h1>
        <h2 className="text-xl font-semibold text-dark-200 mb-2">Page not found</h2>
        <p className="text-dark-500 text-sm max-w-xs">
          The page you're looking for doesn't exist or has been moved.
        </p>
      </div>
      <div className="flex gap-3">
        <Button variant="secondary" icon={<RiArrowLeftLine size={15} />} onClick={() => navigate(-1)}>
          Go Back
        </Button>
        <Button icon={<RiHome4Line size={15} />} onClick={() => navigate('/')}>
          Go Home
        </Button>
      </div>
    </div>
  );
}
