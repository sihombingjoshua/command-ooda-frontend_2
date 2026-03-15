"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";

interface IntelItem {
  id: number;
  title: string;
  source_url: string | null;
  notes: string | null;
  created_at: string;
}

export default function IntelVault() {
  const [intelData, setIntelData] = useState<IntelItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchIntel = async () => {
    try {
      const res = await fetch("http://localhost:8000/intel/");
      if (res.ok) {
        setIntelData(await res.json());
      }
    } catch (err) {
      console.error("Failed to fetch intel:", err);
    }
  };

  useEffect(() => {
    fetchIntel();
  }, []);

  const handleLogIntel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        title: newTitle,
        source_url: newUrl || null,
        notes: newNotes || null,
      };

      const res = await fetch("http://localhost:8000/intel/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setNewTitle("");
        setNewUrl("");
        setNewNotes("");
        setIsModalOpen(false);
        fetchIntel();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePromote = async (intel: IntelItem) => {
    try {
      // 1. Create a task in OBSERVE
      const taskRes = await fetch("http://localhost:8000/tasks/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: intel.title,
          description: intel.notes,
          url: intel.source_url || null,
          status: "Observe" // Always starts at Observe
        }),
      });

      if (!taskRes.ok) throw new Error("Failed to promote intel to task.");

      // 2. Delete the intel record
      const delRes = await fetch(`http://localhost:8000/intel/${intel.id}`, {
        method: "DELETE",
      });

      if (!delRes.ok) throw new Error("Failed to purge intel after promotion.");

      fetchIntel();
    } catch (err) {
      console.error("Promotion failed:", err);
      alert("Promotion protocol failed. Check command console logs.");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`http://localhost:8000/intel/${id}`, {
        method: "DELETE",
      });
      if (res.ok) fetchIntel();
    } catch (err) {
      console.error("Failed to delete intel:", err);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-12">
        <header className="mb-8 border-b border-slate-800 pb-4 flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black tracking-widest text-slate-200">INTEL VAULT</h1>
            <p className="text-blue-500/80 font-mono text-xs uppercase tracking-widest mt-2 flex items-center">
              <span className="w-2 h-2 bg-blue-500 mr-2 shadow-[0_0_10px_rgba(59,130,246,0.8)]"></span>
              Classified Database Access
            </p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-2 bg-slate-800 border border-blue-500/50 text-blue-400 font-bold tracking-widest text-sm hover:bg-blue-900/30 hover:border-blue-400 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all uppercase rounded-none"
          >
            + LOG NEW INTEL
          </button>
        </header>

        {/* Database Table Rendering */}
        <div className="border border-slate-800 bg-slate-950/50 relative">
          {/* Decorative Corner Accents */}
          <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-blue-500/50"></div>
          <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-blue-500/50"></div>
          <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-blue-500/50"></div>
          <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-blue-500/50"></div>

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/80 text-blue-400/80 uppercase text-xs tracking-widest font-mono">
                <th className="p-4 w-16 text-center border-r border-slate-800">ID</th>
                <th className="p-4 w-1/4 border-r border-slate-800">SUBJECT</th>
                <th className="p-4 border-r border-slate-800">RAW DATA / NOTES</th>
                <th className="p-4 w-32 border-r border-slate-800">TIMESTAMP</th>
                <th className="p-4 w-64 text-center">PROTOCOL</th>
              </tr>
            </thead>
            <tbody className="font-mono text-sm">
              {intelData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-600">NO INTELLIGENCE LOGGED IN SECTOR.</td>
                </tr>
              ) : (
                intelData.map((item) => (
                  <tr key={item.id} className="border-b border-slate-800/50 hover:bg-slate-900/40 transition-colors group">
                    <td className="p-4 text-center text-slate-500 border-r border-slate-800/50 bg-slate-950/80">IN-{item.id}</td>
                    <td className="p-4 text-slate-200 font-bold border-r border-slate-800/50">
                      {item.title}
                      {item.source_url && (
                        <a href={item.source_url} target="_blank" rel="noopener noreferrer" className="block text-xs text-blue-500/70 hover:text-blue-400 mt-1 underline decoration-blue-500/30 underline-offset-2">
                          [ SOURCE LINK ]
                        </a>
                      )}
                    </td>
                    <td className="p-4 text-slate-400 border-r border-slate-800/50 whitespace-pre-wrap">
                      {item.notes || <span className="text-slate-700 italic">No supplemental data.</span>}
                    </td>
                    <td className="p-4 text-slate-500 text-xs border-r border-slate-800/50">
                      {new Date(item.created_at).toLocaleDateString()}<br/>
                      {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="p-4 text-center flex flex-col space-y-2 justify-center h-full">
                      <button 
                        onClick={() => handlePromote(item)}
                        className="w-full py-2 bg-blue-900/20 border border-blue-500/50 text-blue-400 text-[10px] font-bold uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-colors rounded-none shadow-[0_0_10px_rgba(59,130,246,0.1)] group-hover:border-blue-400"
                      >
                        [ PROMOTE TO OBSERVE ]
                      </button>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="w-full py-1 text-slate-600 hover:text-red-500 text-[10px] uppercase tracking-widest hover:underline transition-colors"
                      >
                        PURGE INTEL
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* Log New Intel Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 border-none">
          <div className="bg-[#0A0E17] border border-blue-500/40 p-8 w-full max-w-xl shadow-[0_0_40px_rgba(0,0,0,0.8)] relative">
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-blue-500"></div>
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-blue-500"></div>
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-blue-500"></div>
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-blue-500"></div>

            <h2 className="text-2xl font-black text-slate-200 mb-6 uppercase tracking-widest flex items-center">
              <span className="w-2 h-2 bg-blue-500 mr-3 animate-pulse"></span>
              Log Raw Intelligence
            </h2>
            
            <form onSubmit={handleLogIntel} className="space-y-6">
              <div>
                <label className="block text-blue-400/80 text-xs font-bold mb-2 uppercase tracking-widest">Subject Designation</label>
                <input 
                  type="text" 
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 p-3 outline-none focus:border-blue-500 focus:shadow-[0_0_15px_rgba(59,130,246,0.2)] transition-all rounded-none uppercase"
                  placeholder="E.G. NEW ARMOR MATERIAL"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-blue-400/80 text-xs font-bold mb-2 uppercase tracking-widest">Source Protocol (URL) [OPTIONAL]</label>
                <input 
                  type="url" 
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 p-3 outline-none focus:border-blue-500 transition-all rounded-none font-mono text-sm"
                  placeholder="HTTPS://..."
                />
              </div>

              <div>
                <label className="block text-blue-400/80 text-xs font-bold mb-2 uppercase tracking-widest">Raw Data / Notes [OPTIONAL]</label>
                <textarea 
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 p-3 outline-none focus:border-blue-500 transition-all rounded-none font-mono text-sm h-32"
                  placeholder="Enter raw intel data here..."
                />
              </div>

              <div className="flex justify-end space-x-4 pt-4 border-t border-slate-800">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 border border-slate-700 text-slate-400 hover:bg-slate-800 transition-colors uppercase tracking-widest text-sm rounded-none"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting || !newTitle.trim()}
                  className="px-6 py-2 bg-blue-600 text-white font-bold hover:bg-blue-500 transition-all shadow-[0_0_15px_rgba(59,130,246,0.4)] disabled:opacity-50 uppercase tracking-widest text-sm rounded-none"
                >
                  {isSubmitting ? "ENCRYPTING..." : "COMMIT TO VAULT"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
