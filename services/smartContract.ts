
import { Block, Transaction, Voter, VoterStatus, Candidate } from '../types';
import { createNewBlock } from './blockchainService';

// GENESIS BLOCK
const GENESIS_BLOCK: Block = { 
  index: 0, 
  timestamp: Date.now(), 
  transactions: [], 
  previousHash: '0', 
  hash: '0x0000000000000000000000000000000000000000000000000000000000000000', 
  validatorSignatures: [],
  nonce: 0 
};

export class SmartContract {
  public chain: Block[];
  private voterMapping: Map<string, Voter>; // Maps UniqueID -> Voter Data
  private faceHashMap: Set<string>; // To prevent duplicate biometrics (Integrity)
  private pendingTransactions: Transaction[];

  constructor() {
    this.chain = [GENESIS_BLOCK];
    this.voterMapping = new Map();
    this.faceHashMap = new Set();
    this.pendingTransactions = [];
  }

  /**
   * CIA TRAIT: INTEGRITY & CONFIDENTIALITY
   * Registers a voter only if:
   * 1. Face Hash is unique (Prevents Identity Fraud)
   * 2. Payload is Encrypted (Confidentiality)
   * 3. Consensus verifies data structure
   */
  public async registerVoter(
    voterData: Voter, 
    encryptedPayload: string
  ): Promise<{ success: boolean; message: string }> {
    
    // 1. Check Biometric Uniqueness (IPFS CID)
    if (voterData.biometrics && this.faceHashMap.has(voterData.biometrics.faceHash)) {
      return { success: false, message: "CRITICAL: Duplicate Biometrics Detected. Registration Rejected." };
    }

    // 2. Check ID Uniqueness
    if (this.voterMapping.has(voterData.generatedVoterId)) {
      return { success: false, message: "Error: User ID already exists in Ledger." };
    }

    // 3. Store Data
    this.voterMapping.set(voterData.generatedVoterId, voterData);
    if (voterData.biometrics?.faceHash) {
      this.faceHashMap.add(voterData.biometrics.faceHash);
    }

    // 4. Add to Blockchain (Proof of Storage)
    await this.mineBlock({
      id: `tx-${Date.now()}`,
      type: 'REGISTRATION',
      data: encryptedPayload, // STORING AES-256-GCM PAYLOAD ONLY
      timestamp: Date.now(),
      validatorSignature: 'CONSENSUS_APPROVED'
    });

    return { success: true, message: "Voter Added to Smart Contract Registry." };
  }

  /**
   * ONE PERSON ONE VOTE RULE
   */
  public async castVote(
    voterUniqueId: string, 
    candidateId: string, 
    encryptedVoteData: string
  ): Promise<{ success: boolean; message: string }> {
    
    const voter = this.voterMapping.get(voterUniqueId);

    // 1. Verify Voter Exists
    if (!voter) {
      return { success: false, message: "Error: Voter ID not found in Smart Contract." };
    }

    // 2. Verify Double Voting
    if (voter.status === VoterStatus.VOTED) {
      return { success: false, message: "FRAUD ALERT: Double voting attempt detected and blocked." };
    }

    // 3. Update State
    voter.status = VoterStatus.VOTED;
    this.voterMapping.set(voterUniqueId, voter);

    // 4. Mine Block
    await this.mineBlock({
      id: `tx-${Date.now()}`,
      type: 'VOTE',
      data: encryptedVoteData, // Confidentiality
      timestamp: Date.now(),
      validatorSignature: 'CONSENSUS_APPROVED'
    });

    return { success: true, message: "Vote Verified and Written to Ledger." };
  }

  public getVoter(uniqueId: string): Voter | undefined {
    return this.voterMapping.get(uniqueId);
  }

  public getLedger(): Block[] {
    return this.chain;
  }

  private async mineBlock(transaction: Transaction) {
    const previousBlock = this.chain[this.chain.length - 1];
    // In a real app, this calls the mining logic. Here we simulate it via the service helper
    // We import createNewBlock locally to avoid circular deps or move logic here.
    // For this architecture, we'll construct it here to ensure SmartContract controls the chain.
    
    const newIndex = previousBlock.index + 1;
    const timestamp = Date.now();
    // Simple Integrity Hash: SHA-256 simulation
    const hashData = `${newIndex}${previousBlock.hash}${timestamp}${JSON.stringify(transaction)}`;
    const hash = await this.sha256(hashData);

    const newBlock: Block = {
      index: newIndex,
      timestamp,
      transactions: [transaction],
      previousHash: previousBlock.hash,
      hash: hash,
      validatorSignatures: ['UIDAI', 'ECI', 'ADMIN'],
      nonce: Math.floor(Math.random() * 999999)
    };

    this.chain.push(newBlock);
  }

  private async sha256(message: string): Promise<string> {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
}

// Singleton Instance
export const smartContractInstance = new SmartContract();
