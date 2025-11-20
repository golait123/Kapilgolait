
import React, { useState } from 'react';
import { Candidate, Voter, VoterStatus } from '../types';
import { CheckCircle, ScanFace, LogIn, FileKey, Check, AlertTriangle } from 'lucide-react';
import { simulateSmartContractProcessing } from '../services/blockchainService';
import { smartContractInstance } from '../services/smartContract'; // NEW
import { generateKey, encryptData } from '../services/cryptoService';

interface VotingBoothProps {
  candidates: Candidate[];
  onVote: (candidateId: string) => void;
}

const VotingBooth: React.FC<VotingBoothProps> = ({ candidates, onVote }) => {
  const [stage, setStage] = useState<'LOGIN' | 'VERIFY' | 'VOTE' | 'CONFIRM'>('LOGIN');
  const [uniqueIdInput, setUniqueIdInput] = useState('');
  const [currentUser, setCurrentUser] = useState<Voter | null>(null);
  const [error, setError] = useState('');
  
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // --- Login Stage ---
  const handleLogin = () => {
    setError('');
    
    // FETCH FROM SMART CONTRACT
    const foundVoter = smartContractInstance.getVoter(uniqueIdInput);
    
    if (!foundVoter) {
      setError("ID not found in Smart Contract Ledger. Please register first.");
      return;
    }
    
    if (foundVoter.status === VoterStatus.VOTED) {
      setError("ACCESS DENIED: One-Person-One-Vote Rule enforced. You have already voted.");
      return;
    }

    setCurrentUser(foundVoter);
    setStage('VERIFY');
  };

  // --- Verify Stage (Simulated Face Match) ---
  const [isScanning, setIsScanning] = useState(false);
  const verifyIdentity = () => {
    setIsScanning(true);
    // Simulating the biometric match against the Hash stored in the contract
    setTimeout(() => {
      setIsScanning(false);
      setStage('VOTE');
    }, 2000);
  };

  // --- Voting Logic ---
  const submitVote = async () => {
    if (!selectedCandidate || !currentUser) return;
    
    setIsProcessing(true);
    
    // Architecture Flow: Encrypt -> Smart Contract -> Consensus
    const key = await generateKey();
    const voteData = { voterId: currentUser.generatedVoterId, candidateId: selectedCandidate, timestamp: Date.now() };
    const { cipherText } = await encryptData(voteData, key);

    // Visual Simulation
    await simulateSmartContractProcessing(cipherText, 'VOTE', () => {});
    
    // Actual Contract Execution
    const result = await smartContractInstance.castVote(currentUser.generatedVoterId, selectedCandidate, cipherText);

    if (result.success) {
      onVote(selectedCandidate);
      setStage('CONFIRM');
    } else {
      alert(result.message);
      setStage('LOGIN');
    }
    
    setIsProcessing(false);
  };

  if (stage === 'LOGIN') {
    return (
      <div className="max-w-md mx-auto mt-10">
        <div className="glass-card p-8 rounded-2xl text-center">
           <div className="w-16 h-16 bg-blue-600 rounded-xl mx-auto flex items-center justify-center mb-6 shadow-lg shadow-blue-600/30">
             <LogIn className="text-white w-8 h-8" />
           </div>
           <h2 className="text-2xl font-bold mb-2">Voter Authentication</h2>
           <p className="text-slate-400 text-sm mb-6">Access the secure voting terminal via Blockchain ID</p>
           
           <div className="space-y-4 text-left">
             <div>
               <label className="text-xs font-bold text-slate-500 uppercase ml-1">Unique Voter ID</label>
               <div className="relative mt-1">
                 <FileKey className="absolute left-3 top-3 text-slate-500" size={18}/>
                 <input 
                    type="text" 
                    placeholder="Ex: 123ABC9999"
                    className="w-full bg-slate-800 border border-slate-600 rounded-lg py-3 pl-10 focus:border-blue-500 outline-none font-mono transition-colors"
                    value={uniqueIdInput}
                    onChange={(e) => setUniqueIdInput(e.target.value)}
                 />
               </div>
               <p className="text-[10px] text-slate-500 mt-1 ml-1">Combination: Aadhar(First 3) + VoterID(First 3) + Phone(Last 4)</p>
             </div>
             
             {error && (
               <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm flex items-center gap-2">
                 <AlertTriangle size={16} /> {error}
               </div>
             )}

             <button onClick={handleLogin} className="w-full bg-blue-600 hover:bg-blue-700 py-3 rounded-lg font-bold transition-all shadow-lg shadow-blue-600/20">
               Verify Registration
             </button>
           </div>
        </div>
      </div>
    );
  }

  if (stage === 'VERIFY') {
    return (
      <div className="max-w-md mx-auto mt-10">
        <div className="glass-card p-8 rounded-2xl text-center">
           <h2 className="text-xl font-bold mb-6">Biometric Verification</h2>
           
           <div className="relative w-48 h-48 mx-auto bg-slate-800 rounded-full border-4 border-slate-700 flex items-center justify-center overflow-hidden mb-6">
              {isScanning && (
                <div className="absolute inset-0 bg-blue-500/20 animate-pulse flex items-center justify-center">
                  <div className="w-full h-1 bg-blue-400 absolute animate-bounce" style={{animationDuration: '1s'}}></div>
                </div>
              )}
              <ScanFace size={64} className="text-slate-500" />
           </div>
           
           <p className="text-slate-400 text-sm mb-6">
             Matching biometrics for <span className="text-white font-bold">{currentUser?.firstName} {currentUser?.lastName}</span> against IPFS Hash stored in Contract.<br/>
             <span className="font-mono text-xs text-blue-400">{currentUser?.biometrics?.faceHash.substring(0, 12)}...</span>
           </p>
           
           {currentUser?.disabilityStatus === 'NO_HANDS' && (
              <div className="mb-4 bg-slate-800 p-2 rounded text-xs text-yellow-400 border border-yellow-500/30">
                Disability Flag Detected: Fingerprint scan bypassed.
              </div>
           )}

           <button 
             onClick={verifyIdentity} 
             disabled={isScanning}
             className="w-full bg-green-600 hover:bg-green-700 py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2"
           >
             {isScanning ? 'Verifying...' : 'Confirm Identity'}
           </button>
        </div>
      </div>
    );
  }

  if (stage === 'CONFIRM') {
    return (
      <div className="max-w-lg mx-auto mt-12 text-center glass-card p-12 rounded-3xl">
         <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(34,197,94,0.4)]">
           <Check size={48} className="text-black" />
         </div>
         <h2 className="text-3xl font-bold text-white mb-2">Vote Confirmed</h2>
         <p className="text-slate-400 mb-8">Your vote has been encrypted (AES-256), signed by validator nodes, and added to the blockchain.</p>
         <button onClick={() => setStage('LOGIN')} className="text-blue-400 hover:text-blue-300 underline">Exit Booth</button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-8">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-bold">Official Ballot</h2>
          <p className="text-slate-400">Select a candidate to cast your secure vote.</p>
        </div>
        <div className="text-right text-sm text-slate-500">
           <div>Voter: {currentUser?.firstName} {currentUser?.lastName}</div>
           <div className="font-mono">ID: {currentUser?.voterId}</div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-10">
        {candidates.map((candidate) => (
          <div 
            key={candidate.id}
            onClick={() => setSelectedCandidate(candidate.id)}
            className={`relative group cursor-pointer rounded-2xl p-1 transition-all duration-300 ${
              selectedCandidate === candidate.id ? 'bg-gradient-to-br from-blue-500 to-purple-600 shadow-2xl scale-105 z-10' : 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            <div className="bg-slate-900 h-full rounded-xl p-6 flex flex-col items-center text-center relative overflow-hidden">
              <div className="w-24 h-24 rounded-full mb-4 flex items-center justify-center text-3xl font-bold text-white shadow-lg" style={{ backgroundColor: candidate.color }}>
                {candidate.name.charAt(0)}
              </div>
              <h3 className="text-xl font-bold text-white">{candidate.name}</h3>
              <p className="text-slate-400 text-sm font-medium mb-4">{candidate.party}</p>
              
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mt-auto ${selectedCandidate === candidate.id ? 'border-blue-500 bg-blue-500' : 'border-slate-600'}`}>
                {selectedCandidate === candidate.id && <Check size={14} className="text-white" />}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center">
        <button 
          onClick={submitVote}
          disabled={!selectedCandidate || isProcessing}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white px-16 py-4 rounded-full font-bold text-lg shadow-[0_0_25px_rgba(59,130,246,0.4)] transition-all disabled:opacity-50 disabled:shadow-none"
        >
          {isProcessing ? 'Encrypting & Writing to Chain...' : 'Cast Secure Vote'}
        </button>
      </div>
    </div>
  );
};

export default VotingBooth;
