import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload, 
  User, 
  GraduationCap, 
  Calendar,
  Hash,
  Wallet,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  FileText,
  Shield
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

import { apiService } from '../lib/api';
import { web3Service } from '../lib/web3';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';

interface MintFormData {
  studentName: string;
  studentEmail: string;
  studentId: string;
  degree: string;
  graduationDate: string;
  recipientAddress: string;
  universityName: string;
}

interface MintStep {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const MintCertificate: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [certificateFile, setCertificateFile] = useState<File | null>(null);
  const [certificatePreview, setCertificatePreview] = useState<string>('');
  const [mintResult, setMintResult] = useState<{
    transactionHash: string;
    tokenId: string;
    certificateHash: string;
  } | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const { register, handleSubmit, formState: { errors }, watch, getValues } = useForm<MintFormData>({
    defaultValues: {
      universityName: 'MIT', // Demo default
      recipientAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8' // Demo recipient
    }
  });

  const steps: MintStep[] = [
    {
      title: 'Upload Certificate',
      description: 'Upload the certificate document or image',
      icon: <Upload className="w-6 h-6" />
    },
    {
      title: 'Student Information',
      description: 'Enter student and degree details',
      icon: <User className="w-6 h-6" />
    },
    {
      title: 'Generate Hash',
      description: 'Create cryptographic hash and metadata',
      icon: <Hash className="w-6 h-6" />
    },
    {
      title: 'Mint NFT',
      description: 'Sign transaction and mint certificate',
      icon: <Wallet className="w-6 h-6" />
    }
  ];

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a valid image or PDF file');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    setCertificateFile(file);

