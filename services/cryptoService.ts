// Simulation of Web Crypto API for AES-256-GCM

export const generateKey = async (): Promise<CryptoKey> => {
  return window.crypto.subtle.generateKey(
    {
      name: "AES-GCM",
      length: 256,
    },
    true,
    ["encrypt", "decrypt"]
  );
};

export const encryptData = async (data: object, key: CryptoKey): Promise<{ cipherText: string; iv: string }> => {
  const encodedData = new TextEncoder().encode(JSON.stringify(data));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));

  const encrypted = await window.crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    key,
    encodedData
  );

  // Convert buffer to base64 for storage/display
  const cipherText = btoa(String.fromCharCode(...new Uint8Array(encrypted)));
  const ivString = btoa(String.fromCharCode(...new Uint8Array(iv)));

  return { cipherText, iv: ivString };
};

// Mock IPFS upload - returns a fake CID
export const uploadToIPFS = async (blob: Blob | string): Promise<string> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800));
  const randomHash = Array.from({ length: 46 }, () => 
    '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'[Math.floor(Math.random() * 58)]
  ).join('');
  return `Qm${randomHash}`;
};

// Mock QBFT Consensus
export const simulateQBFTConsensus = async (
  payload: any, 
  onUpdate: (node: string, status: 'verifying' | 'signed') => void
): Promise<boolean> => {
  const validators = ['UIDAI', 'ECI', 'ADMIN'];
  
  for (const validator of validators) {
    onUpdate(validator, 'verifying');
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate validation work
    onUpdate(validator, 'signed');
  }
  
  return true;
};