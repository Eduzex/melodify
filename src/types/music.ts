export interface QualityUrl {
  quality: string;
  url: string;
}

export interface ArtistSummary {
  id: string;
  name: string;
  image: string;
  role?: string;
}

export interface AlbumSummary {
  id: string;
  name: string;
  image?: string;
}

export interface Song {
  id: string;
  name: string;
  duration: number; // in seconds
  year?: string;
  language?: string;
  playCount?: number;
  explicitContent?: boolean;
  hasLyrics?: boolean;
  url?: string;
  image: string;
  album: AlbumSummary;
  artists: ArtistSummary[];
  primaryArtistsText: string;
  downloadUrl: QualityUrl[];
  streamUrl: string;
  label?: string;
  copyright?: string;
}

export interface Album {
  id: string;
  name: string;
  year?: string;
  language?: string;
  songCount?: number;
  image: string;
  artists: ArtistSummary[];
  primaryArtistsText: string;
  songs: Song[];
}

export interface Artist {
  id: string;
  name: string;
  image: string;
  followerCount?: number;
  fanCount?: number;
  isVerified?: boolean;
  dominantLanguage?: string;
  dominantType?: string;
  topSongs: Song[];
  topAlbums: Album[];
  singles: Song[];
}

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  songCount?: number;
  language?: string;
  image: string;
  songs: Song[];
}

export interface UserPlaylist {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  songs: Song[];
  coverImage?: string;
}

export interface SearchResults {
  songs: Song[];
  albums: Album[];
  artists: Artist[];
  playlists: Playlist[];
}
