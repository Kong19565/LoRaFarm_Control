import React from 'react';
import { useFarmStore } from '@/store/useFarmStore';
import { FarmNode, Controller } from '@/types/farm';
import { Plus, Minus, Maximize, Droplet, Droplets, Router } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MapViewportProps {
  deviceId: 'A' | 'B' | 'C' | 'D';
  onNodeSelect: (node: FarmNode) => void;
  onControllerSelect?: (ctrl: Controller) => void;
  zoomScale: number;
  setZoomScale: (scale: number) => void;
  scrollRef: React.RefObject<HTMLDivElement | null>;
}

export const MapViewport: React.FC<MapViewportProps> = ({ deviceId, onNodeSelect, onControllerSelect, zoomScale, setZoomScale, scrollRef }) => {
  const { nodes, controllers, alarmState } = useFarmStore();

  const handleZoom = (delta: number) => setZoomScale(Math.min(Math.max(zoomScale + delta, 0.5), 1.5));

  return (
    <div className="flex-1 relative overflow-hidden bg-[#ecfdf5]">
      {/* Zoom Controls */}
      <div className="absolute bottom-6 right-4 flex flex-col gap-2 z-20">
        <button onClick={() => handleZoom(0.1)} className="w-10 h-10 bg-white shadow-xl rounded-2xl flex items-center justify-center text-slate-600 active:bg-slate-100 border border-slate-100"><Plus size={18} /></button>
        <button onClick={() => handleZoom(-0.1)} className="w-10 h-10 bg-white shadow-xl rounded-2xl flex items-center justify-center text-slate-600 active:bg-slate-100 border border-slate-100"><Minus size={18} /></button>
        <button onClick={() => setZoomScale(0.6)} className="w-10 h-10 bg-white shadow-xl rounded-2xl flex items-center justify-center text-slate-600 active:bg-slate-100 border border-slate-100"><Maximize size={16} /></button>
      </div>

      <div className="flex-1 h-full overflow-auto" ref={scrollRef}>
        <div 
          className="relative transition-transform duration-300 ease-out" 
          style={{ 
            width: '750px', 
            height: '750px', 
            transform: `scale(${zoomScale})`, 
            transformOrigin: 'top left' 
          }}
        >
          <svg width="750" height="750" className="absolute inset-0 shadow-2xl">
            <defs>
              <pattern id="tree-pattern" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="12" cy="12" r="4" fill="#064e3b" opacity="0.3" /><circle cx="12" cy="11" r="3" fill="#065f46" />
              </pattern>
              <pattern id="dense-forest" x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
                <circle cx="8" cy="8" r="5" fill="#064e3b" opacity="0.8" />
              </pattern>
              <pattern id="crop-rows" x="0" y="0" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="4" x2="8" y2="4" stroke="#166534" strokeWidth="1" opacity="0.2" />
              </pattern>
              <pattern id="dirt-texture" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                <rect width="100" height="100" fill="#fde68a" opacity="0.1" />
                <circle cx="10" cy="10" r="1" fill="#78350f" opacity="0.2" />
                <circle cx="50" cy="50" r="1.5" fill="#78350f" opacity="0.1" />
              </pattern>
              <pattern id="water-ripple" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M0 20 Q10 15 20 20 T40 20" fill="none" stroke="#bae6fd" strokeWidth="1" opacity="0.5" />
              </pattern>
              <radialGradient id="pond-grad"><stop offset="0%" stopColor="#0ea5e9" /><stop offset="100%" stopColor="#0369a1" /></radialGradient>
              <linearGradient id="river-grad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#0c4a6e" /><stop offset="50%" stopColor="#0ea5e9" /><stop offset="100%" stopColor="#0c4a6e" /></linearGradient>
              
              {/* Arrowhead Markers for Navigation Paths */}
              <marker id="arrowhead-fire" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#ea580c" />
              </marker>
              <marker id="arrowhead-intruder" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#991b1b" />
              </marker>
              <marker id="arrowhead-medical" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#2563eb" />
              </marker>
              <marker id="arrowhead-system" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#475569" />
              </marker>
            </defs>
            
            <rect width="750" height="750" fill="#fef3c7" />
            <rect width="750" height="750" fill="url(#dirt-texture)" />

            <path d="M0,0 L750,0 L750,750 L0,750 Z M50,50 L700,50 L700,700 L50,700 Z" fill="#064e3b" fillOpacity="0.2" />
            <rect width="750" height="80" fill="url(#dense-forest)" opacity="0.3" />
            <rect x="670" width="80" height="750" fill="url(#dense-forest)" opacity="0.3" />

            <path d="M720,0 Q760,200 710,375 T730,750" fill="none" stroke="url(#river-grad)" strokeWidth="40" opacity="0.8" />
            <path d="M720,0 Q760,200 710,375 T730,750" fill="none" stroke="url(#water-ripple)" strokeWidth="40" />

            <rect x="50" y="50" width="650" height="650" fill="none" stroke="#475569" strokeWidth="2" strokeDasharray="10,5" opacity="0.5" />

            <rect x="50" y="50" width="325" height="325" fill="#ecfdf5" rx="8" />
            <rect x="50" y="50" width="325" height="325" fill="url(#tree-pattern)" />
            
            <rect x="375" y="50" width="325" height="325" fill="#fffbeb" rx="8" />
            <g opacity="0.15">{Array.from({length: 12}).map((_, i) => (<rect key={i} x={395 + i*26} y="60" width="12" height="305" fill="#64748b" rx="2" />))}</g>
            
            <rect x="50" y="375" width="325" height="325" fill="#f0fdf4" rx="8" />
            <rect x="60" y="385" width="305" height="305" fill="url(#crop-rows)" />
            
            <rect x="375" y="375" width="325" height="325" fill="#f8fafc" rx="8" />
            <rect x="385" y="385" width="305" height="305" fill="url(#tree-pattern)" opacity="0.2" />
            
            <rect x="340" y="340" width="70" height="70" fill="#94a3b8" rx="4" />
            <rect x="345" y="345" width="30" height="20" fill="#475569" rx="2" />
            <rect x="380" y="345" width="25" height="25" fill="#1e293b" rx="1" />
            
            <path d="M375,50 L375,700 M50,375 L700,375" stroke="#7dd3fc" strokeWidth="4" fill="none" opacity="0.6" />
            <circle cx="375" cy="375" r="45" fill="url(#pond-grad)" stroke="#bae6fd" strokeWidth="4" />

            <g opacity="0.12">
              {controllers.map(ctrl => (
                <React.Fragment key={`range-${ctrl.id}`}>
                  <circle cx={ctrl.x} cy={ctrl.y} r={100} fill="#22c55e" />
                  <circle cx={ctrl.x} cy={ctrl.y} r={160} fill="#eab308" />
                  <circle cx={ctrl.x} cy={ctrl.y} r={220} fill="#ef4444" />
                </React.Fragment>
              ))}
            </g>

            <g opacity="0.9">
              <rect x="368" y="0" width="14" height="750" fill="#334155" />
              <line x1="375" y1="0" x2="375" y2="750" stroke="#f1f5f9" strokeWidth="0.8" strokeDasharray="8,8" />
              <rect x="0" y="368" width="750" height="14" fill="#334155" />
              <line x1="0" y1="375" x2="750" y2="375" stroke="#f1f5f9" strokeWidth="0.8" strokeDasharray="8,8" />
            </g>

            {alarmState && (
              <g>
                {(() => {
                  const originId = alarmState.origin;
                  const originCtrl = controllers.find(c => c.id === originId);
                  if (!originCtrl) return null;

                  // Determine which paths to draw based on current device screen context
                  const pathControllers = deviceId === originId
                    ? controllers.filter(c => c.id !== originId) // Origin shows all incoming paths
                    : controllers.filter(c => c.id === deviceId); // Responder shows only its own path to origin

                  return pathControllers.map(ctrl => {
                    const dx = originCtrl.x - ctrl.x;
                    const dy = originCtrl.y - ctrl.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
                    
                    // Space arrows every 45px, minimum 3 arrows
                    const numArrows = Math.max(3, Math.floor(dist / 45));
                    const arrows = [];
                    
                    // Offset the start and end by 35px to not overlap gateway circles
                    const startOffset = 35;
                    const endOffset = 35;
                    const activeDist = dist - startOffset - endOffset;
                    
                    for (let i = 0; i < numArrows; i++) {
                      const t = (dist > (startOffset + endOffset))
                        ? (startOffset + (activeDist * (i / (numArrows - 1)))) / dist
                        : (i + 0.5) / numArrows;
                        
                      const x = ctrl.x + dx * t;
                      const y = ctrl.y + dy * t;
                      
                      arrows.push({ x, y, delay: -((numArrows - 1 - i) * 0.15) });
                    }

                    return (
                      <g key={`path-${ctrl.id}`}>
                        {/* Semi-transparent guiding line */}
                        <line 
                          x1={ctrl.x} y1={ctrl.y} 
                          x2={originCtrl.x} y2={originCtrl.y} 
                          strokeWidth="2" 
                          opacity="0.25" 
                          className={cn(
                            alarmState.scenario.id === 'fire' ? 'stroke-orange-600' : 
                            (alarmState.scenario.id === 'intruder' ? 'stroke-red-900' : 
                             (alarmState.scenario.id === 'medical' ? 'stroke-blue-600' : 'stroke-slate-500'))
                          )}
                        />
                        
                        {/* Sequential blinking arrow markers */}
                        {arrows.map((arr, idx) => (
                          <g 
                            key={`arrow-${ctrl.id}-${idx}`} 
                            transform={`translate(${arr.x}, ${arr.y}) rotate(${angle})`}
                          >
                            <polygon 
                              points="-6,-4 4,0 -6,4" 
                              className={cn(
                                "animate-blink-seq origin-center",
                                alarmState.scenario.id === 'fire' ? 'fill-orange-600' : 
                                (alarmState.scenario.id === 'intruder' ? 'fill-red-800' : 
                                 (alarmState.scenario.id === 'medical' ? 'fill-blue-600' : 'fill-slate-500'))
                              )}
                              style={{ 
                                animationDelay: `${arr.delay}s`
                              }}
                            />
                          </g>
                        ))}
                      </g>
                    );
                  });
                })()}
              </g>
            )}
          </svg>

          {controllers.map(ctrl => (
            <div 
              key={ctrl.id} 
              className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-30 group" 
              style={{ left: ctrl.x, top: ctrl.y }}
              onClick={() => onControllerSelect?.(ctrl)}
            >
              <div className="absolute w-12 h-12 bg-blue-500/20 rounded-full pulse-blue -left-3.5 -top-3.5 group-hover:bg-blue-500/40 transition-colors"></div>
              <div className={cn(
                "w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all shadow-xl",
                ctrl.id === 'A' ? "bg-blue-600 border-blue-400" : "bg-white border-blue-600"
              )}>
                <Router size={14} className={ctrl.id === 'A' ? "text-white" : "text-blue-600"} />
              </div>
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-blue-900 text-white text-[7px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap font-bold uppercase tracking-widest pointer-events-none">
                {ctrl.name} (CHAT)
              </div>
            </div>
          ))}

          {nodes.map(node => (
            <div 
              key={node.id} 
              className="absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 hover:scale-110 transition-transform group" 
              style={{ left: node.x, top: node.y }} 
              onClick={() => onNodeSelect(node)}
            >
              {/* Signal Badge: Green/Yellow/Red dot based on RSSI strength */}
              <div className={cn(
                "absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border border-white shadow-sm z-10",
                node.rssi >= -75 ? "bg-green-500" : (node.rssi >= -85 ? "bg-yellow-500" : "bg-red-500")
              )} />
              
              <div className={cn(
                "w-6 h-6 rounded-xl flex items-center justify-center border-2 border-white shadow-lg transition-all",
                node.pump ? "bg-blue-500" : (node.moisture < 30 ? "bg-red-500 animate-pulse" : "bg-green-600")
              )}>
                {node.pump ? <Droplets size={12} className="text-white" /> : <Droplet size={12} className="text-white" />}
              </div>
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-sm px-1.5 py-0.5 rounded-md border border-slate-100 shadow-sm flex items-center">
                <span className="text-[7px] font-black text-slate-800 leading-none">{node.moisture}%</span>
              </div>
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900/90 text-white text-[6px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none font-bold uppercase tracking-widest">
                {node.name} ({node.rssi} dBm)
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
