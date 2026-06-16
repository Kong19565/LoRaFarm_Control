import React from 'react';
import { useFarmStore } from '@/store/useFarmStore';
import { Sun, Battery, Zap, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PowerPanelProps {
  deviceId: 'A' | 'B' | 'C' | 'D';
}

export const PowerPanel: React.FC<PowerPanelProps> = ({ deviceId }) => {
  const store = useFarmStore();
  const battery = store[`battery${deviceId}` as keyof typeof store] as number;
  const solar = store[`solar${deviceId}` as keyof typeof store] as number;
  const powerMode = store[`powerMode${deviceId}` as keyof typeof store] as 'normal' | 'interval';
  const isPowerOn = store[`isPowerOn${deviceId}` as keyof typeof store] as boolean;
  
  const { setSolarIrradiance, togglePowerMode } = store;

  // Derived telemetry metrics
  const voltage = (3.5 + 0.7 * (battery / 100)).toFixed(2);
  const consumption = isPowerOn ? (powerMode === 'normal' ? 80 : 15) : 2; // mA
  const solarCurrent = Math.round(solar * 1.5); // Max solar current ~150mA at 100% irradiance
  const netCurrent = solarCurrent - consumption; // mA

  // Time remaining estimation (Battery capacity is 4000mAh)
  const totalCapacity = 4000; // mAh
  const currentCapacity = totalCapacity * (battery / 100);
  
  let timeText = '';
  if (netCurrent > 0) {
    const hoursToFull = (totalCapacity - currentCapacity) / netCurrent;
    timeText = hoursToFull < 0.1 ? 'เต็มแล้ว' : `ชาร์จเต็มใน ~${hoursToFull.toFixed(1)} ชม.`;
  } else if (netCurrent < 0) {
    const hoursToEmpty = currentCapacity / Math.abs(netCurrent);
    timeText = `ใช้งานได้อีก ~${hoursToEmpty.toFixed(1)} ชม.`;
  } else {
    timeText = 'พลังงานคงที่ (Net 0mA)';
  }

  return (
    <div className="flex-1 bg-slate-50 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-4 bg-white border-b border-slate-100 shrink-0 shadow-sm">
        <h2 className="text-xs font-black text-slate-800 uppercase tracking-widest">การบริหารพลังงานและโซลาร์</h2>
        <p className="text-[8px] font-bold text-slate-400 mt-0.5 uppercase">LoRaFarm Low-Power Telemetry</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Battery Capacity Card */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm flex flex-col relative overflow-hidden">
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="text-[7px] font-black text-slate-400 uppercase tracking-wider">แบตเตอรี่เครื่องพกพา</span>
              <h3 className="text-2xl font-black text-slate-800 mt-1">{battery}%</h3>
            </div>
            <div className={cn(
              "w-10 h-10 rounded-2xl flex items-center justify-center shadow-md",
              netCurrent > 0 ? "bg-green-100 text-green-600 animate-pulse" : "bg-slate-100 text-slate-600"
            )}>
              {netCurrent > 0 ? <Zap size={18} /> : <Battery size={18} />}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
              <p className="text-[7px] font-black text-slate-400 uppercase">แรงดันแบตเตอรี่</p>
              <p className="text-sm font-black text-slate-700 mt-1">{voltage} V</p>
            </div>
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
              <p className="text-[7px] font-black text-slate-400 uppercase">กระแสไฟฟ้าสุทธิ</p>
              <p className={cn(
                "text-sm font-black mt-1",
                netCurrent >= 0 ? "text-green-600" : "text-orange-600"
              )}>
                {netCurrent >= 0 ? `+${netCurrent}` : netCurrent} mA
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-1 text-[9px] font-bold text-slate-500">
            <AlertCircle size={12} className="text-blue-500 shrink-0" />
            <p>{timeText}</p>
          </div>
        </div>

        {/* Solar Charger Controller Card */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <div>
              <span className="text-[7px] font-black text-slate-400 uppercase tracking-wider">แผงโซลาร์เซลล์ (Solar Panel)</span>
              <h3 className="text-xs font-black text-slate-800 mt-0.5">จำลองความเข้มแสงอาทิตย์</h3>
            </div>
            <div className="text-orange-500 bg-orange-50 w-8 h-8 rounded-full flex items-center justify-center">
              <Sun size={16} />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between text-[9px] font-black text-slate-500">
              <span>ความเข้มแสง: {solar}%</span>
              <span>กระแสที่ชาร์จ: +{solarCurrent} mA</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={solar} 
              onChange={(e) => setSolarIrradiance(deviceId, parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-500"
            />
            <div className="flex justify-between text-[7px] text-slate-400 font-bold uppercase">
              <span>0% (ร่ม/กลางคืน)</span>
              <span>50% (ครึ้ม)</span>
              <span>100% (แดดจัด)</span>
            </div>
          </div>
        </div>

        {/* Energy Saving Toggle Mode */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="text-[7px] font-black text-slate-400 uppercase tracking-wider">โหมดประหยัดพลังงาน (Power Mode)</span>
              <p className="text-[8px] text-slate-400 mt-0.5 font-bold uppercase">ปรับรอบการส่งสัญญาณ LoRa</p>
            </div>
            <button 
              onClick={() => togglePowerMode(deviceId)}
              className={cn(
                "px-4 py-2 rounded-2xl text-[9px] font-black transition-all shadow-md active:scale-95",
                powerMode === 'interval' 
                  ? "bg-green-600 text-white" 
                  : "bg-white text-slate-500 border border-slate-200"
              )}
            >
              {powerMode === 'interval' ? 'เปิดประหยัดพลังงาน' : 'ปิดประหยัดพลังงาน'}
            </button>
          </div>

          {/* Mode Comparison Stat */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col gap-2.5">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className={cn("w-2 h-2 rounded-full", powerMode === 'normal' ? "bg-orange-500 animate-pulse" : "bg-slate-300")}></div>
                <span className="text-[9px] font-bold text-slate-600">โหมดปกติ (Normal: 3s interval)</span>
              </div>
              <span className="text-[9px] font-black text-slate-700">~80 mA (กินไฟสูง)</span>
            </div>

            <div className="h-px bg-slate-200/50"></div>

            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className={cn("w-2 h-2 rounded-full", powerMode === 'interval' ? "bg-green-500 animate-pulse" : "bg-slate-300")}></div>
                <span className="text-[9px] font-bold text-slate-600">ประหยัดพลังงาน (Interval: 20s)</span>
              </div>
              <span className="text-[9px] font-black text-green-600">~15 mA (กินไฟต่ำสุด)</span>
            </div>
          </div>

          <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-2xl flex gap-2">
            <div className="text-blue-500 shrink-0"><AlertCircle size={14} /></div>
            <p className="text-[8px] font-bold text-blue-700 leading-normal">
              * การเปลี่ยนเป็นโหมดประหยัดพลังงาน จะปรับเปลี่ยน Duty Cycle การรับ-ส่งข้อมูล LoRa ให้ส่งข้อมูลเป็นรอบเวลาที่นานขึ้น ช่วยถนอมอายุแบตเตอรี่ได้สูงสุดถึง 5 เท่า
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
