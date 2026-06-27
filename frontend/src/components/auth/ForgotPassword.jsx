import { useState } from 'react';
import { Link } from 'react-router-dom';
import Input from '../common/Input';
import Button from '../common/Button';
import { RiMailLine, RiArrowLeftLine, RiCheckLine } from 'react-icons/ri';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('Reset email sent!');
    } catch {
      toast.error('Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="text-center space-y-4">
        <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto">
          <RiCheckLine size={28} className="text-green-400" />
        </div>
        <h2 className="text-lg font-semibold text-dark-100">Check your inbox</h2>
        <p className="text-sm text-dark-400">
          We sent a password reset link to <span className="text-brand-400">{email}</span>
        </p>
        <Link to="/login" className="btn-primary inline-flex items-center gap-2 mt-2 px-4 py-2 rounded-lg text-sm">
          <RiArrowLeftLine size={15} /> Back to Login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-center mb-2">
        <h2 className="text-lg font-semibold text-dark-100 mb-1">Forgot password?</h2>
        <p className="text-sm text-dark-400">Enter your email and we'll send a reset link</p>
      </div>
      <Input
        type="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        placeholder="you@example.com"
        icon={<RiMailLine size={16} />}
        label="Email"
        autoFocus
      />
      <Button type="submit" className="w-full justify-center" loading={loading} disabled={!email}>
        Send Reset Link
      </Button>
      <Link to="/login" className="flex items-center justify-center gap-2 text-sm text-dark-400 hover:text-dark-200">
        <RiArrowLeftLine size={14} /> Back to Login
      </Link>
    </form>
  );
}
