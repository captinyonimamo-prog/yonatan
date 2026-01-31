
import React, { useState, useRef, useEffect } from 'react';
import { Message, Grade, Language } from '../types';
import { geminiService } from '../services/geminiService';

interface Props { grade: Grade; language: Language; }
interface GroundedMessage extends Message {
  links?: { uri: string; title: string }[];
}

const ChatAssistant: React.FC<Props> = ({ grade, language }) => {
  const [messages, setMessages] = useState<GroundedMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const g = parseInt(grade);
    let initialText = "";
    
    if (language === 'en') {
      if (g <= 3) initialText = `Hi there! I'm your **Grade ${grade} Buddy**! I was built by **Yonatan Mamo**. Ask me anything about the stars! 🌟`;
      else if (g <= 6) initialText = `Welcome, Explorer! **edu.p** Intelligence active for **Grade ${grade}**. What cosmic mysteries shall we solve? 🔍`;
      else initialText = `Intelligence Protocol **edu.p** online for **Grade ${grade}**. I am your dedicated Mentor, developed by **Yonatan Mamo**. How shall we begin? 🏛️`;
    } else {
      if (g <= 3) initialText = `ሰላም! እኔ የ**ክፍል ${grade} ጓደኛህ** ነኝ! በ**ዮናታን ማሞ** ነው የተሰራሁት። ስለ ከዋክብት የፈለግከውን ጠይቀኝ! 🌟`;
      else if (g <= 6) initialText = `እንኳን ደህና መጣህ አሳሽ! **edu.p** ለ**ክፍል ${grade}** ዝግጁ ነው። ምን ዓይነት የጠፈር ምስጢሮችን እንፈታለን? 🔍`;
      else initialText = `የ**edu.p** መረጃ ማዕከል ለ**ክፍል ${grade}** ክፍት ነው። እኔ በ**ዮናታን ማሞ** የተሰራሁ መካሪህ ነኝ። በምን እንጀምር? 🏛️`;
    }

    setMessages([{ id: '1', role: 'assistant', content: initialText, timestamp: new Date(), links: [] }]);
  }, [grade, language]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: GroundedMessage = { id: Date.now().toString(), role: 'user', content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const history = messages.slice(-6).map(m => ({
      role: m.role === 'user' ? 'user' as const : 'model' as const,
      parts: [{ text: m.content }]
    }));

    const response = await geminiService.getChatResponse(input, grade, language, history);
    setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'assistant', content: response.text, timestamp: new Date(), links: response.links }]);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-full glass rounded-[3rem] border border-white/5 overflow-hidden shadow-2xl max-w-5xl mx-auto w-full">
      <div className="px-10 py-5 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
        <div className="flex items-center space-x-3">
           <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
           <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500">{language === 'en' ? `Learning Node [G${grade}]` : `የመማሪያ ማዕከል [ክፍል ${grade}]`}</span>
        </div>
        <span className="text-[9px] mono text-slate-600 font-bold uppercase tracking-widest text-right">Architect: Yonatan Mamo</span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-[2.5rem] px-8 py-6 shadow-2xl ${msg.role === 'user' ? 'bg-emerald-600/10 border border-emerald-500/20 text-white rounded-tr-none' : 'bg-white/[0.03] border border-white/5 text-slate-200 rounded-tl-none'}`}>
              <div className="text-base prose prose-invert max-w-none leading-relaxed">
                <div dangerouslySetInnerHTML={{ __html: msg.content.replace(/\*\*(.*?)\*\*/g, '<strong class="text-emerald-400 font-bold">$1</strong>').replace(/\n/g, '<br />') }} />
              </div>
              {msg.links && msg.links.length > 0 && (
                <div className="mt-6 pt-6 border-t border-white/5">
                  <div className="flex flex-wrap gap-2">
                    {msg.links.map((link, idx) => <a key={idx} href={link.uri} target="_blank" rel="noopener noreferrer" className="text-[11px] bg-white/[0.05] border border-white/5 px-4 py-2 rounded-xl text-slate-400 hover:text-white truncate max-w-[200px]">{link.title}</a>)}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/[0.03] border border-white/10 rounded-[2.5rem] px-8 py-6 flex flex-col space-y-3">
              <div className="flex space-x-1.5 animate-pulse"><div className="w-2 h-2 bg-emerald-500 rounded-full"></div><div className="w-2 h-2 bg-emerald-500 rounded-full"></div><div className="w-2 h-2 bg-emerald-500 rounded-full"></div></div>
              <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">{language === 'en' ? 'Thinking...' : 'በማሰብ ላይ...'}</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-8 bg-black/40 border-t border-white/5">
        <form onSubmit={handleSubmit} className="flex space-x-4 max-w-4xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={language === 'en' ? "Ask me a question!" : "ጥያቄዎን ይጠይቁ..."}
            className="flex-1 bg-white/[0.04] px-8 py-5 rounded-2xl border border-white/5 focus:outline-none focus:border-emerald-500/40 text-white transition-all"
          />
          <button type="submit" disabled={isLoading} className="bg-emerald-600 text-white px-10 rounded-2xl font-black uppercase text-[11px] tracking-widest hover:bg-emerald-500 disabled:opacity-50 shadow-xl transition-all">
            {language === 'en' ? 'Send' : 'ላክ'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatAssistant;
