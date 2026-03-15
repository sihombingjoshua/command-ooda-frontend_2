"use client";

import { useEffect, useState } from "react";
import { DndContext, DragEndEvent } from '@dnd-kit/core';
import { DraggableTask } from './DraggableTask';
import { DroppableColumn } from './DroppableColumn';
import { EngageMode } from './EngageMode';

interface Task {
  id: number;
  title: string;
  description: string | null;
  status: string;
}

const OODA_STAGES = [
  { title: "Observe", subtitle: "Intel", color: "text-blue-400", border: "border-blue-500/30", bg: "bg-blue-950/20", glow: "shadow-[0_0_15px_rgba(59,130,246,0.1)]" },
  { title: "Orient", subtitle: "Priority", color: "text-yellow-400", border: "border-yellow-500/30", bg: "bg-yellow-950/20", glow: "shadow-[0_0_15px_rgba(234,179,8,0.1)]" },
  { title: "Decide", subtitle: "Mission", color: "text-orange-500", border: "border-orange-500/30", bg: "bg-orange-950/20", glow: "shadow-[0_0_15px_rgba(249,115,22,0.1)]" },
  { title: "Act", subtitle: "Engagement", color: "text-green-500", border: "border-green-500/30", bg: "bg-green-950/20", glow: "shadow-[0_0_15px_rgba(34,197,94,0.1)]" }
];

export default function TaskBoard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Engage Mode State
  const [activeEngagement, setActiveEngagement] = useState<Task | null>(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch("http://localhost:8000/tasks/");
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (err) {
      console.error("Failed to fetch tasks from COMMAND-OODA backend:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) {
      setErrorMsg("Mission Title is required.");
      return;
    }
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("http://localhost:8000/tasks/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTaskTitle,
          description: newTaskDesc,
          status: "Observe" // Default to Observe
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to transmit intel to COMMAND-OODA system.");
      }

      // Success
      setNewTaskTitle("");
      setNewTaskDesc("");
      setIsModalOpen(false);
      fetchTasks(); // refresh board
    } catch (err: any) {
      setErrorMsg(err.message || "Network error. Tactical backend unreachable.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) return;

    const taskId = active.id.toString();
    const newStatus = over.id as string;
    
    const task = tasks.find(t => t.id.toString() === taskId);
    if (!task || task.status.toLowerCase() === newStatus.toLowerCase()) return;

    // Optimistic Update
    setTasks(prevTasks => 
      prevTasks.map(t => 
        t.id.toString() === taskId 
          ? { ...t, status: newStatus } 
          : t
      )
    );

    // Backend Sync
    try {
      const res = await fetch(`http://localhost:8000/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          status: newStatus
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to sync structural changes to backend.");
      }
    } catch (err) {
      console.error(err);
      fetchTasks(); // Revert on failure
    }
  };

  const handleMissionAccomplished = async (taskId: number) => {
    try {
      const res = await fetch(`http://localhost:8000/tasks/${taskId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete intel.");
      
      setActiveEngagement(null);
      fetchTasks();
    } catch (err) {
      console.error("Mission Accomplished sync failed:", err);
      alert("Failed to sync mission completion with COMMAND-OODA backend.");
    }
  };

  return (
    <>
      <header className="mb-8 border-b border-gray-800 pb-4 flex justify-between items-end">
        <div>
          <h2 className="text-3xl text-gray-100 font-black tracking-widest uppercase">Tactical Overview</h2>
          <p className="text-gray-500 text-sm mt-1 uppercase tracking-wider">OODA Loop Engagement Interface</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 border border-green-500/50 bg-green-900/20 text-green-400 text-sm font-bold uppercase tracking-widest hover:bg-green-500 hover:text-black transition-colors rounded-none shadow-[0_0_10px_rgba(34,197,94,0.1)]"
        >
          + New Intel
        </button>
      </header>

      {/* New Intel Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0A0E17] border border-green-500/50 w-full max-w-md p-6 relative shadow-[0_0_20px_rgba(34,197,94,0.15)] rounded-none">
            {/* Corner brackets */}
            <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-green-500"></div>
            <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-green-500"></div>
            <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-green-500"></div>
            <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-green-500"></div>

            <h3 className="text-xl font-bold text-green-400 mb-4 tracking-widest uppercase border-b border-gray-800 pb-2">Initialize New Intel</h3>
            
            {errorMsg && (
              <div className="mb-4 p-3 bg-red-950/30 border border-red-500/50 text-red-500 text-xs uppercase tracking-wider font-mono shadow-[0_0_10px_rgba(239,68,68,0.2)]">
                [ERROR]: {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreateTask} className="space-y-4 font-mono">
              <div>
                <label className="block text-gray-400 text-xs font-bold mb-1 uppercase tracking-wider">Mission Title</label>
                <input 
                  type="text" 
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full bg-gray-900 border border-gray-700 text-gray-200 px-3 py-2 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/50 transition-colors uppercase text-sm disabled:opacity-50 rounded-none"
                  placeholder="E.G. SECURE PERIMETER"
                />
              </div>
              <div>
                <label className="block text-gray-400 text-xs font-bold mb-1 uppercase tracking-wider">Protocol Details (Description)</label>
                <textarea 
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full bg-gray-900 border border-gray-700 text-gray-200 px-3 py-2 h-24 resize-none focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/50 transition-colors text-sm disabled:opacity-50 rounded-none"
                  placeholder="Enter detailed directives..."
                />
              </div>
              <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-800">
                <button 
                  type="button"
                  onClick={() => { setIsModalOpen(false); setErrorMsg(null); }}
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 transition-colors uppercase text-xs font-bold tracking-widest disabled:opacity-50 rounded-none"
                >
                  Abort
                </button>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-green-900/20 border border-green-500/50 text-green-400 hover:bg-green-500 hover:text-black transition-colors uppercase text-xs font-bold tracking-widest disabled:opacity-50 rounded-none"
                >
                  {isSubmitting ? "Transmitting..." : "Execute"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex-1 flex items-center justify-center text-green-500 animate-pulse tracking-widest text-xl uppercase">
          Initializing Tactical Systems...
        </div>
      ) : (
        <DndContext onDragEnd={handleDragEnd}>
          <div className="flex-1 overflow-x-auto">
            <div className="flex space-x-6 min-w-max h-full pb-4 items-start">
              {OODA_STAGES.map((col, idx) => {
                const columnTasks = tasks.filter(t => t.status.toLowerCase() === col.title.toLowerCase());
                
                return (
                  <DroppableColumn key={idx} col={col}>
                    {columnTasks.length === 0 ? (
                      <p className="text-xs text-gray-600 font-mono text-center mt-4">No tasks in sector.</p>
                    ) : (
                      columnTasks.map((task) => (
                        <DraggableTask 
                          key={task.id} 
                          task={task} 
                          colTitle={col.title}
                          colColor={col.color}
                          onEngage={setActiveEngagement}
                        />
                      ))
                    )}
                  </DroppableColumn>
                );
              })}
            </div>
          </div>
        </DndContext>
      )}

      {/* Engage Mode Overlay */}
      {activeEngagement && (
        <EngageMode 
          task={activeEngagement}
          onAbort={() => setActiveEngagement(null)}
          onSuccess={handleMissionAccomplished}
        />
      )}
    </>
  );
}
