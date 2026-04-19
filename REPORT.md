# Supply Chain Management DApp Report — Ahmad Abdul Rehman

## Objective
Develop a decentralized Supply Chain Management DApp on Polygon testnet (Amoy) using Hardhat.

## Tools
- Solidity + Hardhat
- Polygon Amoy Testnet (chainId 80002)
- Ethers.js
- React (frontend)

## Steps Performed (Compilation → Deployment)

### 1) Project setup
- Initialized Node project
- Installed Hardhat and toolbox
- Implemented contract: `contracts/AhmadAbdulRehman_SupplyChain.sol`

### 2) Compile
- Command used: `npm run compile`

**Screenshot:** (attach)

### 3) Unit Testing
- Command used: `npm test`

**Screenshot:** (attach)

### 4) Configure Polygon Amoy
- Created `.env` from `.env.example`
- Added `AMOY_RPC_URL` and `PRIVATE_KEY`

### 5) Fund wallet
- Faucet: Use the verified Polygon faucet / command mentioned by instructor
  - `faucet-amoy <your_wallet_address>`

**Screenshot:** (attach)

### 6) Deployment
- Command used: `npm run deploy:amoy`

**Deployment output:**
- Contract address: `0x40Da651d6485111508c572281b076c98DB792E43`
- Deployment tx hash: `TBD (see note below)`

**Note:** A deployment run that prints the transaction hash:
- Deploy tx hash: `0x58f062da3f29baf92affbb1eaaba374cd1479ca9d96622e7f60927e615913080`
- Contract address (from that run): `0x9c28397682A2890Ce53bb574B79b8A192778CfFA`

Use either deployment (address + tx hash pair) in your submission, but keep them consistent.

**Screenshot:** (attach)

### 7) Frontend
- Ran the React app and connected MetaMask
- Performed:
  - Assign roles
  - Register product
  - Transfer product across roles
  - View product data + history

**Screenshots:** (attach)

## Working of the System
1. **Role Assignment**: Contract owner assigns Manufacturer/Distributor/Retailer/Customer roles to addresses.
2. **Register Product**: Manufacturer registers a product with name + description.
3. **Transfer**: Ownership is transferred in order:
   - Manufacturer → Distributor → Retailer → Customer
4. **Audit Trail**: Every change is stored in `getProductHistory(productId)`.

## Snapshots Section
- Add screenshots for MetaMask connection, role assignment, register product, transfers, and history view.
