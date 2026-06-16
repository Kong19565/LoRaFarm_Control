import React from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Flame, ShieldAlert, Ambulance, AlertTriangle, LocateFixed, Truck } from 'lucide-react';
import { AlarmState } from '@/types/farm';
import { cn } from '@/lib/utils';
import { useFarmStore } from '@/store/useFarmStore';

const iconMap = {
  fire: Flame,
  intruder: ShieldAlert,
  medical: Ambulance,
  system: AlertTriangle,
};

interface EmergencyOverlayProps {
  alarmState: AlarmState;
  onClose: () => void;
  onLocate: () => void;
}

export const EmergencyOverlay: React.FC<EmergencyOverlayProps> = ({ alarmState, onClose, onLocate }) => {
  const Icon = iconMap[alarmState.scenario.id] || AlertTriangle;
  const { responderProgress } = useFarmStore();

  const sectorName = alarmState.origin === 'A' ? 'สวนผลไม้' : 
                     alarmState.origin === 'B' ? 'โรงเรือน' : 
                     alarmState.origin === 'C' ? 'ทุ่งนา' : 'แปลงทดลอง';

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={cn("absolute inset-0 z-[1000] flex flex-col items-center justify-center text-white text-center backdrop-blur-md p-6", alarmState.scenario.color)}
    >
      <button 
        onClick={onClose} 
        className="absolute top-6 right-6 w-12 h-12 flex items-center justify-center text-white/40 hover:text-white transition-all z-[1010]"
      >
        <ChevronDown size={32} />
      </button>

      <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-white/20 px-4 py-1 rounded-full backdrop-blur-md whitespace-nowrap">
        <p className="text-[8px] font-black tracking-widest uppercase">แจ้งเหตุจากเครื่อง {alarmState.origin} ({sectorName})</p>
      </div>

      <motion.div
        animate={{ scale: [1, 1.2, 1], rotate: [0, 5, -5, 0] }}
        transition={{ repeat: Infinity, duration: 1 }}
        className="mb-4"
      >
        <Icon size={64} />
      </motion.div>

      <h2 className="text-2xl font-black mb-1">แจ้งเหตุฉุกเฉิน!</h2>
      <h3 className="text-lg font-bold mb-6">{alarmState.scenario.label}</h3>

      {/* Responder Progress Bar */}
      <div className="w-full max-w-xs bg-black/20 h-10 rounded-2xl p-1 mb-6 overflow-hidden border border-white/10 relative">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${responderProgress * 100}%` }}
          className="h-full bg-white/30 rounded-xl shadow-lg relative flex items-center justify-end px-2"
        >
          <Truck size={14} className="text-white animate-pulse" />
        </motion.div>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-[10px] font-black text-white uppercase tracking-widest">
            {responderProgress >= 1 ? 'ถึงที่เกิดเหตุแล้ว' : `ความคืบหน้า: ${Math.round(responderProgress * 100)}%`}
          </span>
        </div>
      </div>

      <div className="bg-white/10 p-4 rounded-3xl mb-6 w-full border border-white/20 text-center">
        <p className="text-[8px] font-black uppercase tracking-widest opacity-60 mb-1">เตรียมอุปกรณ์:</p>
        <p className="text-[11px] font-bold mb-3">{alarmState.scenario.gear}</p>
        <div className="h-px bg-white/10 mb-3"></div>
        <p className="text-[8px] font-black uppercase tracking-widest opacity-60 mb-1">เบอร์โทรฉุกเฉิน:</p>
        <span className="text-sm font-black">{alarmState.scenario.phone}</span>
      </div>

      <button 
        onClick={onLocate}
        className="bg-white text-slate-900 px-10 py-3 rounded-full font-black text-[10px] shadow-2xl active:scale-95 transition-transform mb-4 flex items-center gap-2"
      >
        <LocateFixed size={14} />
        ดูบนแผนที่
      </button>

      <button 
        onClick={onClose}
        className="text-white/40 text-[9px] font-bold uppercase tracking-widest hover:text-white transition-colors"
      >
        ปิดหน้าต่างนี้
      </button>
    </motion.div>
  );
};
