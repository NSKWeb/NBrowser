import { useState, memo } from 'react';
import { Layers, Copy, Trash2, Plus } from 'lucide-react';
import { Profile } from '../lib/types';

interface ProfileManagerProps {
  profiles: Profile[];
  selectedProfile: Profile | null;
  onSelectProfile: (profile: Profile) => void;
  onCreateProfile: () => void;
  onDeleteProfile: (profileId: string) => void;
  onDuplicateProfile: (profileId: string) => void;
  onExportProfile: (profileId: string) => void;
  onImportProfile: () => void;
}

const ProfileCard = memo(({ 
  profile, 
  isSelected, 
  onSelect, 
  onDuplicate, 
  onDelete,
  onExport 
}: { 
  profile: Profile; 
  isSelected: boolean; 
  onSelect: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onExport: () => void;
}) => {

  const formatDate = (date?: Date) => {
    if (!date) return 'Never';
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <div 
      className={`profile-card ${isSelected ? 'active' : ''}`}
      onClick={onSelect}
    >
      <div className="profile-header">
        <div className="profile-icon">
          <Layers className="w-5 h-5" />
        </div>
        <h3 className="profile-name">{profile.name}</h3>
        <div className="profile-actions">
          <button 
            className="action-btn"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate();
            }}
            title="Duplicate"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button 
            className="action-btn"
            onClick={(e) => {
              e.stopPropagation();
              onExport();
            }}
            title="Export"
          >
            <Plus className="w-4 h-4" style={{ transform: 'rotate(45deg)' }} />
          </button>
          <button 
            className="action-btn danger"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="profile-info">
        <span className="info-item">
          <span className="info-icon">🌍</span>
          {profile.timezone}
        </span>
        <span className="info-item">
          <span className="info-icon">{profile.cookies ? '💾' : '○'}</span>
          {profile.cookies ? 'Cookies Saved' : 'No Cookies'}
        </span>
        <span className={`fingerprint-status ${profile.fingerprint ? 'active' : ''}`}>
          {profile.fingerprint ? '✓ Fingerprinted' : '○ Not Fingerprinted'}
        </span>
      </div>
      
      <div className="profile-stats">
        <span>{profile.automations?.length || profile._count?.automations || 0} automation{(profile.automations?.length || profile._count?.automations || 0) !== 1 ? 's' : ''}</span>
        <span>Last used: {formatDate(profile.lastUsed)}</span>
      </div>
    </div>
  );
});

ProfileCard.displayName = 'ProfileCard';

export const ProfileManager: React.FC<ProfileManagerProps> = ({
  profiles,
  selectedProfile,
  onSelectProfile,
  onCreateProfile,
  onDeleteProfile,
  onDuplicateProfile,
  onExportProfile,
  onImportProfile,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProfiles = profiles.filter(profile =>
    profile.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    profile.timezone.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="profile-manager">
      <div className="profile-manager-header">
        <div className="profile-manager-title">
          <Layers className="w-6 h-6" />
          <h2>Profiles</h2>
        </div>
        <div className="profile-manager-actions">
          <button 
            className="btn btn-secondary"
            onClick={onImportProfile}
            title="Import profile"
          >
            <Copy className="w-4 h-4" />
            Import
          </button>
          <button 
            className="btn btn-primary"
            onClick={onCreateProfile}
            title="Create new profile"
          >
            <Plus className="w-4 h-4" />
            New Profile
          </button>
        </div>
      </div>

      <div className="search-container">
        <input
          type="text"
          className="input"
          placeholder="Search profiles..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="profile-list">
        {filteredProfiles.length === 0 ? (
          <div className="empty-state">
            <Layers className="w-12 h-12 text-dark-500" />
            <p className="text-dark-400">
              {searchQuery ? 'No profiles found' : 'No profiles yet. Create your first profile to get started.'}
            </p>
            {!searchQuery && (
              <button className="btn btn-primary mt-4" onClick={onCreateProfile}>
                <Plus className="w-4 h-4" />
                Create Profile
              </button>
            )}
          </div>
        ) : (
          filteredProfiles.map(profile => (
            <ProfileCard
              key={profile.id}
              profile={profile}
              isSelected={selectedProfile?.id === profile.id}
              onSelect={() => onSelectProfile(profile)}
              onDuplicate={() => onDuplicateProfile(profile.id)}
              onDelete={() => onDeleteProfile(profile.id)}
              onExport={() => onExportProfile(profile.id)}
            />
          ))
        )}
      </div>

      <div className="profile-manager-footer">
        <span className="text-sm text-dark-400">
          {profiles.length} profile{profiles.length !== 1 ? 's' : ''} total
        </span>
      </div>
    </div>
  );
};
