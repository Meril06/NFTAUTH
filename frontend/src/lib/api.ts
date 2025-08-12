import toast from 'react-hot-toast';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

class ApiService {
  private baseURL: string;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Add auth token if available
    const token = localStorage.getItem('credify-token');
    if (token) {
      config.headers = {
        ...config.headers,
        'Authorization': `Bearer ${token}`,
      };
    }

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data: ApiResponse<T> = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || data.message || 'API request failed');
      }

      return data.data as T;
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // Auth endpoints
  async adminLogin(email: string, password: string): Promise<{ token: string; admin: any }> {
    const response = await this.request<{ token: string; admin: any }>('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    // Store token
    localStorage.setItem('credify-token', response.token);
    
    return response;
  }

  async adminRegister(email: string, password: string, name: string): Promise<{ token: string; admin: any }> {
    const response = await this.request<{ token: string; admin: any }>('/admin/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });

    // Store token
    localStorage.setItem('credify-token', response.token);
    
    return response;
  }

  // University endpoints
  async registerUniversity(universityData: {
    domain: string;
    displayName: string;
    contactEmail: string;
    description?: string;
  }): Promise<any> {
    return this.request('/university/register', {
      method: 'POST',
      body: JSON.stringify(universityData),
    });
  }

  async getUniversities(): Promise<any[]> {
    return this.request('/universities');
  }

  async createUniversityWallet(universityId: string): Promise<{ address: string; privateKey: string }> {
    return this.request(`/university/${universityId}/create-wallet`, {
      method: 'POST',
    });
  }

  // Certificate endpoints
  async mintCertificate(certificateData: {
    recipientAddress: string;
    ipfsURI: string;
    certificateHash: string;
    studentEmailHash: string;
    metadata: any;
  }): Promise<{ transactionHash: string; tokenId: string }> {
    return this.request('/certs/mint', {
      method: 'POST',
      body: JSON.stringify(certificateData),
    });
  }

  async searchCertificateByHash(hash: string): Promise<any> {
    return this.request(`/certs/search?hash=${encodeURIComponent(hash)}`);
  }

  async getCertificate(tokenId: string): Promise<any> {
    return this.request(`/certs/${tokenId}`);
  }

  // IPFS endpoints
  async uploadToIPFS(file: File): Promise<{ ipfsHash: string; ipfsURI: string }> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${this.baseURL}/ipfs/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('credify-token')}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Failed to upload to IPFS');
    }

    const data = await response.json();
    return data.data;
  }

  // Utility methods
  logout() {
    localStorage.removeItem('credify-token');
    toast.success('Logged out successfully');
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('credify-token');
  }

  getToken(): string | null {
    return localStorage.getItem('credify-token');
  }
}

// Export singleton instance
export const apiService = new ApiService();

// Types
export interface University {
  id: string;
  domain: string;
  displayName: string;
  contactEmail: string;
  description?: string;
  issuerAddress?: string;
  isAuthorized: boolean;
  createdAt: string;
}

export interface Certificate {
  tokenId: string;
  ipfsURI: string;
  certificateHash: string;
  issuer: string;
  recipient: string;
  issuedAt: string;
  metadata: {
    studentName: string;
    studentEmail: string;
    degree: string;
    graduationDate: string;
    studentId: string;
    universityName: string;
  };
}

export interface CertificateMetadata {
  name: string;
  description: string;
  image: string;
  attributes: Array<{
    trait_type: string;
    value: string;
  }>;
}