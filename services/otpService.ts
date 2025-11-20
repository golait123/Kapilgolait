
// Real-time OTP Generation Logic
// Since we cannot use a paid SMS gateway in this demo environment,
// We simulate the "Network Delivery" via browser alerts/notifications.

interface OTPRecord {
  code: string;
  expiresAt: number;
}

const otpStore = new Map<string, OTPRecord>();

export const generateAndSendOTP = async (phoneNumber: string): Promise<boolean> => {
  // 1. Generate a cryptographically strong random 6-digit code
  const randomBuffer = new Uint32Array(1);
  window.crypto.getRandomValues(randomBuffer);
  const code = (randomBuffer[0] % 900000 + 100000).toString(); // Ensures 6 digits

  // 2. Store with expiration (5 minutes)
  otpStore.set(phoneNumber, {
    code,
    expiresAt: Date.now() + 5 * 60 * 1000
  });

  console.log(`[SECURE_OTP_GATEWAY] Sending SMS to ${phoneNumber}: ${code}`);

  // 3. Simulate Network Delivery (User MUST see this to login)
  // We use a small delay to mimic network latency
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  alert(`SECURE MESSAGE:\n\nYour Election OTP is: ${code}\n\nDo not share this with anyone.`);
  
  return true;
};

export const verifyOTP = async (phoneNumber: string, inputCode: string): Promise<boolean> => {
  const record = otpStore.get(phoneNumber);

  if (!record) {
    console.error("OTP: No record found for this number.");
    return false;
  }

  if (Date.now() > record.expiresAt) {
    console.error("OTP: Code expired.");
    otpStore.delete(phoneNumber);
    return false;
  }

  if (record.code === inputCode) {
    otpStore.delete(phoneNumber); // One-time use
    return true;
  }

  console.error(`OTP: Invalid code. Expected ${record.code}, Got ${inputCode}`);
  return false;
};
