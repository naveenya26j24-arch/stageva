import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { bookmarkService } from '../../services/bookmarkService';
import { useAuth } from '../../context/AuthContext';
import { Button } from './Button';

export function BookmarkButton({
  itemType,
  itemId,
  title,
  subtitle = '',
  category = '',
  routePath,
  size = 'sm',
  showToast,
}) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated || !itemId) {
      setSaved(false);
      return undefined;
    }

    bookmarkService
      .list(itemType)
      .then((list) => {
        if (!active) return;
        setSaved((list || []).some((b) => b.itemId === String(itemId)));
      })
      .catch(() => null);

    return () => {
      active = false;
    };
  }, [isAuthenticated, itemType, itemId]);

  async function handleToggle() {
    if (!isAuthenticated) {
      if (showToast) {
        showToast('Sign in to save bookmarks to your Stageva profile.', 'info');
      }
      navigate('/login');
      return;
    }

    setBusy(true);
    try {
      if (saved) {
        await bookmarkService.removeByTarget(itemType, String(itemId));
        setSaved(false);
        if (showToast) showToast('Removed from bookmarks.', 'success');
      } else {
        await bookmarkService.add({
          itemType,
          itemId: String(itemId),
          title,
          subtitle,
          category,
          routePath,
        });
        setSaved(true);
        if (showToast) showToast('Saved to your bookmarks!', 'success');
      }
    } catch (err) {
      if (showToast) showToast(err.message || 'Unable to update bookmark.', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      variant={saved ? 'primary' : 'outline'}
      size={size}
      disabled={busy}
      onClick={handleToggle}
      aria-pressed={saved}
    >
      <Bookmark size={15} />
      <span>{saved ? 'Bookmarked' : 'Bookmark'}</span>
    </Button>
  );
}
