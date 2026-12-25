import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Bookmark,
  Camera,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Save,
  Shield,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/profileService';
import { bookmarkService } from '../services/bookmarkService';
import './ProfilePage.css';

export function ProfilePage({ showToast }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { user, updateUser, logout } = useAuth();

  const [loading, setLoading] = useState(true);
  const [cloudinaryEnabled, setCloudinaryEnabled] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: user?.bio || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [profileError, setProfileError] = useState('');

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [bookmarks, setBookmarks] = useState([]);
  const [bookmarkFilter, setBookmarkFilter] = useState('All');

  useEffect(() => {
    let active = true;
    Promise.all([profileService.getProfile(), bookmarkService.list()])
      .then(([res, savedList]) => {
        if (!active) return;
        const data = res.data;
        updateUser(data);
        setCloudinaryEnabled(Boolean(res.meta?.cloudinaryEnabled));
        setProfileForm({
          name: data.name || '',
          email: data.email || '',
          bio: data.bio || '',
        });
        setBookmarks(savedList || []);
      })
      .catch(() => {
        // Keep context state if offline
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [updateUser]);

  async function handleRemoveBookmark(bookmarkId) {
    try {
      await bookmarkService.removeById(bookmarkId);
      setBookmarks((prev) => prev.filter((item) => item._id !== bookmarkId));
      if (showToast) showToast('Bookmark removed.', 'success');
    } catch (err) {
      if (showToast) showToast(err.message || 'Unable to remove bookmark.', 'error');
    }
  }

  async function handleSaveProfile(event) {
    event.preventDefault();
    setProfileError('');

    if (profileForm.name.trim().length < 2) {
      setProfileError('Name must be at least 2 characters.');
      return;
    }

    setSavingProfile(true);
    try {
      const res = await profileService.updateProfile({
        name: profileForm.name.trim(),
        email: profileForm.email.trim().toLowerCase(),
        bio: profileForm.bio.trim(),
      });
      updateUser(res.data);
      if (showToast) {
        showToast('Profile updated successfully.', 'success');
      }
    } catch (err) {
      setProfileError(err.message || 'Unable to update profile.');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleAvatarChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    setProfileError('');
    try {
      const res = await profileService.uploadAvatar(file);
      updateUser(res.data);
      if (showToast) {
        showToast('Profile picture updated!', 'success');
      }
    } catch (err) {
      setProfileError(err.message || 'Unable to upload profile image.');
    } finally {
      setUploadingAvatar(false);
      event.target.value = '';
    }
  }

  async function handleChangePassword(event) {
    event.preventDefault();
    setPasswordError('');

    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await profileService.changePassword(passwordForm);
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      });
      if (showToast) {
        showToast(res.message || 'Password updated.', 'success');
      }
    } catch (err) {
      setPasswordError(err.message || 'Unable to change password.');
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleSignOut() {
    await logout();
    if (showToast) {
      showToast('Signed out cleanly.', 'success');
    }
    navigate('/login', { replace: true });
  }

  if (loading) {
    return <LoadingSpinner label="Loading your Stageva profile..." />;
  }

  const initials = (user?.name || 'S')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="container page-section stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="page-eyebrow">
            <User size={14} /> Account Workspace
          </span>
          <h1 className="page-title">Member Profile</h1>
          <p className="page-subtitle">
            View and edit your Stageva profile, upload a photo, and manage account security.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {user?.role === 'admin' ? (
            <Link to="/admin">
              <Button variant="secondary">
                <ShieldCheck size={16} />
                <span>Admin Console</span>
              </Button>
            </Link>
          ) : null}
          <Button variant="outline" onClick={handleSignOut}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>

      <Card accentColor="#b8432b">
        <div className="profile-hero-card">
          <div className="profile-identity">
            <div className="profile-avatar-wrap">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={`${user.name} avatar`} />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div className="stack-sm" style={{ gap: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '1.6rem' }}>{user?.name}</h2>
                <Badge variant={user?.role === 'admin' ? 'warning' : 'info'}>
                  {user?.role || 'user'}
                </Badge>
              </div>
              <p style={{ color: 'var(--text-secondary)' }}>{user?.email}</p>
              {user?.bio ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{user.bio}</p>
              ) : null}
            </div>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleAvatarChange}
            />
            <Button
              variant="secondary"
              disabled={uploadingAvatar}
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera size={16} />
              <span>{uploadingAvatar ? 'Uploading...' : 'Change Photo'}</span>
            </Button>
          </div>
        </div>
      </Card>

      <div className="profile-grid">
        <Card>
          <div className="profile-section-card stack-md">
            <h2 style={{ fontSize: '1.45rem' }}>Edit Profile Details</h2>
            {profileError ? <div className="error-banner">{profileError}</div> : null}

            <form className="stack-md" onSubmit={handleSaveProfile}>
              <div className="form-field">
                <label className="form-label" htmlFor="prof-name">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  className="form-input"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="prof-email">
                  Email Address
                </label>
                <input
                  id="prof-email"
                  className="form-input"
                  type="email"
                  required
                  value={profileForm.email}
                  onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="prof-bio">
                  Cultural Bio / Troupe Role
                </label>
                <textarea
                  id="prof-bio"
                  className="form-textarea"
                  rows={3}
                  placeholder="e.g. Folk choreographer & Dholak accompanist"
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                />
              </div>

              <Button type="submit" variant="primary" disabled={savingProfile}>
                <Save size={16} />
                <span>{savingProfile ? 'Saving Changes...' : 'Save Profile'}</span>
              </Button>
            </form>
          </div>
        </Card>

        <div className="stack-md">
          <Card>
            <div className="profile-section-card stack-md">
              <h2 style={{ fontSize: '1.45rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <KeyRound size={18} />
                <span>Change Password</span>
              </h2>
              {passwordError ? <div className="error-banner">{passwordError}</div> : null}

              <form className="stack-md" onSubmit={handleChangePassword}>
                <div className="form-field">
                  <label className="form-label" htmlFor="curr-pass">
                    Current Password
                  </label>
                  <div className="input-with-action">
                    <input
                      id="curr-pass"
                      className="form-input"
                      type={showCurrent ? 'text' : 'password'}
                      required
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
                      }
                    />
                    <button
                      type="button"
                      className="input-icon-btn"
                      onClick={() => setShowCurrent((p) => !p)}
                      aria-label="Toggle current password visibility"
                    >
                      {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="new-pass">
                    New Password
                  </label>
                  <div className="input-with-action">
                    <input
                      id="new-pass"
                      className="form-input"
                      type={showNew ? 'text' : 'password'}
                      required
                      placeholder="8+ chars, upper, lower, number"
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
                      }
                    />
                    <button
                      type="button"
                      className="input-icon-btn"
                      onClick={() => setShowNew((p) => !p)}
                      aria-label="Toggle new password visibility"
                    >
                      {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="conf-new-pass">
                    Confirm New Password
                  </label>
                  <input
                    id="conf-new-pass"
                    className="form-input"
                    type="password"
                    required
                    value={passwordForm.confirmNewPassword}
                    onChange={(e) =>
                      setPasswordForm((p) => ({ ...p, confirmNewPassword: e.target.value }))
                    }
                  />
                </div>

                <Button type="submit" variant="secondary" disabled={savingPassword}>
                  <Shield size={16} />
                  <span>{savingPassword ? 'Updating...' : 'Update Password'}</span>
                </Button>
              </form>
            </div>
          </Card>

          <Card>
            <div className="profile-section-card stack-sm">
              <h3 style={{ fontSize: '1.1rem' }}>Account Information</h3>
              <div className="profile-info-list">
                <div className="profile-info-row">
                  <span>Account Role</span>
                  <strong style={{ textTransform: 'capitalize' }}>{user?.role || 'user'}</strong>
                </div>
                <div className="profile-info-row">
                  <span>Media Storage</span>
                  <strong>{cloudinaryEnabled ? 'Cloudinary CDN' : 'Cloudinary Ready (Local Fallback)'}</strong>
                </div>
                <div className="profile-info-row" style={{ borderBottom: 'none', paddingBottom: 0 }}>
                  <span>Member Since</span>
                  <strong>
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Today'}
                  </strong>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Card>
        <div className="profile-section-card stack-md">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.45rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bookmark size={18} />
              <span>Saved Bookmarks ({bookmarks.length})</span>
            </h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[
                { key: 'All', label: 'All' },
                { key: 'performance', label: 'Performances' },
                { key: 'article', label: 'Articles' },
                { key: 'video', label: 'Videos' },
              ].map((tab) => (
                <Button
                  key={tab.key}
                  size="sm"
                  variant={bookmarkFilter === tab.key ? 'primary' : 'outline'}
                  onClick={() => setBookmarkFilter(tab.key)}
                >
                  {tab.label}
                </Button>
              ))}
            </div>
          </div>

          {bookmarks.filter((b) => bookmarkFilter === 'All' || b.itemType === bookmarkFilter).length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>
              No saved items in this category yet. Bookmark folk performances, articles, or videos to view them here.
            </p>
          ) : (
            <div className="stack-sm">
              {bookmarks
                .filter((b) => bookmarkFilter === 'All' || b.itemType === bookmarkFilter)
                .map((item) => (
                  <div
                    key={item._id}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: '12px 14px',
                      borderRadius: 10,
                      border: '1px solid var(--border-light)',
                      background: 'var(--bg-page)',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <Badge variant="info">{item.itemType}</Badge>
                        {item.category ? <Badge variant="outline">{item.category}</Badge> : null}
                      </div>
                      <strong>{item.title}</strong>
                      {item.subtitle ? (
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                          {item.subtitle}
                        </div>
                      ) : null}
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link to={item.routePath}>
                        <Button variant="outline" size="sm">
                          <ExternalLink size={14} />
                          <span>Open</span>
                        </Button>
                      </Link>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleRemoveBookmark(item._id)}
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
