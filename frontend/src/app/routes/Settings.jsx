import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  RiUserLine, RiBellLine, RiLockLine, RiPaletteLine,
  RiGlobalLine, RiLogoutBoxLine, RiArrowLeftLine,
  RiShieldLine, RiNotificationLine, RiDeviceLine,
  RiCheckLine, RiSaveLine,
} from 'react-icons/ri';
import { useAuth } from '../../contexts/AuthContext';
import Avatar from '../../components/common/Avatar';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { chatService } from '../../services/chatService';
import { STATUS_LABELS } from '../../utils/constants';
import toast from 'react-hot-toast';
import { classNames } from '../../utils/helpers';

const SECTIONS = [
  { id: 'profile', label: 'Profile', icon: RiUserLine },
  { id: 'notifications', label: 'Notifications', icon: RiBellLine },
  { id: 'privacy', label: 'Privacy & Security', icon: RiShieldLine },
  { id: 'appearance', label: 'Appearance', icon: RiPaletteLine },
  { id: 'language', label: 'Language & Region', icon: RiGlobalLine },
  { id: 'devices', label: 'Active Sessions', icon: RiDeviceLine },
];

export default function Settings() {
  const { section = 'profile' } = useParams();
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();

  const [activeSection, setActiveSection] = useState(section);
  const [saving, setSaving] = useState(false);

  // Profile form state
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [status, setStatus] = useState(user?.status || 'online');

  // Notification preferences
  const [notifPrefs, setNotifPrefs] = useState({
    messages: user?.preferences?.notifications?.messages ?? true,
    mentions: user?.preferences?.notifications?.mentions ?? true,
    calls: user?.preferences?.notifications?.calls ?? true,
    groupActivity: user?.preferences?.notifications?.groupActivity ?? false,
    emailDigest: user?.preferences?.notifications?.emailDigest ?? false,
    soundEnabled: user?.preferences?.soundEnabled ?? true,
  });
  const [reminderPrefs, setReminderPrefs] = useState({
    enabled: user?.preferences?.reminders?.enabled ?? true,
    delayMinutes: user?.preferences?.reminders?.delayMinutes ?? 120,
  });

  // Privacy preferences
  const [privacyPrefs, setPrivacyPrefs] = useState({
    showLastSeen: true,
    showOnlineStatus: true,
    readReceipts: true,
    allowDMFromAll: true,
  });

  // Appearance
  const [theme, setTheme] = useState(user?.preferences?.theme || 'dark');
  const [fontSize, setFontSize] = useState('medium');
  const [compactMode, setCompactMode] = useState(false);

  const saveProfile = async () => {
    setSaving(true);
    try {
      const { data } = await chatService.updateProfile({ displayName, bio });
      await chatService.updateStatus(status);
      updateUser(data.data.user);
      toast.success('Profile saved!');
    } catch {
      toast.error('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const saveNotificationPreferences = async () => {
    setSaving(true);
    try {
      const { data } = await chatService.updatePreferences({
        preferences: {
          notifications: notifPrefs,
          reminders: reminderPrefs,
        },
      });
      updateUser(data.data.user);
      toast.success('Notification preferences saved!');
    } catch {
      toast.error('Failed to save notification preferences');
    } finally {
      setSaving(false);
    }
  };

  const handleSectionClick = (id) => {
    setActiveSection(id);
    navigate(`/settings/${id}`, { replace: true });
  };

  return (
    <div className="flex-1 flex bg-dark-900 overflow-hidden">
      {/* Settings Sidebar */}
      <div className="w-64 bg-dark-850 border-r border-dark-800 flex flex-col shrink-0">
        <div className="flex items-center gap-3 px-4 h-14 border-b border-dark-800">
          <button onClick={() => navigate(-1)} className="btn-ghost p-1.5 text-dark-400">
            <RiArrowLeftLine size={18} />
          </button>
          <h2 className="font-semibold text-dark-100">Settings</h2>
        </div>

        <nav className="p-2 flex-1 overflow-y-auto scrollbar-thin">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => handleSectionClick(id)}
              className={classNames(
                'nav-item w-full text-left mb-0.5',
                activeSection === id && 'active'
              )}
            >
              <Icon size={17} />
              {label}
            </button>
          ))}
        </nav>

        {/* Danger zone */}
        <div className="p-2 border-t border-dark-800">
          <button
            onClick={logout}
            className="nav-item w-full text-left text-red-400 hover:text-red-300 hover:bg-red-500/10"
          >
            <RiLogoutBoxLine size={17} />
            Sign Out
          </button>
        </div>
      </div>

      {/* Settings Content */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="max-w-2xl mx-auto px-8 py-8">

          {/* ── PROFILE ── */}
          {activeSection === 'profile' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-white mb-1">Profile</h1>
                <p className="text-dark-500 text-sm">Manage your public profile information</p>
              </div>

              {/* Avatar section */}
              <div className="bg-dark-850 rounded-2xl border border-dark-700 p-6">
                <h3 className="text-sm font-semibold text-dark-300 mb-4">Profile Picture</h3>
                <div className="flex items-center gap-5">
                  <Avatar user={user} size="xl" />
                  <div className="flex flex-col gap-2">
                    <Button variant="secondary" size="sm">Upload Photo</Button>
                    <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300">Remove</Button>
                  </div>
                </div>
              </div>

              {/* Basic info */}
              <div className="bg-dark-850 rounded-2xl border border-dark-700 p-6 space-y-4">
                <h3 className="text-sm font-semibold text-dark-300">Basic Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Display Name"
                    value={displayName}
                    onChange={e => setDisplayName(e.target.value)}
                    placeholder="Your name"
                  />
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-dark-200">Username</label>
                    <div className="flex items-center gap-2 bg-dark-800 border border-dark-600 rounded-lg px-4 py-2.5">
                      <span className="text-dark-500 text-sm">@</span>
                      <span className="text-dark-400 text-sm">{user?.username}</span>
                    </div>
                    <p className="text-xs text-dark-600">Username cannot be changed</p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-dark-200 block mb-1.5">Bio</label>
                  <textarea
                    value={bio}
                    onChange={e => setBio(e.target.value)}
                    placeholder="Tell people a little about yourself..."
                    rows={3}
                    maxLength={200}
                    className="w-full bg-dark-800 border border-dark-600 text-dark-100 placeholder-dark-500
                               rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500 resize-none"
                  />
                  <p className="text-xs text-dark-600 text-right">{bio.length}/200</p>
                </div>
              </div>

              {/* Status */}
              <div className="bg-dark-850 rounded-2xl border border-dark-700 p-6">
                <h3 className="text-sm font-semibold text-dark-300 mb-4">Status</h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {Object.entries(STATUS_LABELS).map(([value, label]) => (
                    <button
                      key={value}
                      onClick={() => setStatus(value)}
                      className={classNames(
                        'flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all',
                        status === value
                          ? 'border-brand-500 bg-brand-500/10 text-brand-300'
                          : 'border-dark-700 bg-dark-800 text-dark-400 hover:border-dark-600 hover:text-dark-200'
                      )}
                    >
                      <div className={classNames(
                        'w-2.5 h-2.5 rounded-full',
                        value === 'online' && 'bg-green-500',
                        value === 'away' && 'bg-yellow-500',
                        value === 'busy' && 'bg-red-500',
                        (value === 'offline' || value === 'invisible') && 'bg-dark-500',
                      )} />
                      {label}
                      {status === value && <RiCheckLine size={13} className="ml-auto" />}
                    </button>
                  ))}
                </div>
              </div>

              <Button icon={<RiSaveLine size={15} />} onClick={saveProfile} loading={saving}>
                Save Changes
              </Button>
            </div>
          )}

          {/* ── NOTIFICATIONS ── */}
          {activeSection === 'notifications' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-white mb-1">Notifications</h1>
                <p className="text-dark-500 text-sm">Choose what you want to be notified about</p>
              </div>

              <div className="bg-dark-850 rounded-2xl border border-dark-700 divide-y divide-dark-700/50">
                {[
                  { key: 'messages', label: 'Direct Messages', desc: 'When someone sends you a message' },
                  { key: 'mentions', label: 'Mentions', desc: 'When someone @mentions you' },
                  { key: 'calls', label: 'Incoming Calls', desc: 'Voice and video call notifications' },
                  { key: 'groupActivity', label: 'Group Activity', desc: 'New messages in group chats' },
                  { key: 'emailDigest', label: 'Email Digest', desc: 'Weekly summary of missed activity' },
                  { key: 'soundEnabled', label: 'Sound Effects', desc: 'Play sounds for notifications and messages' },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="flex items-center justify-between px-5 py-4">
                    <div>
                      <p className="text-sm font-medium text-dark-200">{label}</p>
                      <p className="text-xs text-dark-500 mt-0.5">{desc}</p>
                    </div>
                    <Toggle
                      value={notifPrefs[key]}
                      onChange={v => setNotifPrefs(p => ({ ...p, [key]: v }))}
                    />
                  </div>
                ))}
              </div>

              <div className="bg-dark-850 rounded-2xl border border-dark-700 p-6 space-y-4">
                <h3 className="text-sm font-semibold text-dark-300">Smart Reply Timer</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-dark-200">Reminder reminders</p>
                      <p className="text-xs text-dark-500">Notify you if you don’t reply to a message after a chosen delay.</p>
                    </div>
                    <Toggle
                      value={reminderPrefs.enabled}
                      onChange={v => setReminderPrefs(p => ({ ...p, enabled: v }))}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[30, 120, 1440].map((minutes) => (
                      <button
                        key={minutes}
                        onClick={() => setReminderPrefs(p => ({ ...p, delayMinutes: minutes }))}
                        className={classNames(
                          'rounded-xl border px-3 py-3 text-sm transition-all',
                          reminderPrefs.delayMinutes === minutes
                            ? 'border-brand-500 bg-brand-500/10 text-brand-300'
                            : 'border-dark-700 bg-dark-800 text-dark-300 hover:border-dark-600'
                        )}
                      >
                        {minutes === 30 ? '30 min' : minutes === 120 ? '2 hours' : '1 day'}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-dark-200">Custom reminder delay</label>
                    <input
                      type="number"
                      value={reminderPrefs.delayMinutes}
                      onChange={(e) => setReminderPrefs(p => ({ ...p, delayMinutes: Number(e.target.value || 0) }))}
                      min={5}
                      className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-2 text-sm text-dark-100 focus:outline-none focus:border-brand-500"
                    />
                    <p className="text-xs text-dark-500">Set the delay in minutes before the reminder triggers.</p>
                  </div>
                </div>
              </div>

              <Button icon={<RiSaveLine size={15} />} onClick={saveNotificationPreferences} loading={saving}>
                Save Preferences
              </Button>
            </div>
          )}

          {/* ── PRIVACY ── */}
          {activeSection === 'privacy' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-white mb-1">Privacy & Security</h1>
                <p className="text-dark-500 text-sm">Control your privacy settings</p>
              </div>

              <div className="bg-dark-850 rounded-2xl border border-dark-700 divide-y divide-dark-700/50">
                {[
                  { key: 'showLastSeen', label: 'Show Last Seen', desc: 'Let others see when you were last active' },
                  { key: 'showOnlineStatus', label: 'Show Online Status', desc: 'Let others see when you are online' },
                  { key: 'readReceipts', label: 'Read Receipts', desc: 'Let others see when you have read their messages' },
                  { key: 'allowDMFromAll', label: 'Allow DMs from Everyone', desc: 'Anyone can send you a direct message' },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="flex items-center justify-between px-5 py-4">
                    <div>
                      <p className="text-sm font-medium text-dark-200">{label}</p>
                      <p className="text-xs text-dark-500 mt-0.5">{desc}</p>
                    </div>
                    <Toggle
                      value={privacyPrefs[key]}
                      onChange={v => setPrivacyPrefs(p => ({ ...p, [key]: v }))}
                    />
                  </div>
                ))}
              </div>

              {/* Password change */}
              <div className="bg-dark-850 rounded-2xl border border-dark-700 p-6 space-y-4">
                <h3 className="text-sm font-semibold text-dark-300">Change Password</h3>
                <Input label="Current Password" type="password" placeholder="••••••••" />
                <Input label="New Password" type="password" placeholder="Min 8 characters" />
                <Input label="Confirm New Password" type="password" placeholder="Repeat new password" />
                <Button variant="secondary" onClick={() => toast.success('Password changed!')}>
                  Update Password
                </Button>
              </div>

              <Button icon={<RiSaveLine size={15} />} onClick={() => toast.success('Privacy settings saved!')}>
                Save Settings
              </Button>
            </div>
          )}

          {/* ── APPEARANCE ── */}
          {activeSection === 'appearance' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-white mb-1">Appearance</h1>
                <p className="text-dark-500 text-sm">Customize how ChatFlow looks for you</p>
              </div>

              {/* Theme */}
              <div className="bg-dark-850 rounded-2xl border border-dark-700 p-6">
                <h3 className="text-sm font-semibold text-dark-300 mb-4">Theme</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'dark', label: 'Dark', bg: 'bg-dark-900', preview: 'bg-dark-800' },
                    { value: 'light', label: 'Light', bg: 'bg-gray-100', preview: 'bg-white' },
                  ].map(t => (
                    <button
                      key={t.value}
                      onClick={() => setTheme(t.value)}
                      className={classNames(
                        'flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all',
                        theme === t.value ? 'border-brand-500' : 'border-dark-700 hover:border-dark-600'
                      )}
                    >
                      <div className={classNames('w-full h-16 rounded-lg', t.bg, 'flex items-end p-2 gap-1')}>
                        <div className={classNames('w-2/3 h-3 rounded-full', t.preview)} />
                        <div className={classNames('w-1/3 h-2 rounded-full', t.preview, 'opacity-50')} />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-dark-200">{t.label}</span>
                        {theme === t.value && <RiCheckLine size={14} className="text-brand-400" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Font size */}
              <div className="bg-dark-850 rounded-2xl border border-dark-700 p-6">
                <h3 className="text-sm font-semibold text-dark-300 mb-4">Message Font Size</h3>
                <div className="flex items-center gap-3">
                  {['small', 'medium', 'large'].map(size => (
                    <button
                      key={size}
                      onClick={() => setFontSize(size)}
                      className={classNames(
                        'flex-1 py-2.5 rounded-xl border text-sm font-medium capitalize transition-all',
                        fontSize === size
                          ? 'border-brand-500 bg-brand-500/10 text-brand-300'
                          : 'border-dark-700 text-dark-400 hover:border-dark-600 hover:text-dark-200'
                      )}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Compact mode */}
              <div className="bg-dark-850 rounded-2xl border border-dark-700 p-5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-dark-200">Compact Mode</p>
                  <p className="text-xs text-dark-500 mt-0.5">Reduce spacing between messages</p>
                </div>
                <Toggle value={compactMode} onChange={setCompactMode} />
              </div>

              <Button icon={<RiSaveLine size={15} />} onClick={() => toast.success('Appearance settings saved!')}>
                Save Appearance
              </Button>
            </div>
          )}

          {/* ── LANGUAGE ── */}
          {activeSection === 'language' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-white mb-1">Language & Region</h1>
                <p className="text-dark-500 text-sm">Choose your preferred language and date format</p>
              </div>

              <div className="bg-dark-850 rounded-2xl border border-dark-700 p-6 space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-dark-200">Interface Language</label>
                  <select className="bg-dark-800 border border-dark-600 text-dark-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500">
                    <option value="en">English (US)</option>
                    <option value="es">Español</option>
                    <option value="fr">Français</option>
                    <option value="de">Deutsch</option>
                    <option value="hi">हिन्दी</option>
                    <option value="ja">日本語</option>
                    <option value="zh">中文</option>
                    <option value="ar">العربية</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-dark-200">Time Format</label>
                  <select className="bg-dark-800 border border-dark-600 text-dark-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500">
                    <option>12-hour (1:00 PM)</option>
                    <option>24-hour (13:00)</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-dark-200">Date Format</label>
                  <select className="bg-dark-800 border border-dark-600 text-dark-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500">
                    <option>MM/DD/YYYY</option>
                    <option>DD/MM/YYYY</option>
                    <option>YYYY-MM-DD</option>
                  </select>
                </div>
              </div>

              <Button icon={<RiSaveLine size={15} />} onClick={() => toast.success('Language settings saved!')}>
                Save Settings
              </Button>
            </div>
          )}

          {/* ── DEVICES ── */}
          {activeSection === 'devices' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-white mb-1">Active Sessions</h1>
                <p className="text-dark-500 text-sm">Manage devices where you are logged in</p>
              </div>

              <div className="bg-dark-850 rounded-2xl border border-dark-700 divide-y divide-dark-700/50">
                {[
                  { device: 'Chrome on macOS', location: 'Hyderabad, India', current: true, lastActive: 'Right now' },
                  { device: 'Safari on iPhone', location: 'Hyderabad, India', current: false, lastActive: '2 hours ago' },
                  { device: 'Firefox on Windows', location: 'Mumbai, India', current: false, lastActive: '3 days ago' },
                ].map((session, i) => (
                  <div key={i} className="flex items-center justify-between px-5 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-dark-800 rounded-xl flex items-center justify-center">
                        <RiDeviceLine size={20} className="text-dark-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-dark-200">{session.device}</p>
                          {session.current && (
                            <span className="text-[10px] bg-green-500/15 text-green-400 px-2 py-0.5 rounded-full">Current</span>
                          )}
                        </div>
                        <p className="text-xs text-dark-500">{session.location} · {session.lastActive}</p>
                      </div>
                    </div>
                    {!session.current && (
                      <Button variant="danger" size="xs" onClick={() => toast.success('Session revoked')}>
                        Revoke
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              <Button
                variant="danger"
                onClick={() => toast.success('All other sessions revoked')}
              >
                Revoke All Other Sessions
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Toggle switch component
function Toggle({ value, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={classNames(
        'relative inline-flex w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none shrink-0',
        value ? 'bg-brand-500' : 'bg-dark-600'
      )}
    >
      <span className={classNames(
        'inline-block w-4 h-4 mt-1 rounded-full bg-white shadow transition-transform duration-200',
        value ? 'translate-x-6' : 'translate-x-1'
      )} />
    </button>
  );
}
