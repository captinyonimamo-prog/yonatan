
import React, { useState, useRef, useEffect } from 'react';
import { Message, Grade, Language } from '../types';
import { geminiService } from '../services/geminiService';

interface Props { onXP: (amount: number) => void; grade: Grade; language: Language; }

const GameMaster: React.FC<Props> = ({ onXP, grade, language }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const greeting = language === 'en' 
      ? `Grade ${grade} simulation is live. I am your **Architect**, developed by Yonatan Mamo. What knowledge do you seek today?`
      : `የክፍል ${grade} ስልጠና ተጀምሯል። እኔ በዮናታን ማሞ የተሰራሁት **ንድፍ አውጪህ** ነኝ። ዛሬ ምን ዓይነት እውቀት ማግኘት ትፈልጋለህ?`;
      
    setMessages([{ id: '1', role: 'assistant', content: greeting, timestamp: new Date() }]);
  }, [grade, language]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const history = messages.slice(-10).map(m => ({
      role: m.role === 'user' ? 'user' as const : 'model' as const,
      parts: [{ text: m.content }]
    }));

    const response = await geminiService.getGameMasterResponse(input, grade, language, history);
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: response, timestamp: new Date() }]);
    setIsLoading(false);
    onXP(50);
  };

  return (
    <div className="flex flex-col h-full glass rounded-[2.5rem] overflow-hidden shadow-2xl border-white/10">
      <div className="px-8 py-4 border-b border-white/10 flex justify-between items-center bg-black/20">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_#10b981]"></div>
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 italic">
            {language === 'en' ? `Core Protocol: Architect [G${grade}]` : `ንድፍ አውጪ [ክፍል ${grade}]`}
          </span>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-[1.8rem] px-6 py-4 shadow-lg ${msg.role === 'user' ? 'bg-emerald-600/20 border border-emerald-500/30 text-white rounded-tr-none' : 'bg-white/5 border border-white/10 text-slate-200 rounded-tl-none'}`}>
              <div className="text-sm leading-relaxed prose prose-invert max-w-none">
                <div dangerouslySetInnerHTML={{ __html: msg.content.replace(/\*\*(.*?)\*\*/g, '<strong class="text-emerald-400 font-bold">$1</strong>').replace(/\n/g, '<br />') }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-6 bg-black/40 border-t border-white/10">
        <form onSubmit={handleSubmit} className="flex items-center space-x-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={language === 'en' ? "Input command..." : "ትዕዛዝ ያስገቡ..."}
            className="flex-1 bg-white/5 px-6 py-4 rounded-2xl border border-white/5 focus:outline-none focus:border-emerald-500/50 text-white text-sm"
          />
          <button type="submit" disabled={isLoading} className="bg-emerald-600 hover:bg-emerald-500 text-white w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-xl disabled:opacity-30">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 7l5 5m0 0l-5 5m5-5H6"></path></svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default GameMaster;
