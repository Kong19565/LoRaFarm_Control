import { create } from 'zustand';
import { FarmNode, Controller, AlarmState, Message, Scenario } from '../types/farm';

export const SCENARIOS: Scenario[] = [
  { id: 'fire', label: 'ไฟไหม้', icon: 'Flame', color: 'bg-orange-600', gear: 'ถังดับเพลิง / หน้ากาก', phone: '199 (ดับเพลิง)' },
  { id: 'intruder', label: 'ผู้บุกรุก', icon: 'ShieldAlert', color: 'bg-red-800', gear: 'วิทยุสื่อสาร / กล้อง', phone: '191 (ตำรวจ)' },
  { id: 'medical', label: 'บาดเจ็บ', icon: 'Ambulance', color: 'bg-blue-600', gear: 'ชุดปฐมพยาบาล / เปล', phone: '1669 (กู้ชีพ)' },
  { id: 'system', label: 'ระบบล่ม', icon: 'AlertTriangle', color: 'bg-slate-700', gear: 'เครื่องมือช่าง / แล็ปท็อป', phone: 'แจ้งช่างเทคนิค' },
];

const INITIAL_NODES: FarmNode[] = [
  // Sector A (Top-Left)
  { id: 1, name: 'Node A1', x: 60, y: 60, moisture: 45, temperature: 28.5, humidity: 65, battery: 92, rssi: -85, pump: false, isAuto: true },
  { id: 2, name: 'Node A2', x: 150, y: 60, moisture: 52, temperature: 29.1, humidity: 62, battery: 88, rssi: -78, pump: false, isAuto: true },
  { id: 3, name: 'Node A3', x: 60, y: 150, moisture: 48, temperature: 28.8, humidity: 68, battery: 95, rssi: -92, pump: false, isAuto: true },
  
  // Sector B (Top-Right)
  { id: 7, name: 'Node B1', x: 550, y: 60, moisture: 65, temperature: 27.5, humidity: 75, battery: 98, rssi: -72, pump: false, isAuto: true },
  { id: 8, name: 'Node B2', x: 650, y: 60, moisture: 62, temperature: 27.8, humidity: 72, battery: 94, rssi: -75, pump: false, isAuto: true },
  { id: 9, name: 'Node B3', x: 600, y: 150, moisture: 68, temperature: 27.2, humidity: 78, battery: 96, rssi: -70, pump: false, isAuto: true },

  // Sector C (Bottom-Left) - NEW
  { id: 25, name: 'Node C1', x: 60, y: 550, moisture: 40, temperature: 30.5, humidity: 50, battery: 85, rssi: -88, pump: false, isAuto: true },
  { id: 26, name: 'Node C2', x: 150, y: 650, moisture: 35, temperature: 31.2, humidity: 48, battery: 80, rssi: -90, pump: false, isAuto: true },
  { id: 27, name: 'Node C3', x: 60, y: 650, moisture: 38, temperature: 30.8, humidity: 52, battery: 82, rssi: -85, pump: false, isAuto: true },

  // Sector D (Bottom-Right) - NEW
  { id: 28, name: 'Node D1', x: 550, y: 550, moisture: 55, temperature: 28.5, humidity: 60, battery: 90, rssi: -75, pump: false, isAuto: true },
  { id: 29, name: 'Node D2', x: 650, y: 550, moisture: 58, temperature: 28.2, humidity: 58, battery: 88, rssi: -78, pump: false, isAuto: true },
  { id: 30, name: 'Node D3', x: 600, y: 650, moisture: 50, temperature: 29.0, humidity: 62, battery: 85, rssi: -82, pump: false, isAuto: true },

  // Center & Fillers
  { id: 31, name: 'Node Center', x: 375, y: 375, moisture: 45, temperature: 29.5, humidity: 60, battery: 95, rssi: -65, pump: false, isAuto: true },
  { id: 32, name: 'Node E1', x: 375, y: 150, moisture: 42, temperature: 29.8, humidity: 58, battery: 88, rssi: -80, pump: false, isAuto: true },
  { id: 33, name: 'Node E2', x: 150, y: 375, moisture: 44, temperature: 30.1, humidity: 55, battery: 85, rssi: -82, pump: false, isAuto: true },
  { id: 34, name: 'Node E3', x: 600, y: 375, moisture: 46, temperature: 28.9, humidity: 63, battery: 90, rssi: -78, pump: false, isAuto: true },
  { id: 35, name: 'Node E4', x: 375, y: 600, moisture: 43, temperature: 29.2, humidity: 59, battery: 82, rssi: -84, pump: false, isAuto: true },
];

