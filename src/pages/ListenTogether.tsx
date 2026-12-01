import React from 'react';
import { Users, Radio } from 'lucide-react';

export const ListenTogether: React.FC = () => {
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F7F8]">
        Listen Together
      </h1>

      <div className="p-8 rounded-3xl bg-[#1B2429] border border-white/5 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-[#83D5F2]/15 text-[#83D5F2] flex items-center justify-center mx-auto">
          <Users className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-bold text-[#F5F7F8]">
          Real-Time Rooms Not Configured
        </h2>
        <p className="text-sm text-[#A5B0B7] leading-relaxed">
          Listen Together requires a real-time backend (such as Firebase Realtime
          Database) to synchronize room codes, participants, and playback
          timestamps. Backend setup was skipped for now.
        </p>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#242E34] text-xs text-[#A5B0B7]">
          <Radio className="w-4 h-4 text-[#83D5F2]" />
          <span>Ready to connect when Firebase credentials are added</span>
        </div>
      </div>
    </div>
  );
};
