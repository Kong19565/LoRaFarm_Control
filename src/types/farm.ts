export interface Scenario {
  id: 'fire' | 'intruder' | 'medical' | 'system';
  label: string;
  icon: string;
  color: string;
  gear: string;
  phone: string;
}

export interface FarmNode {
  id: number;
  name: string;
  x: number;
  y: number;
  moisture: number;
  temperature: number;
  humidity: number;
  battery: number;
  rssi: number;
  pump: boolean;
  isAuto: boolean;
}

export interface Controller {
  id: 'A' | 'B' | 'C' | 'D';
  name: string;
  x: number;
  y: number;
}

export interface AlarmState {
  origin: 'A' | 'B' | 'C' | 'D';
  scenario: Scenario;
}

export interface Message {
  id: number;
  sender: 'A' | 'B' | 'C' | 'D' | 'SYS';
  recipient: 'A' | 'B' | 'C' | 'D' | 'ALL';
  text: string;
  time: string;
}

export interface FarmState {
  isPowerOnA: boolean;
  isPowerOnB: boolean;
  isPowerOnC: boolean;
  isPowerOnD: boolean;
}

export type ViewType = 'map' | 'chat' | 'dashboard' | 'power';
