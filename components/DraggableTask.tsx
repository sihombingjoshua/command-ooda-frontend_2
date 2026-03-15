import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

export function DraggableTask({ task, colTitle, colColor, onEngage }: { task: any, colTitle: string, colColor: string, onEngage?: (task: any) => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id.toString(),
    data: { task },
  });

  const style = transform ? {
    transform: CSS.Translate.toString(transform),
  } : undefined;

  const isAct = colTitle === "Act";
  
  // Highlighting when dragging
  const dragClasses = isDragging 
    ? "opacity-90 scale-95 z-50 shadow-[0_0_20px_rgba(34,197,94,0.5)] border-green-400 cursor-grabbing ring-1 ring-green-500" 
    : "hover:border-gray-500 cursor-grab " + (isAct ? 'border-green-500/60 shadow-[0_0_15px_rgba(34,197,94,0.3)]' : 'border-gray-700');

  return (
    <div 
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`bg-[#0A0E17] border p-4 relative group transition-all rounded-none ${dragClasses}`}
    >
      {/* Crosshair Bracket Accents */}
      <div className={`absolute -top-[1px] -left-[1px] w-2 h-2 border-t-2 border-l-2 ${isAct || isDragging ? 'border-green-400' : 'border-gray-500/50'}`}></div>
      <div className={`absolute -top-[1px] -right-[1px] w-2 h-2 border-t-2 border-r-2 ${isAct || isDragging ? 'border-green-400' : 'border-gray-500/50'}`}></div>
      <div className={`absolute -bottom-[1px] -left-[1px] w-2 h-2 border-b-2 border-l-2 ${isAct || isDragging ? 'border-green-400' : 'border-gray-500/50'}`}></div>
      <div className={`absolute -bottom-[1px] -right-[1px] w-2 h-2 border-b-2 border-r-2 ${isAct || isDragging ? 'border-green-400' : 'border-gray-500/50'}`}></div>

      <div className={`absolute top-0 left-0 w-1 h-full opacity-50 ${colColor.replace('text', 'bg')}`}></div>
      <div className="pl-2">
        <p className="text-xs text-gray-500 font-mono mb-2">ID: TSK-{task.id}</p>
        <h4 className="text-gray-200 font-bold mb-1 text-sm tracking-wide">{task.title}</h4>
          {task.description && (
            <p className="text-gray-400 text-xs mt-2 font-mono whitespace-pre-wrap">{task.description}</p>
          )}
          
          {task.url && (
            <div className="mt-3">
              <a 
                href={task.url} 
                target="_blank" 
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()} // exclude from drag
                className="inline-block px-3 py-1 bg-cyan-900/20 border border-cyan-500/50 text-cyan-400 text-[10px] font-bold uppercase tracking-widest hover:bg-cyan-600 hover:text-white transition-colors rounded-none w-full text-center relative pointer-events-auto shadow-[0_0_10px_rgba(6,182,212,0.1)]"
              >
                [ ACCESS LINK ]
              </a>
            </div>
          )}
        <div className="mt-3 flex justify-between items-center">
          <span className={`px-2 py-1 bg-black text-gray-300 text-[10px] uppercase tracking-wider border ${isAct ? 'border-green-500/40 text-green-300' : 'border-gray-800'}`}>
            Status: {task.status.toUpperCase()}
          </span>
        </div>
        
        {isAct && onEngage && (
          <div onPointerDown={(e) => e.stopPropagation()}>
            <button 
              onClick={(e) => {
                e.stopPropagation(); // prevent drag
                onEngage(task);
              }}
              className="mt-4 w-full py-2 bg-green-900/20 border border-green-500/50 text-green-400 text-xs font-bold uppercase tracking-widest hover:bg-green-500 hover:text-black transition-colors rounded-none shadow-[0_0_10px_rgba(34,197,94,0.1)] relative z-10"
            >
              [ INITIATE ENGAGE ]
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
