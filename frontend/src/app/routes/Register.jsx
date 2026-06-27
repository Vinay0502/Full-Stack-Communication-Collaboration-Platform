import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { RiUserLine, RiMailLine, RiLockLine, RiEyeLine, RiEyeOffLine } from 'react-icons/ri';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '', displayName: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { signup } = useAuth();

  const set = (field) => (e) => {
    setForm(f => ({ ...f, [field]: e.target.value }));
    setErrors(er => ({ ...er, [field]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.username || form.username.length < 3) e.username = 'Username must be at least 3 characters';
    if (!form.email) e.email = 'Email is required';
    if (!form.password || form.password.length < 8) e.password = 'Password must be at least 8 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await signup(form.username, form.email, form.password, form.displayName || form.username);
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-brand-500 rounded-2xl mb-4 shadow-lg shadow-brand-500/30">
            <span className="text-white font-bold text-2xl">CF</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Create your account</h1>
          <p className="text-dark-400 mt-1 text-sm">Join ChatFlow and start messaging</p>
        </div>

        <div className="bg-dark-850 rounded-2xl border border-dark-700 p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Display Name"
              value={form.displayName}
              onChange={set('displayName')}
              placeholder="Your full name"
              icon={<RiUserLine size={16} />}
              autoFocus
            />
            <Input
              label="Username"
              value={form.username}
              onChange={set('username')}
              placeholder="unique_username"
              icon={<span className="text-dark-400 text-sm">@</span>}
              error={errors.username}
              autoComplete="username"
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={set('email')}
              placeholder="you@example.com"
              icon={<RiMailLine size={16} />}
              error={errors.email}
              autoComplete="email"
            />
            <Input
              label="Password"
              type={showPw ? 'text' : 'password'}
              value={form.password}
              onChange={set('password')}
              placeholder="Min 8 characters"
              icon={<RiLockLine size={16} />}
              error={errors.password}
              hint={!errors.password ? 'Use letters, numbers, and symbols for a strong password' : ''}
              autoComplete="new-password"
              iconRight={
                <button type="button" onClick={() => setShowPw(!showPw)} className="focus:outline-none">
                  {showPw ? <RiEyeOffLine size={16} /> : <RiEyeLine size={16} />}
                </button>
              }
            />

            <Button type="submit" className="w-full justify-center mt-2" loading={loading} size="lg">
              Create Account
            </Button>
          </form>

          <p className="mt-4 text-xs text-dark-600 text-center">
            By creating an account you agree to our Terms of Service and Privacy Policy.
          </p>

          <div className="mt-5 text-center">
            <p className="text-sm text-dark-500">
              Already have an account?{' '}
              <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
