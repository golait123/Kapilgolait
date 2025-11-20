import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Election } from '../types';
import { Sparkles, Bot, TrendingUp, Users } from 'lucide-react';
import { analyzeElectionResults } from '../services/geminiService';

interface LiveResultsProps {
  election: Election;
}

const LiveResults: React.FC<LiveResultsProps> = ({ election }) => {
  const [analysis, setAnalysis] = useState<string>("");
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);

  const totalVotes = election.candidates.reduce((sum, c) => sum + c.voteCount, 0);

  const handleAnalyze = async () => {
    setLoadingAnalysis(true);
    const result = await analyzeElectionResults(election);
    setAnalysis(result);
    setLoadingAnalysis(false);
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Top Stats */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="glass-card p-6 rounded-xl">
           <div className="flex justify-between items-start">
             <div>
               <div className="text-slate-400 text-sm">Total Votes Cast</div>
               <div className="text-4xl font-bold text-white mt-2">{totalVotes.toLocaleString()}</div>
             </div>
             <div className="bg-blue-500/20 p-2 rounded-lg text-blue-400">
               <Users size={24}/>
             </div>
           </div>
        </div>
        
        <div className="glass-card p-6 rounded-xl">
           <div className="flex justify-between items-start">
             <div>
               <div className="text-slate-400 text-sm">Leading Party</div>
               <div className="text-xl font-bold text-green-400 mt-2">
                 {election.candidates.reduce((prev, current) => (prev.voteCount > current.voteCount) ? prev : current).party}
               </div>
             </div>
             <div className="bg-green-500/20 p-2 rounded-lg text-green-400">
               <TrendingUp size={24}/>
             </div>
           </div>
        </div>

        <div className="glass-card p-6 rounded-xl border-purple-500/30 bg-gradient-to-br from-slate-800 to-purple-900/20">
             <div className="text-purple-400 text-sm font-bold mb-2 flex items-center gap-2">
               <Sparkles size={14}/> Gemini Analysis
             </div>
             <div className="text-xs text-slate-300 h-16 overflow-hidden relative">
               {analysis || "Click 'Analyze' to generate AI insights based on real-time blockchain data."}
               <div className="absolute bottom-0 left-0 w-full h-8 bg-gradient-to-t from-slate-900/80 to-transparent"></div>
             </div>
             <button 
               onClick={handleAnalyze} 
               className="mt-2 text-xs bg-purple-600 hover:bg-purple-500 px-3 py-1 rounded text-white transition-colors w-full"
               disabled={loadingAnalysis}
             >
               {loadingAnalysis ? 'Processing...' : 'Analyze Trends'}
             </button>
        </div>
      </div>

      {/* Main Chart */}
      <div className="glass-card p-8 rounded-2xl h-[500px] relative">
        <h3 className="text-xl font-bold mb-6">Live Vote Distribution</h3>
        <ResponsiveContainer width="100%" height="85%">
          <BarChart data={election.candidates} barSize={60}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={false} />
            <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={false} />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.02)' }}
              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#f8fafc' }}
            />
            <Bar dataKey="voteCount" radius={[6, 6, 0, 0]}>
              {election.candidates.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default LiveResults;
