import React from 'react';
import { Download, ShieldCheck } from 'lucide-react';

export const Downloads: React.FC = () => {
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F7F8]">
        Downloads
      </h1>

      <div className="p-8 rounded-3xl bg-[#1B2429] border border-white/5 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-[#83D5F2]/15 text-[#83D5F2] flex items-center justify-center mx-auto">
          <Download className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-bold text-[#F5F7F8]">
          Offline Downloads Not Available
        </h2>
        <p className="text-sm text-[#A5B0B7] leading-relaxed">
          Melodify streams music directly from the JioSaavn API. Permanent
          offline downloads of copyrighted audio are not permitted without
          explicit provider authorization.
        </p>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#242E34] text-xs text-[#83D5F2]">
          <ShieldCheck className="w-4 h-4" />
          <span>Your playlists & favorites are saved locally</span>
        </div>
      </div>
    </div>
  );
};
