import React from 'react';
import { Signal, Battery, Sun } from 'lucide-react';
import { useFarmStore } from '@/store/useFarmStore';
import { cn } from '@/lib/utils';

interface StatusBarProps {
  deviceId: 'A' | 'B' | 'C' | 'D';
}

export const StatusBar: React.FC<StatusBarProps> = ({ deviceId }) => {
  const store = useFarmStore();
  const battery = store[`battery${deviceId}` as keyof typeof store] as number;
  const solar = store[`solar${deviceId}` as keyof typeof store] as number;
  const powerMode = store[`powerMode${deviceId}` as keyof typeof store] as 'normal' | 'interval';
  const isPowerOn = store[`isPowerOn${deviceId}` as keyof typeof store] as boolean;

  const consumption = isPowerOn ? (powerMode === 'normal' ? 80 : 15) : 2; // mA
  const solarCurrent = Math.round(solar * 1.5); // Max solar current ~150mA at 100% irradiance
  const isCharging = solarCurrent > consumption;

  return (
    <div className="bg-gradient-to-b from-green-800 to-green-900 px-4 py-3 flex justify-between items-center z-50 shadow-md">
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
        <span className="text-[9px] font-bold text-white uppercase tracking-widest">สถานะเครื่อง {deviceId}</span>
        {powerMode === 'interval' && (
          <span className="text-[6px] font-black bg-green-700/80 border border-green-500 text-green-300 px-1 rounded uppercase tracking-wider scale-90">
            LOW POWER
          </span>
        )}
      </div>
      <div className="flex items-center gap-3 text-[9px] text-white/60">
        {solar > 0 && (
          <div className="flex items-center gap-0.5 text-orange-400">
            <Sun size={10} className={cn(isCharging && "animate-spin-slow")} />
            <span className="text-[7px] font-black">+{solarCurrent}mA</span>
          </div>
        )}
        <div className="flex items-center gap-1">
          <Battery size={10} className={cn(battery < 20 ? "text-red-400 animate-pulse" : "text-white/80")} />
          <span className="font-bold">{Math.round(battery)}%</span>
        </div>
        <div className="flex items-center gap-0.5">
          <Signal size={10} />
          <span>10:45</span>
        </div>
      </div>
    </div>
  );
};
