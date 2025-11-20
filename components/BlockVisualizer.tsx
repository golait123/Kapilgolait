
import React, { useState } from 'react';
import { Block } from '../types';
import { Box, ArrowRight, Lock } from 'lucide-react';

interface BlockVisualizerProps {
  blocks: Block[];
}

const BlockVisualizer: React.FC<BlockVisualizerProps> = ({ blocks }) => {
  const [inspectedBlock, setInspectedBlock] = useState<Block | null>(null);

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 bg-slate-900/90 border-t border-slate-700 p-4 backdrop-blur-md z-40">
        <div className="max-w-7xl mx-auto">
          <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Live Immutable Ledger (Click block to inspect)</h4>
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {blocks.map((block, idx) => (
              <React.Fragment key={block.hash}>
                <div 
                  onClick={() => setInspectedBlock(block)}
                  className="flex-shrink-0 bg-slate-800 border border-slate-600 p-3 rounded w-48 group hover:border-blue-500 transition-colors cursor-pointer hover:bg-slate-700"
                >
                  <div className="flex justify-between items-center text-slate-400 mb-2">
                    <span className="text-xs font-mono">#{block.index}</span>
                    <Box size={14} />
                  </div>
                  <div className="text-[10px] text-slate-500 truncate mb-1">Hash: {block.hash.substring(0, 12)}...</div>
                  <div className="text-[10px] text-slate-500">Txns: {block.transactions.length}</div>
                  <div className="mt-2 flex gap-1">
                     {/* Validator Indicators */}
                     <div className="w-2 h-2 rounded-full bg-green-500" title="UIDAI Validated"></div>
                     <div className="w-2 h-2 rounded-full bg-green-500" title="ECI Validated"></div>
                     <div className="w-2 h-2 rounded-full bg-green-500" title="ADMIN Validated"></div>
                  </div>
                </div>
                {idx < blocks.length - 1 && (
                  <ArrowRight size={16} className="text-slate-600 flex-shrink-0" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Inspector Modal */}
      {inspectedBlock && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setInspectedBlock(null)}>
          <div className="bg-slate-900 border border-slate-700 p-6 rounded-xl max-w-2xl w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><Box className="text-blue-500"/> Block #{inspectedBlock.index} Details</h3>
            
            <div className="space-y-4 font-mono text-sm overflow-hidden">
              <div className="grid grid-cols-4 gap-4">
                <div className="text-slate-500">Hash:</div>
                <div className="col-span-3 text-blue-400 truncate">{inspectedBlock.hash}</div>
                
                <div className="text-slate-500">Prev Hash:</div>
                <div className="col-span-3 text-slate-400 truncate">{inspectedBlock.previousHash}</div>
                
                <div className="text-slate-500">Timestamp:</div>
                <div className="col-span-3 text-slate-200">{new Date(inspectedBlock.timestamp).toISOString()}</div>
              </div>

              <div className="border-t border-slate-800 pt-4">
                <div className="text-xs font-bold text-slate-500 uppercase mb-2">Stored Payload (Confidentiality Proof)</div>
                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 overflow-x-auto">
                   {inspectedBlock.transactions.length > 0 ? (
                     inspectedBlock.transactions.map(tx => (
                       <div key={tx.id} className="mb-2">
                         <div className="text-xs text-slate-500 mb-1">Transaction ID: {tx.id}</div>
                         <div className="flex items-start gap-2 text-green-400/80 break-all">
                           <Lock size={12} className="mt-1 flex-shrink-0"/>
                           {tx.data}
                         </div>
                         <div className="text-[10px] text-slate-600 mt-1">AES-256-GCM Encrypted String</div>
                       </div>
                     ))
                   ) : (
                     <div className="text-slate-600 italic">Genesis Block - No User Data</div>
                   )}
                </div>
              </div>
            </div>
            
            <button onClick={() => setInspectedBlock(null)} className="mt-6 w-full bg-slate-800 hover:bg-slate-700 py-3 rounded-lg font-bold text-slate-200 transition-colors">Close Inspector</button>
          </div>
        </div>
      )}
    </>
  );
};

export default BlockVisualizer;
