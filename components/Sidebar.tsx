"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Crosshair, ShieldAlert, Target, Zap, Shield, Crown } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const [tier, setTier] = useState<string>("LOADING...");

  useEffect(() => {
    const fetchUserTier = async () => {
      try {
        const res = await fetch("http://localhost:8000/users/1");
        if (res.ok) {
          const data = await res.json();
          setTier(data.tier);
        } else {
          setTier("STANDARD"); // Fallback
        }
      } catch (err) {
        console.error("Failed to fetch user tier:", err);
        setTier("STANDARD");
      }
    };

    fetchUserTier();

    // Re-fetch on window focus to ensure status sync
    window.addEventListener("focus", fetchUserTier);
    
    // Polling every 30 seconds as fail-safe
    const interval = setInterval(fetchUserTier, 30000);

    return () => {
      window.removeEventListener("focus", fetchUserTier);
      clearInterval(interval);
    };
  }, []);

  return (
    <aside className="w-64 border-r border-green-800/30 bg-gray-900/50 flex flex-col items-center py-6 h-screen shrink-0">
      <div className="flex items-center space-x-3 mb-12">
        <Crosshair className="text-green-500 w-8 h-8" />
        <h1 className="text-green-500 font-bold text-xl tracking-widest">CMD-OODA</h1>
      </div>
      
      <nav className="flex flex-col w-full px-4 space-y-4">
        <Link 
          href="/" 
          className={`flex items-center space-x-3 px-4 py-3 border rounded-none transition-colors 
            ${pathname === '/' 
              ? 'bg-green-900/20 border-green-500/50 text-green-400 shadow-[0_0_10px_rgba(34,197,94,0.1)]' 
              : 'border-gray-800 text-gray-400 hover:border-gray-600 hover:text-gray-200'}`}
        >
          <Target className="w-5 h-5" />
          <span className="uppercase text-sm font-semibold tracking-wider">Dashboard</span>
        </Link>
        <Link 
          href="/intel" 
          className={`flex items-center space-x-3 px-4 py-3 border rounded-none transition-colors 
            ${pathname === '/intel' 
              ? 'bg-blue-900/20 border-blue-500/50 text-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.1)]' 
              : 'border-gray-800 text-gray-400 hover:border-gray-600 hover:text-gray-200'}`}
        >
          <ShieldAlert className="w-5 h-5" />
          <span className="uppercase text-sm font-semibold tracking-wider">Intel</span>
        </Link>
        <a href="#" className="flex items-center space-x-3 px-4 py-3 border border-gray-800 text-gray-400 rounded-none hover:border-gray-600 hover:text-gray-200 transition-colors pointer-events-none opacity-50">
          <Zap className="w-5 h-5" />
          <span className="uppercase text-sm font-semibold tracking-wider">Engage</span>
        </a>

        {tier === "STANDARD" && (
          <a href="https://mayar.id/" target="_blank" rel="noopener noreferrer" className="mt-8 flex items-center justify-center space-x-2 px-4 py-3 border border-yellow-500/50 bg-yellow-900/10 text-yellow-500 rounded-none hover:bg-yellow-900/30 transition-colors shadow-[0_0_15px_rgba(234,179,8,0.2)] animate-pulse group">
            <Crown className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="uppercase text-xs font-bold tracking-widest">UPGRADE TO SPECIAL OPS</span>
          </a>
        )}
      </nav>

      <div className="mt-auto px-4 w-full">
        <div className={`border p-4 rounded-none ${tier === 'SPECIAL OPS' ? 'border-yellow-500/50 bg-yellow-900/10' : 'border-green-900 bg-black/40'}`}>
          <p className={`text-xs font-bold mb-1 uppercase ${tier === 'SPECIAL OPS' ? 'text-yellow-600' : 'text-green-700'}`}>System Status</p>
          <p className={`text-sm tracking-widest flex items-center ${tier === 'SPECIAL OPS' ? 'text-yellow-400 font-bold shadow-yellow-500/50 drop-shadow-[0_0_8px_rgba(234,179,8,0.8)]' : 'text-green-400 animate-pulse'}`}>
            {tier === 'SPECIAL OPS' ? <Crown className="w-4 h-4 mr-2" /> : <Shield className="w-4 h-4 mr-2" />}
            TIER: {tier}
          </p>
        </div>
      </div>
    </aside>
  );
}
