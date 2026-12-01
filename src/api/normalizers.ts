import type { Album, Artist, ArtistSummary, Playlist, QualityUrl, Song } from '../types/music';

const FALLBACK_ARTWORK =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" viewBox="0 0 500 500"><rect width="500" height="500" fill="#1B2429"/><circle cx="250" cy="250" r="90" fill="none" stroke="#83D5F2" stroke-width="12" opacity="0.5"/><circle cx="250" cy="250" r="24" fill="#83D5F2" opacity="0.8"/></svg>`
  );

export function decodeHtml(text?: string | null): string {
  if (!text) return '';
  return text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

export function pickBestImage(images: unknown): string {
  if (typeof images === 'string' && images.startsWith('http')) return images;
  if (Array.isArray(images) && images.length > 0) {
    const preferred = ['500x500', '150x150', '50x50'];
    for (const q of preferred) {
      const found = images.find((img) => img?.quality === q && img?.url);
      if (found) return found.url;
    }
    const last = images[images.length - 1];
    if (last?.url) return last.url;
  }
  return FALLBACK_ARTWORK;
}

export function pickStreamUrl(
  downloadUrl: QualityUrl[],
  preferredQuality = '320kbps'
): string {
  if (!Array.isArray(downloadUrl) || downloadUrl.length === 0) return '';
  const exact = downloadUrl.find((d) => d.quality === preferredQuality && d.url);
  if (exact) return exact.url;
  const order = ['320kbps', '160kbps', '96kbps', '48kbps', '12kbps'];
  for (const q of order) {
    const found = downloadUrl.find((d) => d.quality === q && d.url);
    if (found) return found.url;
  }
  return downloadUrl[downloadUrl.length - 1]?.url || '';
}

function normalizeArtistsList(rawArtists: any): ArtistSummary[] {
  if (!rawArtists) return [];
  const list = Array.isArray(rawArtists)
    ? rawArtists
    : rawArtists.primary || rawArtists.all || [];
  if (!Array.isArray(list)) return [];
  return list.map((a: any) => ({
    id: String(a.id || ''),
    name: decodeHtml(a.name || 'Unknown Artist'),
    image: pickBestImage(a.image),
    role: a.role,
  }));
}

export function normalizeSong(raw: any): Song {
  const artists = normalizeArtistsList(raw.artists);
  const downloadUrl: QualityUrl[] = Array.isArray(raw.downloadUrl)
    ? raw.downloadUrl.map((d: any) => ({
        quality: String(d.quality || ''),
        url: String(d.url || ''),
      }))
    : [];

  return {
    id: String(raw.id || ''),
    name: decodeHtml(raw.name || raw.title || 'Untitled'),
    duration: Number(raw.duration) || 0,
    year: raw.year ? String(raw.year) : undefined,
    language: raw.language ? String(raw.language) : undefined,
    playCount: raw.playCount ? Number(raw.playCount) : undefined,
    explicitContent: Boolean(raw.explicitContent),
    hasLyrics: Boolean(raw.hasLyrics),
    url: raw.url,
    image: pickBestImage(raw.image),
    album: {
      id: String(raw.album?.id || ''),
      name: decodeHtml(raw.album?.name || ''),
      image: raw.album?.image ? pickBestImage(raw.album.image) : undefined,
    },
    artists,
    primaryArtistsText:
      artists.map((a) => a.name).join(', ') ||
      decodeHtml(raw.primaryArtists) ||
      'Unknown Artist',
    downloadUrl,
    streamUrl: pickStreamUrl(downloadUrl),
    label: decodeHtml(raw.label),
    copyright: decodeHtml(raw.copyright),
  };
}

export function normalizeAlbum(raw: any): Album {
  const artists = normalizeArtistsList(raw.artists);
  return {
    id: String(raw.id || ''),
    name: decodeHtml(raw.name || raw.title || 'Untitled Album'),
    year: raw.year ? String(raw.year) : undefined,
    language: raw.language ? String(raw.language) : undefined,
    songCount: raw.songCount ? Number(raw.songCount) : undefined,
    image: pickBestImage(raw.image),
    artists,
    primaryArtistsText:
      artists.map((a) => a.name).join(', ') ||
      decodeHtml(raw.primaryArtists) ||
      'Various Artists',
    songs: Array.isArray(raw.songs) ? raw.songs.map(normalizeSong) : [],
  };
}

export function normalizeArtist(raw: any): Artist {
  return {
    id: String(raw.id || ''),
    name: decodeHtml(raw.name || raw.title || 'Unknown Artist'),
    image: pickBestImage(raw.image),
    followerCount: raw.followerCount ? Number(raw.followerCount) : undefined,
    fanCount: raw.fanCount ? Number(raw.fanCount) : undefined,
    isVerified: Boolean(raw.isVerified),
    dominantLanguage: raw.dominantLanguage,
    dominantType: raw.dominantType,
    topSongs: Array.isArray(raw.topSongs) ? raw.topSongs.map(normalizeSong) : [],
    topAlbums: Array.isArray(raw.topAlbums) ? raw.topAlbums.map(normalizeAlbum) : [],
    singles: Array.isArray(raw.singles) ? raw.singles.map(normalizeSong) : [],
  };
}

export function normalizePlaylist(raw: any): Playlist {
  return {
    id: String(raw.id || ''),
    name: decodeHtml(raw.name || raw.title || 'Untitled Playlist'),
    description: decodeHtml(raw.description),
    songCount: raw.songCount ? Number(raw.songCount) : undefined,
    language: raw.language ? String(raw.language) : undefined,
    image: pickBestImage(raw.image),
    songs: Array.isArray(raw.songs) ? raw.songs.map(normalizeSong) : [],
  };
}
