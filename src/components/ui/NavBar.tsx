import React from 'react';
import { Map as MapIcon, MessageSquare, Database, Zap } from 'lucide-react';
import { ViewType } from '@/types/farm';
import { cn } from '@/lib/utils';

interface NavBarProps {
  currentView: ViewType;
  setView: (view: ViewType) => void;
  unreadCount?: number;
}

export const NavBar: React.FC<NavBarProps> = ({ currentView, setView, unreadCount = 0 }) => {
  return (
    <div className="bg-white border-t border-slate-100 p-2 flex justify-around z-40">
      <button 
        onClick={() => setView('map')} 
        className={cn(
          "flex flex-col items-center gap-1 px-3 py-1 rounded-2xl transition-all",
          currentView === 'map' ? "text-green-800 bg-green-50" : "text-slate-400"
        )}
      >
        <MapIcon size={18} />
        <span className="text-[7px] font-black uppercase">แผนที่</span>
      </button>

      <button 
        onClick={() => setView('chat')} 
        className={cn(
          "flex flex-col items-center gap-1 px-3 py-1 rounded-2xl transition-all relative",
          currentView === 'chat' ? "text-green-800 bg-green-50" : "text-slate-400"
        )}
      >
        <MessageSquare size={18} />
        <span className="text-[7px] font-black uppercase">พูดคุย</span>
        {unreadCount > 0 && (
          <div className="absolute top-0 right-2 bg-red-500 text-white text-[7px] font-black w-4 h-4 rounded-full flex items-center justify-center border-2 border-white shadow-sm animate-bounce">
            {unreadCount}
          </div>
        )}
      </button>

      <button 
        onClick={() => setView('dashboard')} 
        className={cn(
          "flex flex-col items-center gap-1 px-3 py-1 rounded-2xl transition-all",
          currentView === 'dashboard' ? "text-green-800 bg-green-50" : "text-slate-400"
        )}
      >
        <Database size={18} />
        <span className="text-[7px] font-black uppercase">ข้อมูล</span>
      </button>

      <button 
        onClick={() => setView('power')} 
        className={cn(
          "flex flex-col items-center gap-1 px-3 py-1 rounded-2xl transition-all",
          currentView === 'power' ? "text-green-800 bg-green-50" : "text-slate-400"
        )}
      >
        <Zap size={18} />
        <span className="text-[7px] font-black uppercase">พลังงาน</span>
      </button>
    </div>
  );
};
