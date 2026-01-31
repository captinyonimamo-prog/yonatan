
import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { Grade } from '../types';

interface Props {
  onXP: (amount: number) => void;
  onClose: () => void;
  grade: Grade;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const NeuralLink: React.FC<Props> = ({ onXP, onClose, grade }) => {
  const [status, setStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const sessionRef = useRef<any>(null);
  const audioContextsRef = useRef<{ input: AudioContext; output: AudioContext } | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);

  const initLive = async () => {
    setStatus('connecting');
    setErrorMessage(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      await inputCtx.resume();
      await outputCtx.resume();
      audioContextsRef.current = { input: inputCtx, output: outputCtx };

      let stream: MediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setStatus('connected');
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) int16[i] = inputData[i] * 32768;
              const pcmBlob = { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              setIsSpeaking(true);
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), outputCtx, 24000, 1);
              const source = outputCtx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputCtx.destination);
              source.addEventListener('ended', () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0) setIsSpeaking(false);
              });
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
              onXP(10);
            }
            if (message.serverContent?.interrupted) {
              for (const source of sourcesRef.current) try { source.stop(); } catch(e) {}
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setIsSpeaking(false);
            }
          },
          onerror: (e) => {
            setStatus('error');
            setErrorMessage("Vocal frequency sync lost. Neural pathway collapsed.");
          },
          onclose: () => setStatus(prev => prev === 'error' ? 'error' : 'idle'),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
          systemInstruction: `You are the Intelligence Architect of 'edu p', developed by Yonatan Mamo. Currently speaking to a Grade ${grade} student. Be professional and futuristic. Focus on providing Grade ${grade} insights.`,
        },
      });
      sessionRef.current = await sessionPromise;
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(err.message || "Uplink synchronization failure.");
    }
  };

  return (
    <div className="flex flex-col h-full items-center justify-center max-w-2xl mx-auto space-y-16 py-10">
      <div className="text-center">
        <h2 className="text-5xl font-black text-white italic tracking-tighter mb-4">Neural Connection</h2>
        <div className="flex items-center justify-center space-x-3">
          <span className={`h-2.5 w-2.5 rounded-full ${status === 'connected' ? 'bg-emerald-500 shadow-[0_0_15px_#10b981]' : status === 'error' ? 'bg-rose-500 shadow-[0_0_15px_#f43f5e]' : 'bg-slate-700 animate-pulse'}`}></span>
          <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">
            {status === 'connected' ? `G${grade} High-Bandwidth` : status === 'error' ? 'Sync Terminated' : status === 'connecting' ? 'Initiating Link...' : 'Encryption Ready'}
          </span>
        </div>
      </div>

      <div className="relative flex items-center justify-center w-80 h-80">
        <div className={`absolute inset-0 rounded-full border border-emerald-500/10 animate-ping duration-[3000ms] ${status === 'connected' ? 'opacity-100' : 'opacity-0'}`}></div>
        <div className={`w-56 h-56 rounded-full glass flex items-center justify-center relative z-10 border transition-all duration-700 ${isSpeaking ? 'border-emerald-500 shadow-[0_0_80px_rgba(16,185,129,0.3)]' : 'border-white/10'}`}>
          {status === 'error' ? (
            <span className="text-5xl">⚠️</span>
          ) : status === 'idle' ? (
            <button onClick={initLive} className="w-full h-full flex flex-col items-center justify-center group">
              <div className="w-20 h-20 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-emerald-500 group-hover:text-black transition-all">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500">Establish Link</span>
            </button>
          ) : (
            <div className="flex space-x-1.5 items-end h-16">
              {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                <div key={i} className={`w-2.5 rounded-full bg-emerald-500 transition-all duration-150 ${isSpeaking ? 'opacity-100' : 'h-2 opacity-20'}`} style={{ height: isSpeaking ? `${Math.random() * 60 + 10}px` : '8px' }}></div>
              ))}
            </div>
          )}
        </div>
      </div>

      <button onClick={onClose} className="text-slate-700 hover:text-white text-[10px] font-black uppercase tracking-[0.5em] transition-all border-b border-transparent hover:border-white/20 pb-1">Return to Center</button>
    </div>
  );
};

export default NeuralLink;
