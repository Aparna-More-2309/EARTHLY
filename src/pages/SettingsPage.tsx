import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, RotateCcw, LogOut, Edit3 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppShell } from '../components/layout/AppShell';
import { Avatar } from '../components/common/Avatar';
import { Button } from '../components/common/Button';
import { EditProfileModal } from '../components/profile/EditProfileModal';

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({
  label,
  description,
  checked,
  onChange,
}) => (
  <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
    <div>
      <p className="text-sm font-semibold text-[var(--text-primary)]">{label}</p>
      <p className="text-xs text-[var(--text-muted)] mt-0.5">{description}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
        checked ? 'bg-[var(--t-500)]' : 'bg-[var(--border-strong)]'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  </div>
);

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, settings, updateSettings, resetDemoData, showToast } = useApp();
  const [editOpen, setEditOpen] = useState(false);

  const handleLogout = () => {
    showToast('Returned to public landing page (local prototype session).', 'info');
    navigate('/');
  };

  return (
    <AppShell>
      <header className="mb-7">
        <h1 className="font-display text-2xl sm:text-[30px] font-bold tracking-tight text-[var(--text-primary)]">
          Settings
        </h1>
        <p className="mt-1 text-[15px] text-[var(--text-secondary)]">
          Manage your Earthly profile, notifications, privacy, and appearance preferences.
        </p>
      </header>

      <div className="max-w-3xl space-y-6">
        {/* Account Information */}
        <section className="p-6 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar
                name={currentUser.name}
                initials={currentUser.avatarText}
                color={currentUser.avatarColor}
                size="lg"
              />
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  {currentUser.name}
                </h2>
                <p className="text-sm text-[var(--text-muted)]">
                  @{currentUser.username} · {currentUser.location}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Prototype account · Preferences stored locally in browser
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Edit3 className="w-4 h-4" />
              <span>Edit Profile</span>
            </Button>
          </div>
        </section>

        {/* Appearance Preferences */}
        <section className="p-6 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px]">
          <h2 className="font-display text-base font-bold text-[var(--text-primary)] mb-1">
            Appearance
          </h2>
          <p className="text-xs text-[var(--text-muted)] mb-5">
            Personalize your colour theme and reading density.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
            <button
              type="button"
              onClick={() => {
                updateSettings({ theme: 'light' });
                showToast('Switched to Light theme.', 'info');
              }}
              className={`flex items-center gap-3 p-4 rounded-[12px] border text-left transition-colors cursor-pointer ${
                settings.theme === 'light'
                  ? 'border-[var(--t-500)] bg-[var(--bg-sage)]/50'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
              }`}
            >
              <Sun className="w-5 h-5 text-[var(--t-accent)] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">Light mode</p>
                <p className="text-xs text-[var(--text-muted)]">Warm botanical canvas</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                updateSettings({ theme: 'dark' });
                showToast('Switched to Dark theme.', 'info');
              }}
              className={`flex items-center gap-3 p-4 rounded-[12px] border text-left transition-colors cursor-pointer ${
                settings.theme === 'dark'
                  ? 'border-[var(--t-500)] bg-[var(--bg-sage)]/60'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
              }`}
            >
              <Moon className="w-5 h-5 text-[var(--t-400)] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">Dark mode</p>
                <p className="text-xs text-[var(--text-muted)]">Deep forest night palette</p>
              </div>
            </button>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)]">
            <ToggleRow
              label="Compact feed density"
              description="Show tighter spacing on Home feed cards to scan more updates at once."
              checked={settings.compactFeed}
              onChange={(compactFeed) => updateSettings({ compactFeed })}
            />
          </div>
        </section>

        {/* Notification Preferences */}
        <section className="p-6 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px]">
          <h2 className="font-display text-base font-bold text-[var(--text-primary)] mb-4">
            Notification Preferences
          </h2>
          <div className="divide-y divide-[var(--border-subtle)]">
            <ToggleRow
              label="Event reminders"
              description="Receive reminders 24 hours before events you registered for."
              checked={settings.eventReminders}
              onChange={(eventReminders) => updateSettings({ eventReminders })}
            />
            <ToggleRow
              label="Community announcements"
              description="Get notified when organizers post new drives or schedules."
              checked={settings.communityUpdates}
              onChange={(communityUpdates) => updateSettings({ communityUpdates })}
            />
            <ToggleRow
              label="New connection requests"
              description="Alerts when neighbours or volunteers connect with your profile."
              checked={settings.connectionRequests}
              onChange={(connectionRequests) => updateSettings({ connectionRequests })}
            />
            <ToggleRow
              label="Weekly email digest"
              description="A quiet Friday summary of weekend events in your city."
              checked={settings.emailNotifications}
              onChange={(emailNotifications) => updateSettings({ emailNotifications })}
            />
          </div>
        </section>

        {/* Privacy Settings */}
        <section className="p-6 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px]">
          <h2 className="font-display text-base font-bold text-[var(--text-primary)] mb-4">
            Privacy
          </h2>

          <div className="mb-4 pb-4 border-b border-[var(--border-subtle)]">
            <label className="block text-sm font-semibold text-[var(--text-primary)] mb-1.5">
              Profile visibility
            </label>
            <select
              value={settings.profileVisibility}
              onChange={(e) =>
                updateSettings({
                  profileVisibility: e.target.value as 'public' | 'community' | 'connections',
                })
              }
              className="w-full sm:w-72 px-3.5 py-2.5 text-sm rounded-[12px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--t-500)]"
            >
              <option value="public">Everyone on Earthly</option>
              <option value="community">Shared community members only</option>
              <option value="connections">Connections only</option>
            </select>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            <ToggleRow
              label="Show city on profile"
              description="Helps neighbours and local chapters discover you."
              checked={settings.showLocation}
              onChange={(showLocation) => updateSettings({ showLocation })}
            />
            <ToggleRow
              label="Allow community & event invites"
              description="Let organizers invite you to local meetups and drives."
              checked={settings.allowEventInvites}
              onChange={(allowEventInvites) => updateSettings({ allowEventInvites })}
            />
          </div>
        </section>

        {/* Session & Prototype Actions */}
        <section className="p-6 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Session & Prototype Data
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Restore default sample content or exit back to the public landing page.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="outline" size="sm" onClick={resetDemoData}>
              <RotateCcw className="w-4 h-4" />
              <span>Reset sample data</span>
            </Button>
            <Button variant="danger" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
              <span>Log out</span>
            </Button>
          </div>
        </section>
      </div>

      <EditProfileModal isOpen={editOpen} onClose={() => setEditOpen(false)} />
    </AppShell>
  );
};
