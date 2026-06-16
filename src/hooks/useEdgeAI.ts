import { useEffect, useRef } from 'react';
import { useFarmStore } from '@/store/useFarmStore';

/**
 * Skill 5: Edge AI Integration (Simulated)
 * This hook runs client-side logic to detect anomalies in sensor data with alarm throttling.
 */
export const useEdgeAI = () => {
  const { nodes, sendMessage } = useFarmStore();
  const lastWarnedTimesRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const now = Date.now();

    nodes.forEach(node => {
      let warningText = '';
      let warningKey = '';

      if (node.moisture < 20 && !node.pump) {
        warningText = `[EDGE-AI] Critical Moisture Level at ${node.name}`;
        warningKey = `${node.id}-moisture`;
      } else if (node.temperature > 40) {
        warningText = `[EDGE-AI] Extreme Heat Detected at ${node.name}: ${node.temperature}°C`;
        warningKey = `${node.id}-temperature`;
      } else if (node.battery < 15) {
        warningText = `[EDGE-AI] Low Battery Warning at ${node.name}: ${node.battery}%`;
        warningKey = `${node.id}-battery`;
      }

      if (warningText && warningKey) {
        const lastWarnedTime = lastWarnedTimesRef.current[warningKey] || 0;
        // Only trigger warning if we haven't warned about this specific node metric in the last 30 seconds
        if (now - lastWarnedTime > 30000) {
          sendMessage('SYS', warningText);
          lastWarnedTimesRef.current[warningKey] = now;
        }
      }
    });
  }, [nodes, sendMessage]);
};
