
import React, { useState, useRef, useEffect } from 'react';
import { Camera, Fingerprint, CheckCircle, Loader2, ShieldCheck, Smartphone, FileCode, Cpu, UserPlus, Accessibility, Database, Server, Copy, Timer, AlertTriangle, XCircle } from 'lucide-react';
import { encryptData, generateKey, uploadToIPFS } from '../services/cryptoService';
import { simulateSmartContractProcessing } from '../services/blockchainService';
import { smartContractInstance } from '../services/smartContract';
import { generateAndSendOTP, verifyOTP } from '../services/otpService';
import { Voter, VoterStatus, ConsensusStatus } from '../types';

interface RegistrationFormProps {
  onRegister: () => void;
}

const RegistrationForm: React.FC<RegistrationFormProps> = ({ onRegister }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', phone: '', aadhar: '', voterId: '', otp: ''
  });
  
  // Disability Status
  const [disabilityStatus, setDisabilityStatus] = useState<'HANDS' | 'NO_HANDS'>('HANDS');
  
  // Biometrics
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [faceCaptured, setFaceCaptured] = useState<string | null>(null);
  const [fingerprintCaptured, setFingerprintCaptured] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  // Auth
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  
  // Architecture Simulation State
  const [transactionState, setTransactionState] = useState<'IDLE' | 'PROCESSING' | 'SUCCESS' | 'REVERTED'>('IDLE');
  const [processingStatus, setProcessingStatus] = useState("");
  const [consensusNodes, setConsensusNodes] = useState<Record<string, ConsensusStatus>>({
    UIDAI: 'idle', ECI: 'idle', ADMIN: 'idle'
  });
  const [logs, setLogs] = useState<string[]>([]);
  const [generatedId, setGeneratedId] = useState<string>("");
  
  // Countdown Timer State
  const [countdown, setCountdown] = useState<number | null>(null);

  const addLog = (msg: string) => setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

  // Handle Countdown Logic
  useEffect(() => {
    if (countdown === null) return;

    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      onRegister();
    }
  }, [countdown, onRegister]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // --- Biometric Logic ---
  const startCamera = async () => {
    setIsCameraOpen(true);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(mediaStream);
      if (videoRef.current) videoRef.current.srcObject = mediaStream;
    } catch (err) {
      console.error(err);
      alert("Camera required for authentication");
    }
  };

  const captureFace = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0);
      setFaceCaptured(canvas.toDataURL('image/jpeg'));
      stopCamera();
    }
  };

  const stopCamera = () => {
    if (stream) stream.getTracks().forEach(t => t.stop());
    setIsCameraOpen(false);
  };

  // --- Dynamic OTP Logic ---
  const handleSendOTP = async () => {
    if (!formData.phone || formData.phone.length < 10) return alert("Enter a valid 10-digit phone number");
    setIsSendingOtp(true);
    try {
      await generateAndSendOTP(formData.phone);
      addLog(`Secure OTP sent to ${formData.phone}`);
    } catch (error) {
      alert("Error sending OTP");
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!formData.otp) return alert("Enter the OTP received on your device.");
    
    const isValid = await verifyOTP(formData.phone, formData.otp);
    
    if (isValid) {
      addLog("OTP Verified Successfully.");
      setStep(4);
      await startBlockchainSequence();
    } else {
      alert("Invalid OTP. Please check the code sent to your browser alert.");
    }
  };

  // --- Generate Unique ID ---
  const generateUniqueVoterId = () => {
    const aadharPart = formData.aadhar.substring(0, 3);
    const voterPart = formData.voterId.substring(0, 3);
    const phonePart = formData.phone.substring(formData.phone.length - 4);
    return `${aadharPart}${voterPart}${phonePart}`;
  };

  // --- The Core Architecture Flow ---
  const startBlockchainSequence = async () => {
    const uniqueId = generateUniqueVoterId();
    setGeneratedId(uniqueId);
    
    // Reset States
    setTransactionState('PROCESSING');
    setConsensusNodes({ UIDAI: 'idle', ECI: 'idle', ADMIN: 'idle' });
    setLogs([]);

    // 1. IPFS
    setProcessingStatus("Uploading Biometrics to IPFS...");
    addLog("Hashing Face Data (SHA-256)...");
    const faceCid = await uploadToIPFS(faceCaptured || '');
    
    let fingerCid = undefined;
    if (disabilityStatus === 'HANDS') {
      addLog("Hashing Fingerprint Data...");
      fingerCid = await uploadToIPFS('fingerprint-data');
    } else {
      addLog("Skipping Fingerprint (Disability Status: No Hands)...");
    }
    
    addLog(`IPFS CIDs: Face(${faceCid.substring(0,6)}...)`);

    // 2. Encryption
    setProcessingStatus("Encrypting Payload (AES-256-GCM)...");
    const key = await generateKey();
    
    const voterObject: Voter = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        aadhar: formData.aadhar,
        voterId: formData.voterId,
        generatedVoterId: uniqueId,
        disabilityStatus: disabilityStatus,
        status: VoterStatus.REGISTERED,
        biometrics: { faceHash: faceCid, fingerprintHash: fingerCid }
    };

    const { cipherText, iv } = await encryptData(voterObject, key);
    addLog(`Data Encrypted. IV: ${iv.substring(0,8)}... Payload Secure.`);

    // 3. Smart Contract & Consensus Simulation (Visuals)
    setProcessingStatus("Executing Smart Contract Logic...");
    const consensusReached = await simulateSmartContractProcessing(cipherText, 'REGISTRATION', (msg, nodes) => {
      if(msg) setProcessingStatus(msg);
      setConsensusNodes({...nodes});
      if(msg) addLog(msg);
    });

    // 4. Actual Smart Contract Write (Logic)
    if (consensusReached) {
      setProcessingStatus("Writing to Immutable Ledger...");
      const result = await smartContractInstance.registerVoter(voterObject, cipherText);
      
      if (result.success) {
        addLog("Block Mined. Transaction Confirmed.");
        setProcessingStatus("Registration Successful!");
        setTransactionState('SUCCESS');
        
        // Start 20-second countdown
        setCountdown(20);
        
      } else {
        setProcessingStatus("Smart Contract Reverted!");
        setTransactionState('REVERTED');
        addLog(result.message);
        // We don't alert here, we show the red UI state as requested
      }
    }
  };

  const getStatusColor = () => {
    if (transactionState === 'REVERTED') return 'text-red-500 border-red-500 bg-red-900/20';
    if (transactionState === 'SUCCESS') return 'text-green-500 border-green-500 bg-green-900/20';
    return 'text-blue-500 border-blue-500 bg-blue-900/20';
  };

  const getLineColor = () => {
    if (transactionState === 'REVERTED') return '#ef4444';
    if (transactionState === 'SUCCESS') return '#22c55e';
    return '#3b82f6';
  };

  const renderNode = (name: string, status: ConsensusStatus, Icon: any) => {
    let color = 'text-slate-500 border-slate-700 bg-slate-900';
    // If overall state is reverted, nodes might stay in their last state or turn red if they failed
    if (transactionState === 'REVERTED') {
        if (status === 'approved') color = 'text-red-400 border-red-500 bg-red-900/10'; // Even approved nodes look part of failed tx
        else if (status === 'faulty') color = 'text-red-500 border-red-600 bg-red-900/30 font-bold';
        else color = 'text-red-900 border-red-900/50 opacity-50';
    } else if (transactionState === 'SUCCESS') {
        color = 'text-green-400 border-green-500 bg-green-900/20 shadow-[0_0_15px_rgba(34,197,94,0.3)]';
    } else {
        // Processing
        if (status === 'verifying') color = 'text-blue-400 border-blue-500 bg-blue-900/20 animate-pulse shadow-[0_0_15px_rgba(59,130,246,0.3)]';
        if (status === 'approved') color = 'text-green-400 border-green-500 bg-green-900/20';
        if (status === 'faulty') color = 'text-red-400 border-red-500 bg-red-900/20';
    }

    return (
      <div className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all duration-500 ${color}`}>
        <Icon size={24} className="mb-2" />
        <div className="font-bold text-xs">{name}</div>
        <div className="text-[10px] uppercase mt-1">{transactionState === 'REVERTED' && status !== 'faulty' ? 'REVERTED' : status}</div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="glass-card rounded-2xl p-8 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 border-b border-slate-700 pb-4">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <UserPlus className="text-blue-500" /> New Voter Registration
            </h2>
            <p className="text-slate-400 text-sm mt-1">Secure enrollment via UIDAI & ECI Consensus</p>
          </div>
          <div className="flex gap-2">
            {[1,2,3,4].map(i => (
              <div key={i} className={`h-2 w-12 rounded-full transition-colors ${step >= i ? 'bg-blue-500' : 'bg-slate-700'}`}/>
            ))}
          </div>
        </div>

        {/* Steps 1, 2, 3 remain unchanged */}
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-8">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm text-slate-400">First Name</label>
                <input name="firstName" onChange={handleInputChange} className="w-full bg-slate-800 border border-slate-600 rounded-lg p-3 focus:border-blue-500 outline-none transition-colors" />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-slate-400">Last Name</label>
                <input name="lastName" onChange={handleInputChange} className="w-full bg-slate-800 border border-slate-600 rounded-lg p-3 focus:border-blue-500 outline-none transition-colors" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm text-slate-400">Aadhar Number (12 Digits)</label>
              <input name="aadhar" maxLength={12} onChange={handleInputChange} className="w-full bg-slate-800 border border-slate-600 rounded-lg p-3 focus:border-blue-500 outline-none transition-colors font-mono" placeholder="XXXX XXXX XXXX" />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-slate-400">Voter ID (EPIC)</label>
              <input name="voterId" onChange={handleInputChange} className="w-full bg-slate-800 border border-slate-600 rounded-lg p-3 focus:border-blue-500 outline-none transition-colors font-mono" />
            </div>
            
            {/* Disability Selection */}
            <div className="space-y-2 pt-2">
               <label className="text-sm text-slate-400 flex items-center gap-2"><Accessibility size={16}/> Physical Disability Status</label>
               <div className="grid grid-cols-2 gap-4">
                 <button 
                   onClick={() => setDisabilityStatus('HANDS')}
                   className={`p-4 rounded-lg border-2 text-sm font-bold transition-all ${disabilityStatus === 'HANDS' ? 'border-blue-500 bg-blue-900/20 text-white' : 'border-slate-700 bg-slate-800 text-slate-400'}`}
                 >
                   I have functioning hands
                   <div className="text-[10px] font-normal opacity-70 mt-1">Face + Fingerprint Required</div>
                 </button>
                 <button 
                   onClick={() => setDisabilityStatus('NO_HANDS')}
                   className={`p-4 rounded-lg border-2 text-sm font-bold transition-all ${disabilityStatus === 'NO_HANDS' ? 'border-blue-500 bg-blue-900/20 text-white' : 'border-slate-700 bg-slate-800 text-slate-400'}`}
                 >
                   I do not have functioning hands
                   <div className="text-[10px] font-normal opacity-70 mt-1">Only Face Authentication Required</div>
                 </button>
               </div>
            </div>

            <button onClick={() => setStep(2)} disabled={!formData.aadhar} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-lg font-bold text-lg shadow-lg shadow-blue-600/20 transition-all">
              Proceed to Biometrics
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="grid md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-right-8">
            <div className="glass-panel p-4 rounded-xl flex flex-col items-center justify-center min-h-[300px] border border-slate-600">
              <h3 className="text-blue-400 font-bold mb-4 flex items-center gap-2"><Camera /> Face Verification</h3>
              {!faceCaptured ? (
                isCameraOpen ? (
                   <div className="relative w-full h-full rounded overflow-hidden">
                     <video ref={videoRef} autoPlay muted className="w-full h-48 object-cover" />
                     <button onClick={captureFace} className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-white text-black px-4 py-1 rounded-full text-sm font-bold">Capture</button>
                   </div>
                ) : (
                  <button onClick={startCamera} className="bg-slate-800 p-8 rounded-full hover:bg-slate-700 transition-colors">
                    <Camera size={40} className="text-slate-400" />
                  </button>
                )
              ) : (
                <div className="relative">
                   <img src={faceCaptured} className="w-full h-48 object-cover rounded-lg border-2 border-green-500" />
                   <div className="absolute top-2 right-2 bg-green-500 text-black text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1"><CheckCircle size={12}/> Verified</div>
                </div>
              )}
            </div>

            {disabilityStatus === 'HANDS' ? (
              <div className="glass-panel p-4 rounded-xl flex flex-col items-center justify-center min-h-[300px] border border-slate-600">
                <h3 className="text-blue-400 font-bold mb-4 flex items-center gap-2"><Fingerprint /> Biometric Scan</h3>
                <button 
                  onClick={() => setFingerprintCaptured(true)}
                  className={`w-32 h-32 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${fingerprintCaptured ? 'border-green-500 bg-green-500/20 shadow-[0_0_20px_rgba(34,197,94,0.4)]' : 'border-slate-600 hover:border-blue-500'}`}
                >
                  <Fingerprint size={64} className={fingerprintCaptured ? "text-green-500" : "text-slate-500"} />
                </button>
                <p className="mt-4 text-sm text-slate-400">{fingerprintCaptured ? "Fingerprint Hash Generated" : "Click sensor to scan"}</p>
              </div>
            ) : (
              <div className="glass-panel p-4 rounded-xl flex flex-col items-center justify-center min-h-[300px] border border-slate-600 opacity-50">
                 <h3 className="text-slate-500 font-bold mb-4 flex items-center gap-2"><Fingerprint /> Biometric Scan</h3>
                 <div className="w-32 h-32 rounded-full flex items-center justify-center border-2 border-dashed border-slate-700 bg-slate-900">
                    <Accessibility size={40} className="text-slate-600" />
                 </div>
                 <p className="mt-4 text-sm text-slate-500 text-center">Skipped due to disability status.<br/>(No Hands)</p>
              </div>
            )}

            <div className="col-span-2 flex gap-4">
              <button onClick={() => setStep(1)} className="flex-1 py-4 rounded-lg border border-slate-600 hover:bg-slate-800 transition-colors">Back</button>
              <button 
                onClick={() => setStep(3)} 
                disabled={!faceCaptured || (disabilityStatus === 'HANDS' && !fingerprintCaptured)} 
                className="flex-1 bg-blue-600 hover:bg-blue-700 py-4 rounded-lg font-bold disabled:opacity-50 transition-all"
              >
                Proceed to Verification
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="max-w-md mx-auto space-y-6 animate-in fade-in slide-in-from-right-8 text-center">
            <div className="w-20 h-20 bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <Smartphone size={40} className="text-blue-400" />
            </div>
            <h3 className="text-xl font-bold">Mobile Verification (OTP)</h3>
            <p className="text-slate-400 text-sm">We will send a secure One Time Password to your device.<br/>Please ensure you are the owner of this number.</p>
            
            <div className="flex gap-2">
               <input 
                  placeholder="+91 XXXXX XXXXX" 
                  value={formData.phone}
                  className="flex-1 bg-slate-800 border border-slate-600 rounded-lg p-3"
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
               />
               <button onClick={handleSendOTP} disabled={isSendingOtp} className="bg-slate-700 hover:bg-slate-600 px-4 rounded-lg font-bold">
                 {isSendingOtp ? <Loader2 className="animate-spin"/> : "Send OTP"}
               </button>
            </div>

            <input 
              placeholder="Enter Received OTP" 
              className="w-full bg-slate-800 border border-slate-600 rounded-lg p-3 text-center letter-spacing-4 text-xl font-mono"
              onChange={(e) => setFormData({...formData, otp: e.target.value})}
            />

            <button onClick={handleVerifyOTP} className="w-full bg-green-600 hover:bg-green-700 py-4 rounded-lg font-bold shadow-lg shadow-green-600/20 transition-all">
              Verify & Register on Blockchain
            </button>
          </div>
        )}

        {step === 4 && (
          <div className="animate-in fade-in zoom-in duration-500">
             {/* Architecture Visualizer - Updated for Dynamic Colors */}
             <div className={`relative h-64 rounded-xl border-2 mb-6 overflow-hidden p-8 flex items-center justify-between transition-colors duration-500 ${
                 transactionState === 'REVERTED' ? 'bg-red-950/30 border-red-900' : 
                 transactionState === 'SUCCESS' ? 'bg-green-950/30 border-green-900' : 
                 'bg-slate-900/50 border-slate-700'
             }`}>
                {/* Lines */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  <defs>
                    <linearGradient id="processingGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="transparent" />
                      <stop offset="50%" stopColor={getLineColor()} />
                      <stop offset="100%" stopColor="transparent" />
                    </linearGradient>
                  </defs>
                  {/* Main Flow Line */}
                  <path d="M100 128 L 300 128" stroke={getLineColor()} strokeWidth="2" strokeDasharray="6 4" className={transactionState === 'PROCESSING' ? "animate-pulse" : ""} />
                  {/* Branch Lines */}
                  <path d="M300 128 L 700 128" stroke={getLineColor()} strokeWidth="2" strokeDasharray="6 4" className={transactionState === 'PROCESSING' ? "animate-pulse" : ""} />
                </svg>

                {/* Smart Contract Node */}
                <div className="relative z-10 text-center">
                   <div className={`w-16 h-16 rounded-xl flex items-center justify-center mx-auto shadow-lg transition-all duration-500 ${getStatusColor()}`}>
                     {transactionState === 'REVERTED' ? <XCircle className="text-white"/> : <FileCode className="text-white" />}
                   </div>
                   <div className={`mt-2 text-xs font-bold ${transactionState === 'REVERTED' ? 'text-red-500' : 'text-white'}`}>Smart Contract</div>
                </div>

                {/* Cloud Machine Node */}
                <div className="relative z-10 text-center">
                   <div className={`w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto border-4 transition-all duration-500 ${
                       transactionState === 'PROCESSING' ? 'border-blue-500 animate-pulse-node shadow-[0_0_30px_rgba(59,130,246,0.5)]' : 
                       transactionState === 'REVERTED' ? 'border-red-500 shadow-[0_0_30px_rgba(239,68,68,0.5)]' :
                       'border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.5)]'
                   }`}>
                     {transactionState === 'REVERTED' ? <AlertTriangle size={40} className="text-red-500" /> : <Cpu size={40} className={transactionState === 'SUCCESS' ? "text-green-400" : "text-blue-400"} />}
                   </div>
                   <div className="mt-2 text-xs font-bold">Cloud Machine</div>
                </div>

                {/* Consensus Nodes */}
                <div className="relative z-10 flex flex-col gap-4">
                   {renderNode('UIDAI', consensusNodes.UIDAI, Database)}
                   {renderNode('ECI', consensusNodes.ECI, Server)}
                   {renderNode('ADMIN', consensusNodes.ADMIN, ShieldCheck)}
                </div>
             </div>

             {/* Status Bar */}
             <div className={`bg-black/40 border rounded-lg p-4 font-mono text-sm h-48 overflow-y-auto mb-4 transition-colors ${transactionState === 'REVERTED' ? 'border-red-900/50' : 'border-slate-800'}`}>
                {logs.map((l, i) => (
                  <div key={i} className={`mb-1 border-l-2 pl-2 ${l.includes("REVERTED") || l.includes("Rejected") ? "text-red-400 border-red-500" : "text-green-400/80 border-green-500/30"}`}>
                    {l}
                  </div>
                ))}
                <div className={`${transactionState === 'REVERTED' ? 'text-red-500' : 'text-blue-400'} animate-pulse`}>_ {processingStatus}</div>
             </div>

             {/* Reverted State UI */}
             {transactionState === 'REVERTED' && (
                <div className="bg-red-900/20 border border-red-500 rounded-xl p-6 text-center animate-in slide-in-from-bottom-4">
                   <h3 className="text-lg font-bold text-red-400 mb-2 flex items-center justify-center gap-2">
                     <XCircle /> Registration Failed
                   </h3>
                   <p className="text-red-200/70 mb-4">The Smart Contract rejected the transaction due to CIA traits violation or Consensus failure.</p>
                   <button 
                     onClick={() => {setStep(1); setTransactionState('IDLE');}} 
                     className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-bold transition-colors"
                   >
                     Try Again
                   </button>
                </div>
             )}

             {/* Success State UI */}
             {transactionState === 'SUCCESS' && (
                <div className="bg-blue-900/30 border border-blue-500 rounded-xl p-6 text-center animate-in slide-in-from-bottom-4">
                   <h3 className="text-lg font-bold text-white mb-2 flex items-center justify-center gap-2">
                     <CheckCircle className="text-green-500"/> Registration Complete
                   </h3>
                   <p className="text-slate-300 mb-4">Use the following Unique ID to log in to the voting booth:</p>
                   
                   <div className="flex items-center justify-center gap-2 mb-4">
                     <div className="text-3xl font-mono font-bold text-blue-400 bg-slate-900 px-6 py-3 rounded-lg border border-slate-700 select-all">
                       {generatedId}
                     </div>
                     <button 
                       onClick={() => {navigator.clipboard.writeText(generatedId); alert("ID Copied to clipboard!");}}
                       className="p-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors"
                       title="Copy to Clipboard"
                     >
                       <Copy size={20}/>
                     </button>
                   </div>
                   
                   <p className="text-xs text-slate-500 mt-2 mb-6">(Aadhar First 3 + Voter ID First 3 + Phone Last 4)</p>
                   
                   {/* Countdown Timer UI */}
                   {countdown !== null && (
                     <div className="max-w-sm mx-auto bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                       <div className="flex items-center justify-center gap-2 text-yellow-400 font-mono font-bold text-lg mb-1">
                         <Timer className="animate-pulse" /> {countdown}s
                       </div>
                       <div className="text-xs text-yellow-200/70">
                         Please copy your ID. Redirecting to voting booth automatically.
                       </div>
                       <div className="w-full bg-slate-800 h-1 mt-3 rounded-full overflow-hidden">
                         <div 
                           className="h-full bg-yellow-500 transition-all duration-1000 ease-linear" 
                           style={{width: `${(countdown / 20) * 100}%`}}
                         />
                       </div>
                     </div>
                   )}

                   <button 
                     onClick={() => onRegister()} 
                     className="mt-6 text-slate-400 hover:text-white text-xs underline"
                   >
                     I have saved my ID, continue now
                   </button>
                </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RegistrationForm;
