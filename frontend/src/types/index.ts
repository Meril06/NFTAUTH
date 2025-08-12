// Global type definitions for Credify frontend

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'university' | 'student';
  createdAt: string;
}

export interface University {
  id: string;
  domain: string;
  displayName: string;
  contactEmail: string;
  description?: string;
  issuerAddress?: string;
  isAuthorized: boolean;
  createdAt: string;
  authorizedAt?: string;
  authorizedBy?: string;
  apiKey?: string;
}

export interface Certificate {
  id: string;
  tokenId: string;
  certificateHash: string;
  ipfsURI: string;
  issuer: string;
  recipient: string;
  issuedAt: string;
  transactionHash?: string;
  blockNumber?: string;
  metadata: CertificateMetadata;
}

export interface CertificateMetadata {
  studentName: string;
  studentEmail: string;
  studentId: string;
  degree: string;
  universityName: string;
  graduationDate: string;
  issuedBy?: string;
  blockchainVerified?: boolean;
}

export interface BlockchainData {
  transactionHash: string;
  blockNumber: string;
  networkName: string;
  gasUsed?: string;
  confirmations?: number;
}

export interface VerificationResult {
  verified: boolean;
  certificate?: Certificate;
  blockchainData?: BlockchainData;
  error?: string;
}

export interface IPFSFile {
  id: string;
  ipfsHash: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  uploadedBy: string;
  uploadedAt: string;
  pinned: boolean;
  pinnedAt?: string;
  gatewayUrl?: string;
}

export interface WalletInfo {
  address: string;
  balance?: string;
  network?: string;
  connected: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Form types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
}

export interface UniversityRegistrationForm {
  domain: string;
  displayName: string;
  contactEmail: string;
  description?: string;
}

export interface MintCertificateForm {
  studentName: string;
  studentEmail: string;
  studentId: string;
  degree: string;
  graduationDate: string;
  recipientAddress: string;
  universityName: string;
  certificateFile?: File;
}

// Theme types
export type Theme = 'light' | 'dark';

export interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

// Toast types
export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

// Modal types
export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  closeOnBackdrop?: boolean;
}

// Component prop types
export interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  padding?: 'sm' | 'md' | 'lg' | 'xl';
  headerActions?: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export interface CertificateCardProps {
  certificate: Certificate;
  showActions?: boolean;
  compact?: boolean;
  onClick?: () => void;
}

export interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  loading?: boolean;
  className?: string;
}

// Error types
export interface AppError {
  code: string;
  message: string;
  details?: any;
}

// Navigation types
export interface NavLink {
  to: string;
  label: string;
  icon?: React.ReactNode;
  external?: boolean;
}

// Statistics types
export interface DashboardStats {
  totalCertificates: number;
  totalStudents: number;
  totalUniversities: number;
  recentVerifications: number;
  monthlyGrowth: number;
}

// Contract types
export interface ContractInfo {
  address: string;
  network: string;
  blockNumber: number;
  deployedAt: string;
}

// IPFS types
export interface IPFSUploadResult {
  ipfsHash: string;
  ipfsURI: string;
  fileName: string;
  fileSize: number;
  gatewayUrl: string;
}

// Utility types
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface LoadingState {
  status: Status;
  error?: string;
}

// Event types
export interface CertificateMintedEvent {
  tokenId: string;
  issuer: string;
  recipient: string;
  certificateHash: string;
  ipfsURI: string;
  transactionHash: string;
  blockNumber: number;
}

// Search and filter types
export interface SearchFilters {
  query?: string;
  university?: string;
  degree?: string;
  dateFrom?: string;
  dateTo?: string;
  verified?: boolean;
}

export interface SortOptions {
  field: string;
  direction: 'asc' | 'desc';
}

// Export all types as a namespace for easier imports
export * from './index';