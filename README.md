# NFTAUTH - NFT Academic Credentials

A Web3 system where authorized universities mint NFT-based academic credentials. Universities register through an admin panel, mint certificates as NFTs, and generate cryptographic hashes for students. Recruiters can verify credentials by searching with the hash.

## Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │ Smart Contract  │
│  (React/Vite)   │◄──►│ (Node/Express)  │◄──►│   (Solidity)    │
│                 │    │                 │    │                 │
│ • Admin Panel   │    │ • Auth Routes   │    │ • ERC-721 NFTs  │
│ • Uni Dashboard │    │ • Cert Minting  │    │ • Access Control│
│ • Student View  │    │ • Hash Search   │    │ • Verification  │
│ • Recruiter UI  │    │ • IPFS Mock     │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
          │                        │                        │
          └────────────────────────┼────────────────────────┘
                                   │
                            ┌─────────────┐
                            │   Hardhat   │
                            │ Local Node  │
                            └─────────────┘
```

## Features

- 🎨 **Beautiful Glassmorphism UI** - Modern glass-effect design with dark/light themes
- 🔐 **Wallet Integration** - MetaMask connection with ethers.js
- 🏛️ **University Management** - Admin authorization and domain-bound wallets
- 📜 **NFT Certificates** - ERC-721 tokens with cryptographic verification
- 🔍 **Hash-based Search** - Recruiters verify credentials with certificate hashes
- 📱 **Responsive Design** - Works seamlessly across all devices
- ⚡ **Local Development** - Complete local blockchain environment

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- MetaMask browser extension

### Installation

```bash
# Clone and install dependencies
git clone <repository-url>
cd credify-nft-credentials
npm run install:all

# Copy environment variables
cp .env.example .env

# Start the development environment
npm run dev
```

This will start:
- Hardhat local blockchain on `http://localhost:8545`
- Backend API on `http://localhost:3001`
- Frontend on `http://localhost:5173`

### Initial Setup

```bash
# Deploy contracts and seed demo data
npm run setup
```

### Demo Flow

1. **Connect Wallet**: Use MetaMask to connect to the local Hardhat network
2. **Admin Login**: Access admin panel at `/admin` (admin@credify.io / admin123)
3. **Register University**: Add a university with domain verification
4. **Mint Certificate**: Navigate to university dashboard and mint a demo certificate
5. **Verify Certificate**: Use the recruiter search to verify by hash

## Development Commands

```bash
# Start all services
npm run dev

# Run tests
npm run test

# Build for production
npm run build

# Lint code
npm run lint

# Deploy to local network
npm run deploy:local

# Seed demo data
npm run seed
```

## Project Structure

```
/
├── frontend/          # React + Vite frontend
│   ├── src/
│   │   ├── pages/     # Application pages
│   │   ├── components/ # Reusable UI components
│   │   ├── lib/       # Utilities and helpers
│   │   └── styles/    # CSS and design tokens
├── backend/           # Node.js + Express API
│   ├── routes/        # API endpoints
│   ├── services/      # Business logic
│   └── db/           # Database and seeds
├── contracts/         # Solidity smart contracts
│   ├── contracts/     # Contract source code
│   ├── scripts/       # Deployment scripts
│   └── test/         # Contract tests
└── scripts/          # Development utilities
```

## Smart Contract Details

### CredifyCertificate.sol

The main contract inherits from OpenZeppelin's ERC-721 and implements:

- **Certificate Storage**: Each NFT contains IPFS URI, certificate hash, issuer, and metadata
- **Access Control**: Only authorized university wallets can mint certificates
- **Verification**: Public function to verify certificates by hash
- **Events**: Comprehensive event logging for transparency

Key functions:
- `mintCertificate(address to, string ipfsURI, bytes32 hash, string emailHash)`
- `verifyCertificateByHash(bytes32 hash)` returns certificate details
- `addAuthorizedIssuer(address issuer)` (owner only)

## API Endpoints

### Authentication
- `POST /admin/login` - Admin authentication
- `POST /admin/register` - Create admin account

### University Management
- `POST /university/register` - Register new university
- `GET /universities` - List authorized universities
- `POST /university/create-wallet` - Generate domain wallet

### Certificate Operations  
- `POST /certs/mint` - Mint new certificate NFT
- `GET /certs/search?hash=<hash>` - Verify certificate by hash
- `GET /certs/:tokenId` - Get certificate details

## Frontend Pages

- **Home** (`/`) - Landing page with feature overview
- **Admin** (`/admin`) - University authorization panel
- **University Dashboard** (`/dashboard`) - Certificate management for universities
- **Mint Certificate** (`/mint`) - Multi-step certificate creation flow
- **Student Inbox** (`/student`) - View received certificates
- **Recruiter Search** (`/verify`) - Hash-based verification
- **Certificate View** (`/certificate/:id`) - Detailed certificate display

## Design System

### Color Tokens
- **Light Theme**: Subtle gradients from #f6f8fb to #f3f7fa
- **Dark Theme**: Deep navy from #060814 to #0b1020
- **Glass Surfaces**: Semi-transparent with backdrop blur
- **Primary**: Teal/Cyan accent colors
- **Secondary**: Violet highlights

### Typography
- **Font**: Inter variable font with system fallbacks
- **Scales**: Consistent sizing from 0.875rem to 2.25rem
- **Weights**: Regular (400), medium (500), semibold (600)

## Security Considerations

⚠️ **For Production Use:**

1. **Private Keys**: Never commit private keys. Use hardware wallets or Gnosis Safe for university wallets
2. **Admin Authentication**: Implement proper OAuth2/SAML instead of simple JWT
3. **IPFS**: Replace mock IPFS with real providers (Infura, Pinata, web3.storage)
4. **Rate Limiting**: Add rate limiting to prevent abuse
5. **Input Validation**: Enhanced validation for all user inputs
6. **Audit**: Security audit before mainnet deployment

## IPFS Integration

Currently using mock IPFS for development. To switch to real IPFS:

1. Set IPFS provider credentials in `.env`
2. Update `backend/services/ipfsClient.js` 
3. Uncomment real IPFS implementation

Supported providers:
- Infura IPFS
- Pinata
- web3.storage

## Testing

### Smart Contract Tests
```bash
cd contracts && npm run test
```

Tests cover:
- Certificate minting permissions
- Access control enforcement  
- Hash-based verification
- Event emission

### Backend Tests
```bash
cd backend && npm run test
```

Tests cover:
- Authentication flows
- Certificate search
- University registration

## License

MIT License - see LICENSE file for details.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes and add tests
4. Submit a pull request

## Support

For questions and support, please open an issue or contact the Credify team.
