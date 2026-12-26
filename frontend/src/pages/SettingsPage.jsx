import { useState } from 'react';
import { Save, KeyRound, Sun, Moon } from 'lucide-react';
import { authApi } from '../api/authApi';
import { setStoredToken } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { CURRENCIES } from '../utils/constants';
import { getErrorMessage } from '../utils/format';

export function SettingsPage() {
  const { user, updateUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const toast = useToast();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    currency: user?.currency || 'USD',
    startingCapital: user?.startingCapital ?? 10000,
    defaultRiskPercent: user?.defaultRiskPercent ?? 1,
    timezone: user?.timezone || 'UTC',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      const res = await authApi.updateProfile({
        ...profile,
        startingCapital: Number(profile.startingCapital),
        defaultRiskPercent: Number(profile.defaultRiskPercent),
        themePreference: theme,
      });
      updateUser(res.user);
      toast.success('Profile settings updated.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleThemeSelect = async (selected) => {
    setTheme(selected);
    try {
      const res = await authApi.updateProfile({ themePreference: selected });
      updateUser(res.user);
    } catch {
      // theme still applied locally
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    try {
      setSavingPassword(true);
      const res = await authApi.updatePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      if (res.token) setStoredToken(res.token);
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password updated successfully.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Profile & Settings</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Configure your trading account defaults, currency, appearance, and security.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Account & Capital Defaults" subtitle={user?.email} />
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Full Name</label>
                <input
                  required
                  value={profile.name}
                  onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Base Currency</label>
                <select
                  value={profile.currency}
                  onChange={(e) => setProfile((p) => ({ ...p, currency: e.target.value }))}
                  className="input-field"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">Starting Capital</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={profile.startingCapital}
                  onChange={(e) => setProfile((p) => ({ ...p, startingCapital: e.target.value }))}
                  className="input-field num"
                />
              </div>
              <div>
                <label className="label-text">Default Risk per Trade (%)</label>
                <input
                  type="number"
                  min="0.1"
                  max="100"
                  step="0.1"
                  value={profile.defaultRiskPercent}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, defaultRiskPercent: e.target.value }))
                  }
                  className="input-field num"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" disabled={savingProfile}>
                <Save className="h-4 w-4" />
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <CardHeader title="Appearance" subtitle="Choose your preferred workspace theme" />
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleThemeSelect('dark')}
              className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-xs font-medium transition ${
                theme === 'dark'
                  ? 'border-brand-500 bg-brand-600/15 text-brand-400'
                  : 'border-line bg-surface-elevated text-ink-secondary hover:text-ink'
              }`}
            >
              <Moon className="h-5 w-5" />
              Dark Mode
            </button>
            <button
              type="button"
              onClick={() => handleThemeSelect('light')}
              className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-xs font-medium transition ${
                theme === 'light'
                  ? 'border-brand-500 bg-brand-600/15 text-brand-400'
                  : 'border-line bg-surface-elevated text-ink-secondary hover:text-ink'
              }`}
            >
              <Sun className="h-5 w-5" />
              Light Mode
            </button>
          </div>
        </Card>
      </div>

      <Card className="max-w-2xl">
        <CardHeader title="Change Password" subtitle="Use at least 8 characters with letters and numbers" />
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="label-text">Current Password</label>
            <input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))}
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">New Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={passwords.newPassword}
                onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Confirm New Password</label>
              <input
                type="password"
                required
                value={passwords.confirmPassword}
                onChange={(e) => setPasswords((p) => ({ ...p, confirmPassword: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>
          <Button type="submit" disabled={savingPassword}>
            <KeyRound className="h-4 w-4" />
            {savingPassword ? 'Updating...' : 'Update Password'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
