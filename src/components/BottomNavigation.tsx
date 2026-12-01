import React from 'react';
import { Home, Search, Library, Sparkles, Settings } from 'lucide-react';

interface BottomNavigationProps {
  activeRoute: string;
  onNavigate: (route: string) => void;
}

const MOBILE_NAV = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'moods', label: 'Moods', icon: Sparkles },
  { id: 'library', label: 'Library', icon: Library },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeRoute,
  onNavigate,
}) => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#11191D]/95 backdrop-blur-lg border-t border-white/5 px-2 py-1.5 flex items-center justify-around">
      {MOBILE_NAV.map((item) => {
        const Icon = item.icon;
        const isActive = activeRoute === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-colors ${
              isActive ? 'text-[#83D5F2]' : 'text-[#A5B0B7]'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
