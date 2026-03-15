import TaskBoard from '@/components/TaskBoard';
import Sidebar from '@/components/Sidebar';

export default function Home() {
  return (
    <div className="flex w-full bg-[#0A0E17] overflow-hidden">
      <Sidebar />


      {/* Main Kanban Board Interface */}
      <main className="flex-1 p-6 overflow-hidden flex flex-col relative">
        <TaskBoard />
      </main>
    </div>
  );
}
