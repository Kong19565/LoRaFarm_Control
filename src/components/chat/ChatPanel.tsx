import React, { useState, useRef, useEffect } from 'react';
import { useFarmStore } from '@/store/useFarmStore';
import { Send, Delete, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface ChatPanelProps {
  deviceId: 'A' | 'B' | 'C' | 'D';
  initialRecipient?: 'A' | 'B' | 'C' | 'D' | 'ALL';
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ deviceId, initialRecipient = 'ALL' }) => {
  const { messages: allMessages, sendMessage } = useFarmStore();
  const [prevInitialRecipient, setPrevInitialRecipient] = useState(initialRecipient);
  const [activeRecipient, setActiveRecipient] = useState(initialRecipient);

  if (initialRecipient !== prevInitialRecipient) {
    setPrevInitialRecipient(initialRecipient);
    setActiveRecipient(initialRecipient);
  }
  
  // Filter messages for current device:
  // 1. If recipient is 'ALL' or 'SYS', everyone sees it
  // 2. If I am the sender, I see it
  // 3. If I am the recipient, I see it
  const visibleMessages = allMessages.filter(m => 
    m.recipient === 'ALL' || 
    m.sender === 'SYS' || 
    m.sender === deviceId || 
    m.recipient === deviceId
  );

  // Further filter based on active chat selection
  const filteredMessages = visibleMessages.filter(m => {
    if (activeRecipient === 'ALL') return m.recipient === 'ALL' || m.sender === 'SYS';
    // For specific P2P chat, show messages between me and the recipient
    return (m.sender === deviceId && m.recipient === activeRecipient) ||
           (m.sender === activeRecipient && m.recipient === deviceId);
  });

  const [inputText, setInputText] = useState('');
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 100);
    return () => clearTimeout(timer);
  }, [filteredMessages.length, isKeyboardOpen, activeRecipient]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    sendMessage(deviceId, inputText, activeRecipient);
    setInputText('');
  };

  const handleKeyPress = (k: string) => {
    if (k === 'BACKSPACE') setInputText(p => p.slice(0, -1));
    else if (k === 'SPACE') setInputText(p => p + ' ');
    else if (k === 'SEND') handleSend();
    else setInputText(p => p + k);
  };

  const recipients = ([
    { id: 'ALL', label: 'ทุกคน' },
    { id: 'A', label: 'เครื่อง A' },
    { id: 'B', label: 'เครื่อง B' },
    { id: 'C', label: 'เครื่อง C' },
    { id: 'D', label: 'เครื่อง D' }
  ] as const).filter(r => r.id !== deviceId);

  return (
    <div className="flex-1 bg-white flex flex-col relative overflow-hidden h-full">
      {/* Header & Contacts */}
      <div className="bg-white z-20 shrink-0 shadow-sm">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-[10px] font-black text-green-700 uppercase tracking-widest">ห้องแชทสื่อสาร</h2>
          <span className="text-[7px] font-bold text-slate-300 uppercase">ระบบปลอดภัย</span>
        </div>
        
        {/* Recipient Selector Tabs */}
        <div className="flex border-b border-slate-50 p-1 bg-slate-50/50">
          {recipients.map(r => (
            <button
              key={r.id}
              onClick={() => setActiveRecipient(r.id)}
              className={cn(
                "flex-1 py-2 text-[8px] font-black rounded-lg transition-all",
                activeRecipient === r.id ? "bg-white text-green-700 shadow-sm scale-[1.02]" : "text-slate-400 hover:text-slate-600"
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className={cn(
        "flex-1 overflow-y-auto p-4 flex flex-col gap-2 transition-all duration-300",
        isKeyboardOpen ? "pb-[20px]" : "pb-6"
      )}>
        {filteredMessages.map((m) => (
          <motion.div 
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            key={m.id} 
            className={cn("flex flex-col", m.sender === deviceId ? "items-end" : (m.sender === 'SYS' ? "items-center" : "items-start"))}
          >
            <div className={cn(
              "max-w-[85%] p-3 px-4 rounded-2xl text-[11px] font-medium mb-1 shadow-sm",
              m.sender === deviceId ? "bg-green-700 text-white rounded-br-none" : 
              (m.sender === 'SYS' ? "bg-slate-100 text-slate-400 italic text-[9px] rounded-full px-4 border-none shadow-none" : "bg-white text-slate-700 rounded-bl-none border border-slate-200")
            )}>
              {m.text}
            </div>
            <div className="flex items-center gap-1.5 px-1 mt-0.5">
              {m.recipient !== 'ALL' && m.sender !== 'SYS' && (
                <span className="text-[6px] font-black text-green-600 bg-green-50 px-1 rounded uppercase">
                  {m.sender === deviceId ? `ถึง ${m.recipient}` : `จาก ${m.sender}`}
                </span>
              )}
              <span className="text-[7px] text-slate-300 font-bold">{m.time}</span>
            </div>
          </motion.div>
        ))}
        {filteredMessages.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center opacity-20 py-20">
            <Send size={32} className="mb-2" />
            <p className="text-[9px] font-black uppercase tracking-widest">ยังไม่มีข้อความ</p>
          </div>
        )}
        <div ref={chatEndRef} className="h-4 w-full" />
      </div>

      {/* Input & Keyboard Area */}
      <div className="bg-white border-t border-slate-100 z-30 shrink-0 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
        {/* Input Bar */}
        <div className="p-3 flex gap-2 items-center">
          <button 
            onClick={() => setIsKeyboardOpen(true)} 
            className="flex-1 bg-slate-50 border border-slate-200 rounded-full px-4 py-2.5 text-[11px] min-h-[44px] flex items-center text-left text-slate-500 shadow-inner"
          >
            {inputText || <span className="text-slate-300">พิมพ์ข้อความ...</span>}
            {isKeyboardOpen && <span className="w-0.5 h-3.5 bg-green-500 animate-pulse ml-0.5"></span>}
          </button>
          <button 
            onClick={handleSend} 
            className="w-11 h-11 bg-green-600 text-white rounded-full flex items-center justify-center active:scale-90 transition-transform shadow-md"
          >
            <Send size={18} />
          </button>
        </div>

        {/* Animated Keyboard */}
        <AnimatePresence>
          {isKeyboardOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="bg-slate-200/98 backdrop-blur-md p-2 pb-16 flex flex-col gap-1.5 border-t border-slate-300 overflow-hidden"
            >
              <div className="flex justify-center gap-1 w-full">
                {['q','w','e','r','t','y','u','i','o','p'].map(k => (
                  <button key={k} onClick={() => handleKeyPress(k)} className="flex-1 h-11 bg-white rounded-lg shadow-sm text-xs font-bold uppercase active:bg-slate-100 border-b-2 border-slate-300">{k}</button>
                ))}
              </div>
              <div className="flex justify-center gap-1 w-full px-4">
                {['a','s','d','f','g','h','j','k','l'].map(k => (
                  <button key={k} onClick={() => handleKeyPress(k)} className="flex-1 h-11 bg-white rounded-lg shadow-sm text-xs font-bold uppercase active:bg-slate-100 border-b-2 border-slate-300">{k}</button>
                ))}
              </div>
              <div className="flex justify-center gap-1 w-full">
                <button onClick={() => setIsKeyboardOpen(false)} className="px-5 h-11 bg-slate-400 text-white rounded-lg shadow-sm flex items-center justify-center border-b-2 border-slate-500">
                  <ChevronDown size={20} />
                </button>
                {['z','x','c','v','b','n','m'].map(k => (
                  <button key={k} onClick={() => handleKeyPress(k)} className="flex-1 h-11 bg-white rounded-lg shadow-sm text-xs font-bold uppercase active:bg-slate-100 border-b-2 border-slate-300">{k}</button>
                ))}
                <button onClick={() => handleKeyPress('BACKSPACE')} className="px-5 h-11 bg-slate-400 text-white rounded-lg shadow-sm flex items-center justify-center border-b-2 border-slate-500">
                  <Delete size={20} />
                </button>
              </div>
              <div className="flex justify-center gap-1 w-full mt-1 px-1">
                <button onClick={() => handleKeyPress('SPACE')} className="flex-[3] h-11 bg-white rounded-lg shadow-sm text-[10px] font-bold text-slate-400 uppercase border-b-2 border-slate-300">เว้นวรรค</button>
                <button onClick={() => handleKeyPress('SEND')} className="flex-1 h-11 bg-green-600 text-white rounded-lg shadow-md text-xs font-black uppercase border-b-2 border-green-800">ส่ง</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
