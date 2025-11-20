export enum VoterStatus {
  NOT_REGISTERED = 'NOT_REGISTERED',
  PENDING_CONSENSUS = 'PENDING_CONSENSUS',
  REGISTERED = 'REGISTERED',
  VOTED = 'VOTED',
  BLOCKED = 'BLOCKED' // For faulty nodes/fraud detection
}

export interface BiometricData {
  faceHash: string; // Simulated IPFS CID
  fingerprintHash?: string; // Optional based on disability
}

export interface Voter {
  firstName: string;
  lastName: string;
  phone: string;
  aadhar: string; // Unique Key
  voterId: string;
  generatedVoterId: string; // The login ID: Aadhar(3)+Voter(3)+Phone(4)
  disabilityStatus: 'HANDS' | 'NO_HANDS';
  status: VoterStatus;
  biometrics?: BiometricData;
  encryptedPayload?: string; // The AES-256-GCM payload stored on chain
}

export interface Candidate {
  id: string;
  name: string;
  party: string;
  voteCount: number;
  color: string;
  avatarUrl?: string;
}

export interface Election {
  id: string;
  title: string;
  isActive: boolean;
  startTime: number | null;
  endTime: number | null;
  candidates: Candidate[];
}

export interface Transaction {
  id: string;
  type: 'REGISTRATION' | 'VOTE';
  data: string; // Encrypted Data
  timestamp: number;
  validatorSignature: string;
}

export interface Block {
  index: number;
  timestamp: number;
  transactions: Transaction[];
  previousHash: string;
  hash: string;
  validatorSignatures: string[]; // QBFT Simulation
  nonce: number;
}

// Architecture Simulation States
export type ValidatorNode = 'UIDAI' | 'ECI' | 'ADMIN';
export type ConsensusStatus = 'idle' | 'verifying' | 'approved' | 'rejected' | 'faulty';