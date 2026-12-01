import React from 'react';
import type { Album, Artist, Playlist } from '../types/music';

export const AlbumCard: React.FC<{
  album: Album;
  onClick: (album: Album) => void;
}> = ({ album, onClick }) => (
  <div
    onClick={() => onClick(album)}
    className="group w-40 sm:w-44 shrink-0 bg-[#1B2429] hover:bg-[#242E34] rounded-2xl p-3 transition-all cursor-pointer border border-white/5"
  >
    <div className="aspect-square rounded-xl overflow-hidden bg-[#11191D] mb-3">
      <img
        src={album.image}
        alt={album.name}
        loading="lazy"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
      />
    </div>
    <p className="text-sm font-semibold text-[#F5F7F8] truncate">{album.name}</p>
    <p className="text-xs text-[#A5B0B7] truncate mt-0.5">
      {album.primaryArtistsText} {album.year ? `• ${album.year}` : ''}
    </p>
  </div>
);

export const ArtistCard: React.FC<{
  artist: Artist;
  onClick: (artist: Artist) => void;
}> = ({ artist, onClick }) => (
  <div
    onClick={() => onClick(artist)}
    className="group w-36 sm:w-40 shrink-0 bg-[#1B2429] hover:bg-[#242E34] rounded-2xl p-3 transition-all cursor-pointer border border-white/5 text-center"
  >
    <div className="aspect-square rounded-full overflow-hidden bg-[#11191D] mb-3 mx-auto">
      <img
        src={artist.image}
        alt={artist.name}
        loading="lazy"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
      />
    </div>
    <p className="text-sm font-semibold text-[#F5F7F8] truncate">{artist.name}</p>
    <p className="text-xs text-[#A5B0B7] mt-0.5">Artist</p>
  </div>
);

export const PlaylistCard: React.FC<{
  playlist: Playlist;
  onClick: (playlist: Playlist) => void;
}> = ({ playlist, onClick }) => (
  <div
    onClick={() => onClick(playlist)}
    className="group w-40 sm:w-44 shrink-0 bg-[#1B2429] hover:bg-[#242E34] rounded-2xl p-3 transition-all cursor-pointer border border-white/5"
  >
    <div className="aspect-square rounded-xl overflow-hidden bg-[#11191D] mb-3">
      <img
        src={playlist.image}
        alt={playlist.name}
        loading="lazy"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
      />
    </div>
    <p className="text-sm font-semibold text-[#F5F7F8] truncate">
      {playlist.name}
    </p>
    <p className="text-xs text-[#A5B0B7] truncate mt-0.5">
      {playlist.songCount ? `${playlist.songCount} songs` : 'Playlist'}
    </p>
  </div>
);