const INITIAL_CONTROLLERS: Controller[] = [
  { id: 'A', name: 'Gateway Alpha', x: 125, y: 125 },
  { id: 'B', name: 'Gateway Beta', x: 625, y: 125 },
  { id: 'C', name: 'Gateway Gamma', x: 125, y: 625 },
  { id: 'D', name: 'Gateway Delta', x: 625, y: 625 },
];

interface FarmState {
  nodes: FarmNode[];
  controllers: Controller[];
  alarmState: AlarmState | null;
  pendingSOS: 'A' | 'B' | 'C' | 'D' | null;
  messages: Message[];
  responderProgress: number;
  isPowerOnA: boolean;
  isPowerOnB: boolean;
  isPowerOnC: boolean;
  isPowerOnD: boolean;
  batteryA: number;
  batteryB: number;
  batteryC: number;
  batteryD: number;
  solarA: number;
  solarB: number;
  solarC: number;
  solarD: number;
  powerModeA: 'normal' | 'interval';
  powerModeB: 'normal' | 'interval';
  powerModeC: 'normal' | 'interval';
  powerModeD: 'normal' | 'interval';
  
  // Actions
  setNodes: (nodes: FarmNode[]) => void;
  togglePump: (id: number) => void;
  toggleAuto: (id: number) => void;
  setAlarmState: (alarm: AlarmState | null) => void;
  setPendingSOS: (id: 'A' | 'B' | 'C' | 'D' | null) => void;
  triggerAlarm: (origin: 'A' | 'B' | 'C' | 'D', scenario: Scenario) => void;
  sendMessage: (sender: 'A' | 'B' | 'C' | 'D' | 'SYS', text: string, recipient?: 'A' | 'B' | 'C' | 'D' | 'ALL') => void;
  updateResponderProgress: (progress: number) => void;
  togglePower: (deviceId: 'A' | 'B' | 'C' | 'D') => void;
  setSolarIrradiance: (deviceId: 'A' | 'B' | 'C' | 'D', value: number) => void;
  togglePowerMode: (deviceId: 'A' | 'B' | 'C' | 'D') => void;
}

const INITIAL_MESSAGES: Message[] = [{ id: 1, sender: 'SYS', recipient: 'ALL', text: 'เชื่อมต่อระบบเรียบร้อย', time: '10:00' }];

export const useFarmStore = create<FarmState>((set) => ({
  nodes: INITIAL_NODES,
  controllers: INITIAL_CONTROLLERS,
  alarmState: null,
  pendingSOS: null,
  messages: [...INITIAL_MESSAGES],
  responderProgress: 0,
  isPowerOnA: true,
  isPowerOnB: true,
  isPowerOnC: true,
  isPowerOnD: true,
  batteryA: 90,
  batteryB: 90,
  batteryC: 90,
  batteryD: 90,
  solarA: 50,
  solarB: 50,
  solarC: 50,
  solarD: 50,
  powerModeA: 'normal',
  powerModeB: 'normal',
  powerModeC: 'normal',
  powerModeD: 'normal',

  setNodes: (nodes) => set({ nodes }),
  togglePump: (id) => set((state) => ({
    nodes: state.nodes.map(n => n.id === id ? { ...n, pump: !n.pump } : n)
  })),
  toggleAuto: (id) => set((state) => ({
    nodes: state.nodes.map(n => n.id === id ? { ...n, isAuto: !n.isAuto } : n)
  })),
  setAlarmState: (alarmState) => set({ alarmState, responderProgress: 0 }),
  setPendingSOS: (pendingSOS) => set({ pendingSOS }),
  triggerAlarm: (origin, scenario) => set((state) => {
    const now = new Date();
    const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
    const newMsg: Message = { id: Date.now(), sender: 'SYS', recipient: 'ALL', text: `[SOS ALERT] แจ้งเหตุฉุกเฉิน: ${scenario.label} ที่ Hub ${origin}`, time };
    
    return {
      alarmState: { origin, scenario },
      pendingSOS: null,
      messages: [...state.messages, newMsg],
      responderProgress: 0
    };
  }),
  sendMessage: (sender, text, recipient = 'ALL') => set((state) => {
    const now = new Date();
    const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
    const newMsg: Message = { id: Date.now(), sender, recipient, text, time };
    
    return { messages: [...state.messages, newMsg] };
  }),
  updateResponderProgress: (responderProgress) => set({ responderProgress }),
  togglePower: (deviceId) => set((state) => ({
    [`isPowerOn${deviceId}`]: !state[`isPowerOn${deviceId}` as keyof FarmState]
  })),
  setSolarIrradiance: (deviceId, value) => set(() => ({
    [`solar${deviceId}`]: value
  })),
  togglePowerMode: (deviceId) => set((state) => ({
    [`powerMode${deviceId}`]: state[`powerMode${deviceId}` as keyof FarmState] === 'normal' ? 'interval' : 'normal'
  })),
}));

