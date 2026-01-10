import { useState, useEffect } from 'react';
import { Layers, ChevronDown } from 'lucide-react';
import { Profile } from '../lib/types';

interface ProfileSwitcherProps {
  profiles: Profile[];
  currentProfile: Profile | null;
  onSwitchProfile: (profile: Profile) => void;
}

export const ProfileSwitcher: React.FC<ProfileSwitcherProps> = ({
  profiles,
  currentProfile,
  onSwitchProfile,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.profile-switcher')) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="profile-switcher">
      <button 
        className="profile-switcher-button"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Layers className="w-4 h-4" />
        <span className="profile-switcher-label">
          {currentProfile ? currentProfile.name : 'Select Profile'}
        </span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="profile-switcher-dropdown">
          <div className="profile-switcher-header">
            <span className="text-sm font-medium text-dark-400">Switch Profile</span>
          </div>
          <div className="profile-switcher-list">
            {profiles.map(profile => (
              <button
                key={profile.id}
                className={`profile-switcher-item ${currentProfile?.id === profile.id ? 'active' : ''}`}
                onClick={() => {
                  onSwitchProfile(profile);
                  setIsOpen(false);
                }}
              >
                <div className="profile-item-info">
                  <span className="profile-item-name">{profile.name}</span>
                  <span className="profile-item-timezone">{profile.timezone}</span>
                </div>
                {currentProfile?.id === profile.id && (
                  <span className="profile-item-indicator">✓</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileSwitcher;
