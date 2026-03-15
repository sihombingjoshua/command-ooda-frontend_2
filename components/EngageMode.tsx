import React, { useState, useEffect } from 'react';

interface Task {
  id: number;
  title: string;
  description: string | null;
  status: string;
}

interface EngageModeProps {
  task: Task;
  onAbort: () => void;
  onSuccess: (taskId: number) => Promise<void>;
}

export function EngageMode({ task, onAbort, onSuccess }: EngageModeProps) {
  // 25 minutes in seconds
  const INITIAL_TIME = 25 * 60;
  const [timeLeft, setTimeLeft] = useState(INITIAL_TIME);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleSuccess = async () => {
    setIsSubmitting(true);
    await onSuccess(task.id);
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black overflow-hidden font-mono">
      {/* Radar grid background effect */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,0,0.03)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none opacity-50"></div>
      <div className="absolute inset-0 radial-gradient(circle_at_center,transparent_0%,#000_100%) pointer-events-none"></div>

      {/* Live Badge */}
      <div className="absolute top-8 left-8 flex items-center space-x-3 pointer-events-none">
        <div className="w-4 h-4 rounded-full bg-red-600 animate-pulse shadow-[0_0_15px_rgba(220,38,38,0.8)]"></div>
        <span className="text-red-500 font-bold tracking-widest uppercase text-xl animate-pulse">Live Operation</span>
      </div>

      {/* Target Lock Corners Container */}
      <div className="relative w-full max-w-4xl p-16 flex flex-col items-center justify-center border border-green-900/30 bg-black/60 backdrop-blur-sm z-10 transition-all">
        {/* Massive Corner Crosshairs */}
        <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-l-4 border-green-500"></div>
        <div className="absolute top-0 right-0 w-16 h-16 border-t-4 border-r-4 border-green-500"></div>
        <div className="absolute bottom-0 left-0 w-16 h-16 border-b-4 border-l-4 border-green-500"></div>
        <div className="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 border-green-500"></div>

        {/* Central HUD Content */}
        <div className="text-center space-y-12">
          {/* Timer Display */}
          <div className="font-black text-[12rem] leading-none text-green-400 tracking-tighter drop-shadow-[0_0_35px_rgba(34,197,94,0.4)] relative">
            {formatTime(timeLeft)}
            {/* Scanline overlay over timer */}
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] pointer-events-none"></div>
          </div>

          {/* Mission Details */}
          <div className="space-y-4 max-w-3xl mx-auto">
            <h1 className="text-6xl font-black text-white uppercase tracking-widest drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">
              {task.title}
            </h1>
            <p className="text-xl text-green-500/80 font-mono tracking-widest uppercase">
              ID: TSK-{task.id} // SECURE PROTOCOL INITIATED
            </p>
            {task.description && (
              <p className="text-gray-400 text-lg mx-auto max-w-2xl mt-4 border-l-2 border-green-500/50 pl-4 text-left">
                {task.description}
              </p>
            )}
          </div>
        </div>

        {/* Tactical Action Controls */}
        <div className="flex space-x-12 mt-24">
          <button 
            onClick={onAbort}
            disabled={isSubmitting}
            className="px-12 py-6 border-2 border-red-600 text-red-500 text-2xl font-black uppercase tracking-widest hover:bg-red-950/40 hover:text-red-400 hover:shadow-[0_0_30px_rgba(220,38,38,0.3)] transition-all rounded-none disabled:opacity-50"
          >
            [ Abort Operation ]
          </button>
          
          <button 
            onClick={handleSuccess}
            disabled={isSubmitting}
            className="px-12 py-6 bg-green-500 text-black text-2xl font-black uppercase tracking-widest hover:bg-green-400 hover:shadow-[0_0_40px_rgba(34,197,94,0.6)] transition-all rounded-none disabled:opacity-50"
          >
            {isSubmitting ? "[ UPLOADING... ]" : "[ Mission Accomplished ]"}
          </button>
        </div>
      </div>
    </div>
  );
}
