import { useState, useRef, useEffect } from 'react';
import Button from '../common/Button';

export default function OTPVerification({ email, onVerify, onResend, loading }) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const inputs = useRef([]);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 5) inputs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(''));
      inputs.current[5]?.focus();
    }
  };

  const handleSubmit = () => {
    const code = otp.join('');
    if (code.length === 6) onVerify(code);
  };

  useEffect(() => { inputs.current[0]?.focus(); }, []);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-lg font-semibold text-dark-100 mb-1">Verify your email</h2>
        <p className="text-sm text-dark-400">
          We sent a 6-digit code to <span className="text-brand-400">{email}</span>
        </p>
      </div>

      <div className="flex justify-center gap-2" onPaste={handlePaste}>
        {otp.map((digit, i) => (
          <input
            key={i}
            ref={el => inputs.current[i] = el}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={e => handleChange(i, e.target.value)}
            onKeyDown={e => handleKeyDown(i, e)}
            className="w-12 h-14 text-center text-xl font-bold bg-dark-800 border-2 border-dark-600
                       text-dark-100 rounded-xl focus:outline-none focus:border-brand-500 transition-colors"
          />
        ))}
      </div>

      <Button
        className="w-full justify-center"
        onClick={handleSubmit}
        disabled={otp.join('').length !== 6}
        loading={loading}
      >
        Verify Code
      </Button>

      <p className="text-center text-sm text-dark-500">
        Didn't receive a code?{' '}
        <button className="text-brand-400 hover:text-brand-300 font-medium" onClick={onResend}>
          Resend
        </button>
      </p>
    </div>
  );
}
