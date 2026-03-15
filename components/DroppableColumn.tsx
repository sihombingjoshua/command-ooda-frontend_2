import React from 'react';
import { useDroppable } from '@dnd-kit/core';

export function DroppableColumn({ col, children }: { col: any, children: React.ReactNode }) {
  const { isOver, setNodeRef } = useDroppable({
    id: col.title,
  });

  return (
    <div 
      ref={setNodeRef}
      className={`w-80 flex flex-col h-full rounded-none shadow-lg border-t-2 transition-all ${col.border} ${isOver ? 'bg-gray-800/40 ring-1 ring-green-500/50' : col.bg} ${col.glow}`}
    >
      <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-black/40">
        <h3 className={`font-bold tracking-widest uppercase ${col.color}`}>{col.title}</h3>
        <span className="text-xs text-gray-500 font-medium tracking-widest uppercase">{col.subtitle}</span>
      </div>
      
      <div className="p-4 flex-1 overflow-y-auto space-y-4">
        {children}
      </div>
    </div>
  );
}
