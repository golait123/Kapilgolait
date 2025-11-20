
import { ConsensusStatus, Block, Transaction } from '../types';

// Re-exporting createNewBlock helper for the Smart Contract to use if needed, 
// but primarily this service now handles the VISUAL simulation of the network nodes.

export const simulateSmartContractProcessing = async (
  encryptedData: string,
  type: 'REGISTRATION' | 'VOTE',
  onStatusUpdate: (status: string, nodeStatuses: Record<string, ConsensusStatus>) => void
): Promise<boolean> => {
  
  // Initial State
  let nodes: Record<string, ConsensusStatus> = {
    UIDAI: 'idle',
    ECI: 'idle',
    ADMIN: 'idle'
  };

  const updateNodes = (newStatus: Partial<Record<string, ConsensusStatus>>) => {
    nodes = { ...nodes, ...newStatus };
    onStatusUpdate("", nodes); 
  };

  // 1. Smart Contract Receive
  onStatusUpdate("Smart Contract: Receiving AES-256-GCM Payload...", nodes);
  await delay(800);

  // 2. Cloud Machine: Distribution to Validators (QBFT)
  onStatusUpdate("Cloud Machine: Broadcasting to Validator Nodes (QBFT)...", nodes);
  updateNodes({ UIDAI: 'verifying', ECI: 'verifying', ADMIN: 'verifying' });
  await delay(1500);

  // 3. UIDAI Verification
  onStatusUpdate("UIDAI Node: Verifying Aadhar & Biometrics...", nodes);
  await delay(1000);
  updateNodes({ UIDAI: 'approved' });

  // 4. ECI Verification
  onStatusUpdate("ECI Node: Checking Electoral Rolls...", nodes);
  await delay(800);
  
  // SIMULATE FAULT TOLERANCE
  const isFaulty = Math.random() < 0.05; // 5% chance of fault
  
  if (isFaulty) {
    updateNodes({ ECI: 'faulty' });
    onStatusUpdate("FAULT DETECTED: ECI Node unresponsive. Re-routing...", nodes);
    await delay(2000);
    updateNodes({ ECI: 'approved' });
    onStatusUpdate("Fault Recovered. Consensus proceeding...", nodes);
  } else {
    updateNodes({ ECI: 'approved' });
  }

  // 5. Admin Finalization
  onStatusUpdate("Admin Node: Finalizing Consensus...", nodes);
  await delay(800);
  updateNodes({ ADMIN: 'approved' });

  // 6. Final Check
  onStatusUpdate("Consensus Reached (3/3). Executing Smart Contract Write...", nodes);
  await delay(1000);

  return true;
};

// Helper utility used by Smart Contract
export const createNewBlock = (
  previousBlock: Block, 
  transactionData: any, 
  type: 'REGISTRATION' | 'VOTE'
): Block => {
    // This function is kept for type compatibility but logic is moved to SmartContract class
    // to ensure central state management.
    return {} as Block; 
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
