'use client';

import React from 'react';
import { ChatPanel } from '@/components/ChatPanel';
import { DesignCanvas } from '@/components/DesignCanvas';
import { 
  LayoutDashboard, 
  Image as ImageIcon, 
  Calendar, 
  Settings, 
  Layers,
  Download,
  Share2,
  History
} from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-16 flex flex-col items-center py-6 bg-white border-r border-gray-200 gap-8">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">
          D
        </div>
        
        <nav className="flex flex-col gap-4">
          <NavItem icon={<LayoutDashboard size={20} />} active />
          <NavItem icon={<ImageIcon size={20} />} />
          <NavItem icon={<Calendar size={20} />} />
          <NavItem icon={<Layers size={20} />} />
          <NavItem icon={<History size={20} />} />
        </nav>
        
        <div className="mt-auto">
          <NavItem icon={<Settings size={20} />} />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <h1 className="font-semibold text-gray-800">Untitled Design</h1>
            <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] rounded uppercase font-bold tracking-wider">Draft</span>
          </div>
          
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
              <Share2 size={16} />
              Share
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 rounded-lg transition-all shadow-sm shadow-indigo-200">
              <Download size={16} />
              Export
            </button>
          </div>
        </header>

        {/* Workspace */}
        <div className="flex-1 flex overflow-hidden">
          <ChatPanel />
          <DesignCanvas />
        </div>
      </div>
    </div>
  );
}

function NavItem({ icon, active = false }: { icon: React.ReactNode; active?: boolean }) {
  return (
    <button className={`p-3 rounded-xl transition-all ${
      active 
        ? 'bg-indigo-50 text-indigo-600' 
        : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
    }`}>
      {icon}
    </button>
  );
}