// Simulation Loop for Responder Progress and Telemetry
if (typeof window !== 'undefined') {
  setInterval(() => {
    const state = useFarmStore.getState();
    
    // 1. Responder progress animation
    if (state.alarmState && state.responderProgress < 1) {
      const nextProgress = Math.min(state.responderProgress + 0.005, 1);
      state.updateResponderProgress(nextProgress);
      
      // Auto-clear alarm when reached destination (simulation)
      if (nextProgress >= 1) {
        setTimeout(() => {
          useFarmStore.getState().setAlarmState(null);
          useFarmStore.getState().sendMessage('SYS', 'เจ้าหน้าที่ถึงจุดหมายแล้ว');
        }, 2000);
      }
    }

    // 2. Battery & Solar charging simulation for controllers (devices A, B, C, D)
    const devices: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
    const powerUpdates: Partial<FarmState> = {};
    
    devices.forEach(dev => {
      const isPowerOn = state[`isPowerOn${dev}` as keyof FarmState] as boolean;
      const powerMode = state[`powerMode${dev}` as keyof FarmState] as 'normal' | 'interval';
      const battery = state[`battery${dev}` as keyof FarmState] as number;
      const solar = state[`solar${dev}` as keyof FarmState] as number;
      
      // Calculate drainage
      let drainRate = 0;
      if (isPowerOn) {
        drainRate = powerMode === 'normal' ? 0.03 : 0.006; // Normal draws more, interval draws less
      } else {
        drainRate = 0.001; // Standby/Screen off draws very little
      }
      
      // Calculate charge from solar
      const chargeRate = (solar / 100) * 0.05; // Solar charge rate
      
      const newBattery = Math.min(Math.max(battery - drainRate + chargeRate, 0), 100);
      
      if (Math.abs(newBattery - battery) > 0.0001) {
        const key = `battery${dev}` as 'batteryA' | 'batteryB' | 'batteryC' | 'batteryD';
        powerUpdates[key] = Math.round(newBattery * 100) / 100;
      }
    });
    
    // 3. Node telemetry simulation (soil moisture, battery)
    const updatedNodes = state.nodes.map(node => {
      let nextMoisture = node.moisture;
      let nextBattery = node.battery;
      
      // Moisture logic
      if (node.pump) {
        nextMoisture = Math.min(nextMoisture + 0.5, 95);
        nextBattery = Math.max(nextBattery - 0.03, 0);
      } else {
        nextMoisture = Math.max(nextMoisture - 0.02, 10);
        nextBattery = Math.max(nextBattery - 0.005, 0);
      }

      // Auto-irrigation logic
      let nextPump = node.pump;
      if (node.isAuto) {
        if (nextMoisture < 30) {
          nextPump = true;
        } else if (nextMoisture > 70) {
          nextPump = false;
        }
      }
      
      return {
        ...node,
        moisture: Math.round(nextMoisture * 100) / 100,
        battery: Math.round(nextBattery * 100) / 100,
        pump: nextPump
      };
    });

    const nodesChanged = JSON.stringify(updatedNodes) !== JSON.stringify(state.nodes);
    
    if (Object.keys(powerUpdates).length > 0 || nodesChanged) {
      useFarmStore.setState(prev => ({
        ...powerUpdates,
        nodes: nodesChanged ? updatedNodes : prev.nodes
      }));
    }
  }, 100);
}
