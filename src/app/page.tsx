'use client';

import React from 'react';
import { useFarmStore } from '@/store/useFarmStore';
import { DeviceScreen } from '@/components/DeviceScreen';
import { cn } from '@/lib/utils';
import { useEdgeAI } from '@/hooks/useEdgeAI';
import { Power } from 'lucide-react';

export default function Home() {
  const { 
    alarmState, setPendingSOS, pendingSOS, 
    togglePower, 
    isPowerOnA, isPowerOnB, isPowerOnC, isPowerOnD 
  } = useFarmStore();

  // Integrate Edge AI
  useEdgeAI();

  const devices = [
    { id: 'A', name: 'ALPHA', sub: 'NORTH HUB', power: isPowerOnA, pos: 'left' },
    { id: 'B', name: 'BETA', sub: 'SOUTH FIELD', power: isPowerOnB, pos: 'right' },
    { id: 'C', name: 'GAMMA', sub: 'WEST PLOT', power: isPowerOnC, pos: 'left' },
    { id: 'D', name: 'DELTA', sub: 'EAST GARDEN', power: isPowerOnD, pos: 'right' }
  ] as const;

  return (
    <main className="min-h-screen bg-slate-900 overflow-x-auto overflow-y-hidden flex items-center justify-start lg:justify-center p-8">
      <div className="flex flex-nowrap gap-x-6 min-w-max">
        {devices.map((dev) => (
          <div key={dev.id} className="device-wrapper scale-[0.75] xl:scale-[0.85] transition-transform origin-center">
            <button 
              className={cn(
                "absolute top-1/2 -translate-y-[120px] w-10 h-10 rounded-full flex items-center justify-center border-4 border-slate-800 shadow-xl transition-all z-20 active:scale-90",
                dev.pos === 'left' ? "left-[-40px]" : "right-[-40px]",
                dev.power ? "bg-green-500 text-white shadow-[0_4px_0_#166534]" : "bg-slate-700 text-slate-400 shadow-[0_4px_0_#1e293b]"
              )}
              onClick={() => togglePower(dev.id as 'A' | 'B' | 'C' | 'D')}
            >
              <Power size={16} />
            </button>
            <button 
              className={cn(
                "sos-btn w-10 h-10 text-[9px]",
                dev.pos === 'left' ? "left-[-40px]" : "right-[-40px]",
                (alarmState?.origin === dev.id || pendingSOS === dev.id) && "active"
              )}
              onClick={() => setPendingSOS(dev.id as 'A' | 'B' | 'C' | 'D')}
            >
              SOS
            </button>
            <div className="device-label tracking-widest font-black text-[9px] mb-1 opacity-50">HUB {dev.name}</div>
            <DeviceScreen deviceId={dev.id as 'A' | 'B' | 'C' | 'D'} />
          </div>
        ))}
      </div>
    </main>
  );
}
