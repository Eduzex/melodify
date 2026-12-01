import React from 'react';
import {
  Home,
  Search,
  Library,
  Disc3,
  Settings,
  Download,
  Users,
  Sparkles,
} from 'lucide-react';

export type NavRoute =
  | 'home'
  | 'search'
  | 'library'
  | 'moods'
  | 'downloads'
  | 'listen-together'
  | 'settings';

interface SidebarProps {
  activeRoute: string;
  onNavigate: (route: string) => void;
}

const NAV_ITEMS: { id: NavRoute; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
  { id: 'search', label: 'Search', icon: <Search className="w-5 h-5" /> },
  { id: 'library', label: 'Library', icon: <Library className="w-5 h-5" /> },
  { id: 'moods', label: 'Moods', icon: <Sparkles className="w-5 h-5" /> },
  { id: 'downloads', label: 'Downloads', icon: <Download className="w-5 h-5" /> },
  {
    id: 'listen-together',
    label: 'Listen Together',
    icon: <Users className="w-5 h-5" />,
  },
  { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeRoute, onNavigate }) => {
  return (
    <aside className="hidden md:flex flex-col w-60 shrink-0 bg-[#11191D] border-r border-white/5 h-screen sticky top-0 select-none">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="w-9 h-9 rounded-xl bg-[#83D5F2]/15 flex items-center justify-center text-[#83D5F2]">
          <Disc3 className="w-6 h-6 animate-spin" style={{ animationDuration: '8s' }} />
        </div>
        <span className="text-xl font-bold tracking-tight text-[#F5F7F8]">
          Melodify
        </span>
      </div>

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[#83D5F2]/15 text-[#83D5F2]'
                  : 'text-[#A5B0B7] hover:text-[#F5F7F8] hover:bg-[#1B2429]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 m-3 rounded-2xl bg-[#1B2429] border border-white/5">
        <p className="text-xs font-semibold text-[#F5F7F8]">Melodify Streaming</p>
        <p className="text-[11px] text-[#A5B0B7] mt-1">
          Powered by JioSaavn API
        </p>
      </div>
    </aside>
  );
};
