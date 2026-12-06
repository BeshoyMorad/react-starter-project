import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { MediaValue } from '@/types/media';

/**
 * Owns the blob URLs created for upload previews and revokes them when the component unmounts.
 *
 * A form can keep a `MediaValue` (and its `tempUrl`) after the field unmounts, e.g. between
 * multi-step form steps. `adopt` re-creates a preview URL from `file` when the incoming
 * `tempUrl` was not created by this instance, so remounted fields never show a dead URL.
 */
export function useObjectUrls() {
  const owned = useRef(new Set<string>());

  const create = useCallback((file: Blob) => {
    const url = URL.createObjectURL(file);
    owned.current.add(url);
    return url;
  }, []);

  const revoke = useCallback((url?: string | null) => {
    if (!url) return;
    URL.revokeObjectURL(url);
    owned.current.delete(url);
  }, []);

  const adopt = useCallback(
    (media: MediaValue): MediaValue =>
      media.file && media.tempUrl && !owned.current.has(media.tempUrl)
        ? { ...media, tempUrl: create(media.file) }
        : media,
    [create]
  );

  useEffect(() => {
    const urls = owned.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  return useMemo(() => ({ create, revoke, adopt }), [create, revoke, adopt]);
}