    // Create preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCertificatePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setCertificatePreview(''); // PDF preview not supported in this demo
    }

    toast.success('Certificate file uploaded successfully');
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const generateCertificateHash = (formData: MintFormData) => {
    const metadata = {
      studentName: formData.studentName,
      studentEmail: formData.studentEmail,
      studentId: formData.studentId,
      degree: formData.degree,
      graduationDate: formData.graduationDate,
      universityName: formData.universityName,
      issuedAt: new Date().toISOString(),
      fileName: certificateFile?.name || 'certificate.pdf'
    };

    // In production, this would include the actual file hash
    const dataString = JSON.stringify(metadata, Object.keys(metadata).sort());
    return web3Service.generateCertificateHash(metadata);
  };

  const onSubmit = async (formData: MintFormData) => {
    setLoading(true);

    try {
      // Step 3: Generate hash and metadata
      if (currentStep === 2) {
        // Show hash generation step
        toast.success('Certificate hash generated successfully');
        nextStep();
        setLoading(false);
        return;
      }

      // Step 4: Mint NFT
      if (currentStep === 3) {
        const certificateHash = generateCertificateHash(formData);
        
        // Mock IPFS upload
        const ipfsURI = `ipfs://QmDemo${Date.now()}`;
        
        // Hash student email for privacy
        const studentEmailHash = web3Service.generateCertificateHash({ email: formData.studentEmail });

        toast.loading('Minting certificate... Please confirm in MetaMask');

        // Mint certificate via smart contract
        const transactionHash = await web3Service.mintCertificate(
          formData.recipientAddress,
          ipfsURI,
          certificateHash,
          studentEmailHash
        );

        // Mock token ID (in production this would come from the transaction receipt)
        const tokenId = Math.floor(Math.random() * 10000).toString();

        setMintResult({
          transactionHash,
          tokenId,
          certificateHash
        });

        setShowSuccessModal(true);
        toast.success('Certificate minted successfully!');
      }
    } catch (error: any) {
      console.error('Minting error:', error);
      toast.error('Failed to mint certificate: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const isStepValid = (step: number): boolean => {
    switch (step) {
      case 0:
        return !!certificateFile;
      case 1:
        const formData = getValues();
        return !!(
          formData.studentName &&
          formData.studentEmail &&
          formData.studentId &&
          formData.degree &&
          formData.graduationDate &&
          formData.recipientAddress &&
          formData.universityName
        );
      case 2:
        return true; // Hash generation step
      case 3:
        return true; // Minting step
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 mb-6">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          
          <h1 className="text-3xl font-bold mb-4">
            Mint Certificate NFT
          </h1>
          
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Create a secure, verifiable NFT certificate for your student. 
            Follow the steps below to mint the credential on the blockchain.
          </p>
        </motion.div>

        {/* Progress Steps */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="flex items-center justify-center space-x-4 mb-8">
            {steps.map((step, index) => (
              <div key={index} className="flex items-center">
                <div className={`
                  flex items-center justify-center w-12 h-12 rounded-full transition-all duration-300
                  ${index <= currentStep 
                    ? 'bg-primary-500 text-white' 
                    : 'glass text-gray-400'
                  }
                `}>
                  {index < currentStep ? (
                    <CheckCircle className="w-6 h-6" />
                  ) : (
                    step.icon
                  )}
                </div>
                
                {index < steps.length - 1 && (
                  <div className={`
                    w-16 h-1 mx-2 transition-all duration-300
                    ${index < currentStep 
                      ? 'bg-primary-500' 
                      : 'bg-gray-300 dark:bg-gray-600'
                    }
                  `} />
                )}
              </div>
            ))}
          </div>

          <div className="text-center">
            <h2 className="text-xl font-semibold mb-2">
              {steps[currentStep].title}
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              {steps[currentStep].description}
            </p>
          </div>
        </motion.div>

        {/* Step Content */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard>
                {/* Step 0: File Upload */}
                {currentStep === 0 && (
                  <div className="text-center">
                    {!certificateFile ? (
                      <div>
                        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl p-12 mb-6">
                          <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                          <h3 className="text-lg font-semibold mb-2">
                            Upload Certificate Document
                          </h3>
                          <p className="text-gray-600 dark:text-gray-300 mb-6">
                            Drag and drop your file here, or click to browse
                          </p>
                          
                          <label className="inline-flex items-center space-x-2 px-6 py-3 glass-button bg-primary-500/20 text-primary-400 cursor-pointer">
                            <Upload className="w-5 h-5" />
                            <span>Choose File</span>
                            <input
                              type="file"
                              onChange={handleFileUpload}
                              accept="image/*,application/pdf"
                              className="hidden"
                            />
                          </label>
                        </div>
                        
                        <p className="text-sm text-gray-500">
                          Supported formats: PNG, JPG, GIF, PDF (Max: 5MB)
                        </p>
                      </div>
                    ) : (
                      <div>
                        <div className="glass rounded-2xl p-6 mb-6">
                          <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                          <h3 className="text-lg font-semibold mb-2">
                            File Uploaded Successfully
                          </h3>
                          <p className="text-gray-600 dark:text-gray-300 mb-4">
                            {certificateFile.name} ({(certificateFile.size / 1024 / 1024).toFixed(2)} MB)
                          </p>
                          
                          {certificatePreview && (
                            <div className="mb-4">
                              <img 
                                src={certificatePreview} 
                                alt="Certificate preview"
                                className="max-w-full h-48 object-contain mx-auto rounded-lg"
                              />
                            </div>
                          )}
                          
                          <button
                            type="button"
                            onClick={() => {
                              setCertificateFile(null);
                              setCertificatePreview('');
                            }}
                            className="text-red-400 hover:text-red-300 text-sm"
                          >
                            Remove file
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Step 1: Student Information */}
                {currentStep === 1 && (
                  <div className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Student Name *
                        </label>
                        <input
                          {...register('studentName', { required: 'Student name is required' })}
                          className="w-full px-4 py-3 glass rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                          placeholder="John Smith"
                        />
                        {errors.studentName && (
                          <p className="text-red-400 text-sm mt-1">{errors.studentName.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Student Email *
                        </label>
                        <input
                          type="email"
                          {...register('studentEmail', { 
                            required: 'Student email is required',
                            pattern: {
                              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                              message: 'Invalid email address'
                            }
                          })}
                          className="w-full px-4 py-3 glass rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                          placeholder="john@university.edu"
                        />
                        {errors.studentEmail && (
                          <p className="text-red-400 text-sm mt-1">{errors.studentEmail.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Student ID *
                        </label>
                        <input
                          {...register('studentId', { required: 'Student ID is required' })}
                          className="w-full px-4 py-3 glass rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                          placeholder="STU2024001"
                        />
                        {errors.studentId && (
                          <p className="text-red-400 text-sm mt-1">{errors.studentId.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">
                          University Name *
                        </label>
                        <input
                          {...register('universityName', { required: 'University name is required' })}
                          className="w-full px-4 py-3 glass rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                          placeholder="Massachusetts Institute of Technology"
                        />
                        {errors.universityName && (
                          <p className="text-red-400 text-sm mt-1">{errors.universityName.message}</p>
                        )}
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium mb-2">
                          Degree *
                        </label>
                        <input
                          {...register('degree', { required: 'Degree is required' })}
                          className="w-full px-4 py-3 glass rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                          placeholder="Bachelor of Computer Science"
                        />
                        {errors.degree && (
                          <p className="text-red-400 text-sm mt-1">{errors.degree.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Graduation Date *
                        </label>
                        <input
                          type="date"
                          {...register('graduationDate', { required: 'Graduation date is required' })}
                          className="w-full px-4 py-3 glass rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                        />
                        {errors.graduationDate && (
                          <p className="text-red-400 text-sm mt-1">{errors.graduationDate.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Recipient Wallet Address *
                        </label>
                        <input
                          {...register('recipientAddress', { 
                            required: 'Recipient address is required',
                            pattern: {
                              value: /^0x[a-fA-F0-9]{40}$/,
                              message: 'Invalid Ethereum address'
                            }
                          })}
                          className="w-full px-4 py-3 glass rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-primary-500/50 font-mono text-sm"
                          placeholder="0x..."
                        />
                        {errors.recipientAddress && (
                          <p className="text-red-400 text-sm mt-1">{errors.recipientAddress.message}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 2: Generate Hash */}
                {currentStep === 2 && (
                  <div className="text-center">
                    <Hash className="w-16 h-16 text-primary-400 mx-auto mb-6" />
                    <h3 className="text-xl font-semibold mb-4">
                      Generate Certificate Hash
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 mb-6">
                      We'll create a cryptographic hash of your certificate and metadata. 
                      This hash will be stored on the blockchain for verification.
                    </p>
                    
                    <div className="glass rounded-lg p-6 mb-6 text-left">
                      <h4 className="font-semibold mb-4">Certificate Metadata</h4>
                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="opacity-70">Student:</span> {watch('studentName')}
                        </div>
                        <div>
                          <span className="opacity-70">Degree:</span> {watch('degree')}
                        </div>
                        <div>
                          <span className="opacity-70">University:</span> {watch('universityName')}
                        </div>
                        <div>
                          <span className="opacity-70">Date:</span> {watch('graduationDate')}
                        </div>
                        <div className="md:col-span-2">
                          <span className="opacity-70">File:</span> {certificateFile?.name}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                      <Shield className="w-4 h-4" />
                      <span>Hash will be generated using SHA-256 cryptographic algorithm</span>
                    </div>
                  </div>
                )}

                {/* Step 3: Mint NFT */}
                {currentStep === 3 && (
                  <div className="text-center">
                    <Wallet className="w-16 h-16 text-primary-400 mx-auto mb-6" />
                    <h3 className="text-xl font-semibold mb-4">
                      Sign Transaction
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 mb-6">
                      Connect your MetaMask wallet and sign the transaction to mint the certificate NFT. 
                      This will create a permanent record on the blockchain.
                    </p>
                    
                    <div className="glass rounded-lg p-6 mb-6">
                      <h4 className="font-semibold mb-4">Transaction Summary</h4>
                      <div className="space-y-3 text-sm text-left">
                        <div className="flex justify-between">
                          <span className="opacity-70">Certificate for:</span>
                          <span>{watch('studentName')}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="opacity-70">Degree:</span>
                          <span>{watch('degree')}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="opacity-70">Recipient:</span>
                          <span className="font-mono text-xs">{watch('recipientAddress')?.slice(0, 10)}...</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="opacity-70">Gas Fee:</span>
                          <span>~0.001 ETH</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </GlassCard>
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex justify-between items-center mt-8">
            <button
              type="button"
              onClick={prevStep}
              disabled={currentStep === 0}
              className="flex items-center space-x-2 px-6 py-3 glass-button disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            {currentStep < steps.length - 1 ? (
              <button
                type="button"
                onClick={nextStep}
                disabled={!isStepValid(currentStep)}
                className="flex items-center space-x-2 px-6 py-3 glass-button bg-primary-500/20 text-primary-400 hover:bg-primary-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading || !isStepValid(currentStep)}
                className="flex items-center space-x-2 px-6 py-3 glass-button bg-primary-500/20 text-primary-400 hover:bg-primary-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
                    <span>Minting...</span>
                  </>
                ) : (
                  <>
                    <Wallet className="w-4 h-4" />
                    <span>Mint Certificate</span>
                  </>
                )}
              </button>
            )}
          </div>
        </form>

        {/* Success Modal */}
        {mintResult && (
          <Modal
            isOpen={showSuccessModal}
            onClose={() => setShowSuccessModal(false)}
            size="lg"
          >
            <div className="p-8 text-center">
              <div className="inline-flex p-4 rounded-full bg-green-500/20 mb-6">
                <CheckCircle className="w-12 h-12 text-green-400" />
              </div>

              <h2 className="text-2xl font-bold mb-4">
                Certificate Minted Successfully!
              </h2>

              <p className="text-gray-600 dark:text-gray-300 mb-8">
                The certificate NFT has been created and stored on the blockchain. 
                Share the details below with the student.
              </p>

              <div className="space-y-4 mb-8">
                <div className="glass rounded-lg p-4 text-left">
                  <div className="text-sm opacity-70 mb-1">Token ID</div>
                  <div className="font-mono">#{mintResult.tokenId}</div>
                </div>

                <div className="glass rounded-lg p-4 text-left">
                  <div className="text-sm opacity-70 mb-1">Certificate Hash</div>
                  <div className="font-mono text-sm break-all">
                    {mintResult.certificateHash}
                  </div>
                </div>

                <div className="glass rounded-lg p-4 text-left">
                  <div className="text-sm opacity-70 mb-1">Transaction Hash</div>
                  <div className="font-mono text-sm break-all">
                    {mintResult.transactionHash}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => navigator.clipboard.writeText(mintResult.certificateHash)}
                  className="flex-1 glass-button"
                >
                  Copy Certificate Hash
                </button>
                
                <button
                  onClick={() => window.open(`/certificate/${mintResult.tokenId}`, '_blank')}
                  className="flex-1 glass-button bg-primary-500/20 text-primary-400"
                >
                  View Certificate
                </button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </div>
  );
};

export default MintCertificate;