# Ahmad Abdul Rehman — Supply Chain DApp (Polygon Amoy + Hardhat)

This repository contains:
- A Solidity supply-chain smart contract with role-based transfers and an audit trail
- Hardhat scripts/tests for compile, test, deploy to **Polygon Amoy** (chainId `80002`)
- A React frontend (in `frontend/`) that connects with MetaMask and interacts with the deployed contract

## Smart Contract
- File: `contracts/AhmadAbdulRehman_SupplyChain.sol`
- Contract: `AhmadAbdulRehman_SupplyChain`

### Roles
- Manufacturer → Distributor → Retailer → Customer

### Key Functions
- `assignRole(address, Role)` (contract owner only)
- `registerProduct(name, description)` (Manufacturer only)
- `transferProduct(productId, to, note)` (must follow stage order)
- `getProduct(productId)`
- `getProductHistory(productId)`

## Setup
1) Copy environment variables:
- Create `.env` from `.env.example` and fill in:
  - `AMOY_RPC_URL`
  - `PRIVATE_KEY`
  - (optional) `POLYGONSCAN_API_KEY`

2) Install dependencies:
- `npm install`

## Compile & Test
- Compile: `npm run compile`
- Unit tests: `npm test`

## Deploy to Polygon Amoy
- `npm run deploy:amoy`

### Latest known deployments (Amoy)
- Address (deploy.js output): `0x40Da651d6485111508c572281b076c98DB792E43`
- Address + tx hash (deploy-amoy-log.js output):
  - Tx: `0x58f062da3f29baf92affbb1eaaba374cd1479ca9d96622e7f60927e615913080`
  - Address: `0x9c28397682A2890Ce53bb574B79b8A192778CfFA`

After deployment, save:
- Contract address
- Deployment transaction hash

## Frontend
The React app will use:
- Contract address
- Contract ABI from Hardhat artifacts

(See `frontend/README.md` after frontend is generated.)

## Report Template
See `REPORT.md`.
