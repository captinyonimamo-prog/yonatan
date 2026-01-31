
import React, { useState, useEffect } from 'react';
import { geminiService } from '../services/geminiService';

const BrandLogo: React.FC = () => {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLogo = async () => {
      const storedLogo = localStorage.getItem('edup_logo');
      if (storedLogo) {
        setLogoUrl(storedLogo);
        setLoading(false);
      } else {
        const url = await geminiService.generateLogo();
        if (url) {
          setLogoUrl(url);
          localStorage.setItem('edup_logo', url);
        }
        setLoading(false);
      }
    };
    loadLogo();
  }, []);

  if (loading) {
    return (
      <div className="bg-fuchsia-600 w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg animate-pulse">
        <span className="text-xl font-black italic">P</span>
      </div>
    );
  }

  if (!logoUrl) {
    return (
      <div className="bg-fuchsia-600 w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg">
        <span className="text-xl font-black italic">P</span>
      </div>
    );
  }

  return (
    <div className="relative group cursor-pointer" title="AI Generated System Mark">
      <img 
        src={logoUrl} 
        alt="edu.p system logo" 
        className="w-10 h-10 rounded-xl object-cover shadow-[0_0_15px_rgba(232,121,249,0.3)] border border-white/10 group-hover:border-fuchsia-500 transition-all"
      />
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity flex items-center justify-center">
        <button 
          onClick={async (e) => {
            e.stopPropagation();
            setLoading(true);
            const url = await geminiService.generateLogo();
            if (url) {
              setLogoUrl(url);
              localStorage.setItem('edup_logo', url);
            }
            setLoading(false);
          }}
          className="text-[8px] font-black text-white uppercase bg-fuchsia-600/90 px-1 py-0.5 rounded shadow-lg"
        >
          SYNC
        </button>
      </div>
    </div>
  );
};

export default BrandLogo;
