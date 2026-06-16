'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useFarmStore, SCENARIOS } from '@/store/useFarmStore';
import { FarmNode, ViewType, Message } from '@/types/farm';
import { StatusBar } from './ui/StatusBar';
import { NavBar } from './ui/NavBar';
import { MapViewport } from './map/MapViewport';
import { DashboardPanel } from './dashboard/DashboardPanel';
import { ChatPanel } from './chat/ChatPanel';
import { PowerPanel } from './dashboard/PowerPanel';
import { EmergencyOverlay } from './ui/EmergencyOverlay';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Info, Truck, Droplet, Thermometer, CloudRain, Battery, Wifi } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DeviceScreenProps {
  deviceId: 'A' | 'B' | 'C' | 'D';
}

export const DeviceScreen: React.FC<DeviceScreenProps> = ({ deviceId }) => {
  const store = useFarmStore();
  const { 
    nodes, togglePump, toggleAuto, 
    alarmState, setAlarmState, 
    setPendingSOS, triggerAlarm,
    messages: allMessages, pendingSOS
  } = store;

  // Filter messages relevant to this device for notifications and overall unread count
  const messages = useMemo(() => allMessages.filter(m => 
    m.recipient === 'ALL' || 
    m.sender === 'SYS' || 
    m.sender === deviceId || 
    m.recipient === deviceId
  ), [allMessages, deviceId]);

  // Dynamically determine power state for the specific device ID
  const isPowerOn = store[`isPowerOn${deviceId}` as keyof typeof store] as boolean;

  const [currentView, setCurrentView] = useState<ViewType>('map');
  const [chatRecipient, setChatRecipient] = useState<'A' | 'B' | 'C' | 'D' | 'ALL'>('ALL');
  const [selectedNodeId, setSelectedNodeId] = useState<number | null>(null);
  const [zoomScale, setZoomScale] = useState(0.8);
  const [showToast, setShowToast] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [prevAlarmState, setPrevAlarmState] = useState(alarmState);
  const [showAlarmOverlay, setShowAlarmOverlay] = useState(false);

  if (alarmState !== prevAlarmState) {
    setPrevAlarmState(alarmState);
    if (alarmState && alarmState.origin !== deviceId) {
      setShowAlarmOverlay(true);
    } else {
      setShowAlarmOverlay(false);
    }
  }

  const scrollRef = useRef<HTMLDivElement>(null);
  const lastNotifiedMessageIdRef = useRef<number | null>(messages.length > 0 ? messages[messages.length - 1].id : null);

  // 1. Handle unread count reset when entering chat view
  useEffect(() => {
    if (currentView === 'chat') {
      const timer = setTimeout(() => {
        setUnreadCount(0);
        setShowToast(false);
        // Mark the current last message as "seen" so it doesn't notify when leaving chat
        if (messages.length > 0) {
          lastNotifiedMessageIdRef.current = messages[messages.length - 1].id;
        }
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [currentView, messages]);

  // 2. Toast auto-hide logic
  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => setShowToast(false), 3500);
      return () => clearTimeout(timer);
    }
  }, [showToast]);

  // 3. Message Listener for showing new message toasts
  useEffect(() => {
    const lastMsg = messages[messages.length - 1];
    if (!lastMsg) return;

    // Only notify if:
    // - It's a new message ID we haven't notified yet
    // - It's not from the current device and not a system message
    // - We are NOT currently in the chat view
    if (lastMsg.id !== lastNotifiedMessageIdRef.current) {
      if (lastMsg.sender !== deviceId && lastMsg.sender !== 'SYS' && currentView !== 'chat') {
        setTimeout(() => {
          setShowToast(true);
          setUnreadCount(c => c + 1);
        }, 0);
      }
      // Always update the ref so we don't process this ID again
      lastNotifiedMessageIdRef.current = lastMsg.id;
    }
  }, [messages, deviceId, currentView]);



  const focusNodeOnMap = (node: FarmNode) => {
    setZoomScale(1.0);
    setSelectedNodeId(node.id);
    setCurrentView('map');
    setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTo({
          left: node.x * 1.0 - scrollRef.current.clientWidth / 2,
          top: node.y * 1.0 - scrollRef.current.clientHeight / 2,
          behavior: 'smooth'
        });
      }
    }, 100);
  };

  const selectedNode = nodes.find(n => n.id === selectedNodeId);
  const lastIncomingMessage = useMemo(() => 
    [...messages].reverse().find(m => m.sender !== deviceId && m.sender !== 'SYS'),
    [messages, deviceId]
  ) as Message | undefined;

  return (
    <div className="device-screen flex flex-col font-sans select-none">
      {/* Notification Toast */}
      <AnimatePresence>
        {showToast && lastIncomingMessage && (
          <motion.div 
            initial={{ y: -70, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -70, opacity: 0, scale: 0.9 }}
            onClick={() => setCurrentView('chat')}
            className="absolute top-[60px] left-4 right-4 bg-white/95 backdrop-blur-md p-3 rounded-2xl flex items-center gap-3 shadow-[0_10px_30px_rgba(0,0,0,0.12)] border border-slate-100 z-[2000] cursor-pointer"
          >
            <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white shadow-md shrink-0">
              <span className="font-black text-xs">{lastIncomingMessage.sender}</span>
            </div>
            <div className="flex-1 overflow-hidden text-left">
              <p className="text-[10px] font-black text-slate-800 leading-tight uppercase tracking-widest">มีข้อความใหม่</p>
              <p className="text-[11px] text-slate-600 truncate font-medium">{lastIncomingMessage.text}</p>
            </div>
            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-300">
              <Bell size={10} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Emergency Overlays */}
      <AnimatePresence>
        {showAlarmOverlay && alarmState && (
          <EmergencyOverlay 
            alarmState={alarmState} 
            onClose={() => setShowAlarmOverlay(false)}
            onLocate={() => { setCurrentView('map'); setShowAlarmOverlay(false); }}
          />
        )}
      </AnimatePresence>

      {/* Top Emergency Banner */}
      <AnimatePresence>
        {alarmState && !showAlarmOverlay && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className={cn("absolute top-[48px] left-0 right-0 z-[60] p-3 flex items-center justify-between shadow-lg", alarmState.scenario.color)}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center animate-pulse">
                <Truck size={14} className="text-white" />
              </div>
              <div>
                <p className="text-[10px] font-black text-white leading-tight uppercase">
                  {alarmState.origin === deviceId ? "กำลังส่งความช่วยเหลือ" : `แจ้งเหตุ: ${alarmState.scenario.label}`}
                </p>
                <p className="text-[8px] text-white/70 font-bold">
                  {alarmState.origin === deviceId ? "ความช่วยเหลือมาแล้ว..." : `จากเครื่อง: ${alarmState.origin}`}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {alarmState.origin !== deviceId ? (
                <>
                  <button onClick={() => setShowAlarmOverlay(true)} className="bg-white/20 px-2 py-1.5 rounded-lg text-[7px] font-black text-white border border-white/10">รายละเอียด</button>
                  <button onClick={() => setCurrentView('map')} className="bg-white/20 px-2 py-1.5 rounded-lg text-[7px] font-black text-white border border-white/10">ดูแผนที่</button>
                </>
              ) : (
                <button onClick={() => setAlarmState(null)} className="bg-white text-red-600 px-2 py-1.5 rounded-lg text-[7px] font-black shadow-sm">ยกเลิก</button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SOS Trigger Selection */}
      <AnimatePresence>
        {pendingSOS === deviceId && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 z-[100] bg-slate-900/95 flex flex-col items-center justify-center p-6 text-center"
          >
            <h2 className="text-lg font-black text-red-500 mb-6 uppercase tracking-tighter">เลือกประเภทเหตุ</h2>
            <div className="grid grid-cols-2 gap-3 w-full mb-6">
              {SCENARIOS.map(s => (
                <button 
                  key={s.id} 
                  onClick={() => triggerAlarm(deviceId, s)} 
                  className="p-4 rounded-3xl bg-slate-800/50 border border-white/5 flex flex-col items-center gap-2 active:scale-95 transition-transform"
                >
                  <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg", s.color)}>
                    <div className="text-white"><Info size={20} /></div>
                  </div>
                  <div className="text-[10px] font-black text-white">{s.label}</div>
                </button>
              ))}
            </div>
            <button onClick={() => setPendingSOS(null)} className="text-slate-500 hover:text-white text-[9px] font-bold uppercase tracking-widest">ยกเลิก</button>
          </motion.div>
        )}
      </AnimatePresence>

      <StatusBar deviceId={deviceId} />

      <div className="flex-1 relative overflow-hidden flex flex-col bg-[#ecfdf5]">
        {/* Power Off Overlay */}
        <AnimatePresence>
          {!isPowerOn && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black z-[5000] flex flex-col items-center justify-center text-white/10"
            >
              <div className="w-16 h-1 bg-white/5 rounded-full mb-2"></div>
              <p className="text-[8px] font-bold tracking-widest uppercase">ปิดหน้าจอ</p>
            </motion.div>
          )}
        </AnimatePresence>

        {currentView === 'map' && (
          <MapViewport 
            deviceId={deviceId}
            onNodeSelect={(n) => setSelectedNodeId(n.id)} 
            onControllerSelect={(ctrl) => {
              setChatRecipient(ctrl.id);
              setCurrentView('chat');
            }}
            zoomScale={zoomScale} 
            setZoomScale={setZoomScale} 
            scrollRef={scrollRef} 
          />
        )}
        {currentView === 'dashboard' && (
          <DashboardPanel onFocusNode={focusNodeOnMap} />
        )}
        {currentView === 'chat' && (
          <ChatPanel deviceId={deviceId} initialRecipient={chatRecipient} />
        )}
        {currentView === 'power' && (
          <PowerPanel deviceId={deviceId} />
        )}
      </div>

      <NavBar currentView={currentView} setView={setCurrentView} unreadCount={unreadCount} />

      {/* Node Details Bottom Sheet */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div 
            initial={{ y: 300 }}
            animate={{ y: 0 }}
            exit={{ y: 300 }}
            className="absolute inset-x-0 bottom-0 bg-white rounded-t-[32px] p-6 shadow-[0_-20px_40px_rgba(0,0,0,0.1)] z-[1100] border-t border-slate-100"
          >
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest mb-1">{selectedNode.name}</h3>
                <span className={cn(
                  "text-[9px] font-bold px-2 py-0.5 rounded-full",
                  selectedNode.pump ? "bg-blue-50 text-blue-600" : "bg-green-50 text-green-600"
                )}>
                  {selectedNode.pump ? 'กำลังรดน้ำ' : 'สถานะปกติ'}
                </span>
              </div>
              <button 
                onClick={() => setSelectedNodeId(null)} 
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center active:scale-90"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-slate-50 rounded-3xl p-3 border border-slate-100 flex flex-col items-center justify-center">
                <div className="flex items-center gap-1.5 mb-1 text-green-700">
                  <Droplet size={10} />
                  <p className="text-[7px] font-black uppercase tracking-widest opacity-60">ดินชื้น</p>
                </div>
                <p className="text-xl font-black text-slate-800">{selectedNode.moisture}%</p>
              </div>

              <div className="bg-slate-50 rounded-3xl p-3 border border-slate-100 flex flex-col items-center justify-center">
                <div className="flex items-center gap-1.5 mb-1 text-orange-600">
                  <Thermometer size={10} />
                  <p className="text-[7px] font-black uppercase tracking-widest opacity-60">อุณหภูมิ</p>
                </div>
                <p className="text-xl font-black text-slate-800">{selectedNode.temperature}°C</p>
              </div>

              <div className="bg-slate-50 rounded-3xl p-3 border border-slate-100 flex flex-col items-center justify-center">
                <div className="flex items-center gap-1.5 mb-1 text-blue-500">
                  <CloudRain size={10} />
                  <p className="text-[7px] font-black uppercase tracking-widest opacity-60">อากาศชื้น</p>
                </div>
                <p className="text-xl font-black text-slate-800">{selectedNode.humidity}%</p>
              </div>

              <div className="bg-slate-50 rounded-3xl p-3 border border-slate-100 flex flex-col items-center justify-center">
                <div className="flex items-center gap-1.5 mb-1 text-slate-400">
                  <Wifi size={10} />
                  <p className="text-[7px] font-black uppercase tracking-widest opacity-60">สัญญาณ</p>
                </div>
                <p className="text-xl font-black text-slate-800">{selectedNode.rssi} dBm</p>
              </div>
            </div>

            <div className="flex gap-3 mb-6">
              <div className="flex-1 bg-slate-50 rounded-3xl p-4 border border-slate-100 flex items-center justify-between px-6">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center",
                    selectedNode.battery > 30 ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                  )}>
                    <Battery size={16} />
                  </div>
                  <div>
                    <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest">แบตเตอรี่</p>
                    <p className="text-xs font-black text-slate-800">{selectedNode.battery}%</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div>
                    <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest text-right">อัตโนมัติ</p>
                    <button 
                      onClick={() => toggleAuto(selectedNode.id)} 
                      className={cn(
                        "mt-1 px-3 py-1 rounded-lg text-[8px] font-black transition-all",
                        selectedNode.isAuto ? "bg-green-600 text-white shadow-md" : "bg-white text-slate-400 border border-slate-200"
                      )}
                    >
                      {selectedNode.isAuto ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <button 
              onClick={() => togglePump(selectedNode.id)} 
              disabled={selectedNode.isAuto}
              className={cn(
                "w-full py-4 rounded-2xl font-black text-[10px] tracking-widest shadow-lg transition-all flex items-center justify-center gap-2",
                selectedNode.isAuto ? "bg-slate-50 text-slate-200" : (selectedNode.pump ? "bg-blue-600 text-white" : "bg-white text-blue-600 border-2 border-blue-600")
              )}
            >
              <Droplet size={14} />
              {selectedNode.pump ? 'หยุดรดน้ำ' : 'เริ่มรดน้ำ'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
