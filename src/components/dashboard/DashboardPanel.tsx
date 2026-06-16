import React from 'react';
import { useFarmStore } from '@/store/useFarmStore';
import { FarmNode } from '@/types/farm';
import { Navigation } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardPanelProps {
  onFocusNode: (node: FarmNode) => void;
}

export const DashboardPanel: React.FC<DashboardPanelProps> = ({ onFocusNode }) => {
  const { nodes, togglePump, toggleAuto } = useFarmStore();

  const avgMoisture = Math.round(nodes.reduce((a, b) => a + b.moisture, 0) / nodes.length);
  const activePumps = nodes.filter(n => n.pump).length;

  return (
    <div className="flex-1 bg-slate-50 flex flex-col overflow-hidden">
      <div className="p-4 bg-white border-b border-slate-100 shrink-0 shadow-sm">
        <h2 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-3">ภาพรวมฟาร์ม</h2>
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-green-50 p-2 rounded-xl border border-green-100 text-center">
            <p className="text-[7px] font-bold text-green-600 uppercase">ดินชื้น (เฉลี่ย)</p>
            <p className="text-sm font-black text-green-700">{avgMoisture}%</p>
          </div>
          <div className="bg-blue-50 p-2 rounded-xl border border-blue-100 text-center">
            <p className="text-[7px] font-bold text-blue-600 uppercase">กำลังรดน้ำ</p>
            <p className="text-sm font-black text-blue-700">{activePumps}</p>
          </div>
          <div className="bg-slate-50 p-2 rounded-xl border border-slate-100 text-center">
            <p className="text-[7px] font-bold text-slate-400 uppercase">โหนดทั้งหมด</p>
            <p className="text-sm font-black text-slate-700">{nodes.length}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {nodes.map(node => (
          <div key={node.id} className="bg-white border border-slate-100 rounded-2xl p-3 shadow-sm transition-transform active:scale-[0.98]">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <div className={cn("w-2 h-2 rounded-full", node.moisture < 30 ? "bg-red-500 animate-pulse" : "bg-green-500")}></div>
                <p className="text-[10px] font-bold text-slate-800 leading-tight">{node.name}</p>
              </div>
              <p className={cn("text-[11px] font-black", node.moisture < 30 ? "text-red-500" : "text-green-700")}>{node.moisture}%</p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => toggleAuto(node.id)} 
                className={cn(
                  "flex-1 py-1.5 rounded-lg text-[8px] font-black border transition-all",
                  node.isAuto ? "bg-green-600 text-white border-green-600 shadow-sm" : "bg-white text-slate-400 border-slate-200"
                )}
              >
                อัตโนมัติ
              </button>
              <button 
                onClick={() => togglePump(node.id)} 
                disabled={node.isAuto}
                className={cn(
                  "flex-1 py-1.5 rounded-lg text-[8px] font-black border transition-all",
                  node.isAuto ? "bg-slate-50 text-slate-300 border-slate-100" : (node.pump ? "bg-blue-600 text-white border-blue-600 shadow-sm" : "bg-white text-blue-600 border-blue-200")
                )}
              >
                ปั๊มน้ำ
              </button>
              <button 
                onClick={() => onFocusNode(node)} 
                className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-[8px] font-black border border-slate-200 active:bg-slate-200"
              >
                <Navigation size={12} />
              </button>
            </div>
          </div>
        ))}
        <div className="h-4"></div>
      </div>
    </div>
  );
};
