import React from 'react';
import { LayoutDashboard, Vote, UserPlus, PieChart, Shield, Database, Settings, LogOut } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'register', label: 'Voter Registration', icon: UserPlus },
    { id: 'vote', label: 'Voting Portal', icon: Vote },
    { id: 'results', label: 'Live Results', icon: PieChart },
    { id: 'admin', label: 'Admin Console', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 h-screen fixed left-0 top-0 flex flex-col z-50">
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-600/20">
          <Shield className="text-white w-6 h-6" />
        </div>
        <div>
          <h1 className="font-bold text-white text-lg leading-none">SecureVote</h1>
          <span className="text-xs text-blue-500 font-mono">DApp v2.0</span>
        </div>
      </div>

      <div className="flex-1 py-6 px-3 space-y-1">
        <div className="px-3 mb-2 text-xs font-bold text-slate-500 uppercase tracking-wider">Main Menu</div>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 ${
              activeTab === item.id 
                ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20 shadow-inner' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <item.icon size={20} />
            <span className="font-medium text-sm">{item.label}</span>
            {activeTab === item.id && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]" />}
          </button>
        ))}

        <div className="mt-8 px-3 mb-2 text-xs font-bold text-slate-500 uppercase tracking-wider">Blockchain Status</div>
        <div className="px-3 py-2">
           <div className="flex items-center gap-2 text-xs text-green-400 mb-2">
             <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
             Mainnet Online
           </div>
           <div className="text-[10px] text-slate-500 font-mono bg-black/40 p-2 rounded border border-slate-800">
             Latency: 24ms<br/>
             Peers: 12<br/>
             Protocol: QBFT
           </div>
        </div>
      </div>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-800/50">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-xs font-bold text-white">
             ID
          </div>
          <div className="overflow-hidden">
            <div className="text-xs font-bold text-slate-200">Guest User</div>
            <div className="text-[10px] text-slate-500 truncate">0x00...0000</div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
