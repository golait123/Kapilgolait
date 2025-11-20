
import React, { useState, useEffect } from 'react';
import { Election, Candidate, Block } from './types';
import Sidebar from './components/Sidebar';
import RegistrationForm from './components/RegistrationForm';
import VotingBooth from './components/VotingBooth';
import LiveResults from './components/LiveResults';
import BlockVisualizer from './components/BlockVisualizer';
import { smartContractInstance } from './services/smartContract';

// Initial Mock Data - Votes reset to 0
const INITIAL_CANDIDATES: Candidate[] = [
  { id: 'c1', name: 'Dr. Sarah Conner', party: 'Techno Alliance', voteCount: 0, color: '#3b82f6' },
  { id: 'c2', name: 'Rajiv Kumar', party: 'Green Future', voteCount: 0, color: '#10b981' },
  { id: 'c3', name: 'Priya Sharma', party: 'Liberty Front', voteCount: 0, color: '#f59e0b' },
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('register');
  
  // App State
  const [election, setElection] = useState<Election>({
    id: 'e1',
    title: 'National Council Election 2024',
    isActive: true,
    startTime: Date.now(),
    endTime: null,
    candidates: INITIAL_CANDIDATES
  });
  
  const [blocks, setBlocks] = useState<Block[]>(smartContractInstance.getLedger());

  // Refresh blocks whenever an action happens
  const refreshLedger = () => {
    setBlocks([...smartContractInstance.getLedger()]);
  };

  const handleRegistrationSuccess = () => {
    refreshLedger();
    setActiveTab('vote');
  };

  const handleVote = (candidateId: string) => {
    // 1. Update Local Election State for Visualization
    const updatedCandidates = election.candidates.map(c => 
      c.id === candidateId ? { ...c, voteCount: c.voteCount + 1 } : c
    );
    setElection({ ...election, candidates: updatedCandidates });

    // 2. Refresh Blockchain View
    refreshLedger();
    
    // 3. Redirect
    setActiveTab('results');
  };

  return (
    <div className="flex min-h-screen bg-[#0b0f19] text-slate-200 font-inter">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 ml-64 p-8 pb-32 overflow-y-auto h-screen">
        {activeTab === 'register' && <RegistrationForm onRegister={handleRegistrationSuccess} />}
        
        {activeTab === 'vote' && (
          <VotingBooth 
            candidates={election.candidates} 
            onVote={handleVote} 
          />
        )}
        
        {activeTab === 'results' && <LiveResults election={election} />}
        
        {activeTab === 'admin' && (
           <div className="flex flex-col items-center justify-center h-full text-slate-500">
             <div className="bg-slate-900 p-8 rounded-xl border border-slate-800 text-center">
               <h2 className="text-xl font-bold text-white mb-2">Admin Console Restricted</h2>
               <p>Access requires multi-sig authentication from ECI nodes.</p>
             </div>
           </div>
        )}
      </main>

      {/* Persistent Ledger Visualization */}
      <BlockVisualizer blocks={blocks} />
    </div>
  );
};

export default App;
