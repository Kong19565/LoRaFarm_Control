import { describe, it, expect, beforeEach } from 'vitest';
import { useFarmStore, SCENARIOS } from './useFarmStore';

describe('FarmStore', () => {
  beforeEach(() => {
    // Reset store state if needed, or just rely on initial state
    useFarmStore.setState({
      nodes: useFarmStore.getState().nodes.map(n => ({ ...n, pump: false, isAuto: true })),
      alarmState: null,
      messages: [],
    });
  });

  it('should toggle pump status correctly', () => {
    const nodeId = 1;
    useFarmStore.getState().togglePump(nodeId);
    expect(useFarmStore.getState().nodes.find(n => n.id === nodeId)?.pump).toBe(true);
    
    useFarmStore.getState().togglePump(nodeId);
    expect(useFarmStore.getState().nodes.find(n => n.id === nodeId)?.pump).toBe(false);
  });

  it('should trigger alarm and add system message to ALL', () => {
    const scenario = SCENARIOS[0]; // Fire
    useFarmStore.getState().triggerAlarm('A', scenario);
    
    const state = useFarmStore.getState();
    expect(state.alarmState?.origin).toBe('A');
    expect(state.alarmState?.scenario.id).toBe('fire');
    const lastMsg = state.messages[state.messages.length - 1];
    expect(lastMsg.text).toContain('SOS ALERT');
    expect(lastMsg.recipient).toBe('ALL');
  });

  it('should send private messages correctly', () => {
    const messageText = 'Secret Message';
    useFarmStore.getState().sendMessage('A', messageText, 'B');
    
    const messages = useFarmStore.getState().messages;
    const lastMsg = messages[messages.length - 1];
    expect(lastMsg.text).toBe(messageText);
    expect(lastMsg.sender).toBe('A');
    expect(lastMsg.recipient).toBe('B');
  });
});
