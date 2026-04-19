import { useEffect, useMemo, useState } from 'react'
import { BrowserProvider, Contract } from 'ethers'
import './App.css'

import artifact from '../../artifacts/contracts/AhmadAbdulRehman_SupplyChain.sol/AhmadAbdulRehman_SupplyChain.json'

const STUDENT_NAME = 'Ahmad Abdul Rehman'

// Deployed on Polygon Amoy
const CONTRACT_ADDRESS = '0x40Da651d6485111508c572281b076c98DB792E43'

const ROLE_LABEL = {
  0: 'None',
  1: 'Manufacturer',
  2: 'Distributor',
  3: 'Retailer',
  4: 'Customer',
}

const STATUS_LABEL = {
  0: 'Manufactured',
  1: 'In Transit',
  2: 'Delivered',
}

function App() {
  const [account, setAccount] = useState('')
  const [chainId, setChainId] = useState(null)
  const [error, setError] = useState('')
  const [lastTx, setLastTx] = useState('')

  // admin / role assignment
  const [roleAddress, setRoleAddress] = useState('')
  const [role, setRole] = useState('2')

  // register product
  const [prodName, setProdName] = useState('')
  const [prodDesc, setProdDesc] = useState('')

  // transfer product
  const [transferId, setTransferId] = useState('')
  const [transferTo, setTransferTo] = useState('')
  const [transferNote, setTransferNote] = useState('')

  // view
  const [viewId, setViewId] = useState('')
  const [product, setProduct] = useState(null)
  const [history, setHistory] = useState([])

  const hasMetaMask = typeof window !== 'undefined' && typeof window.ethereum !== 'undefined'

  const provider = useMemo(() => {
    if (!hasMetaMask) return null
    return new BrowserProvider(window.ethereum)
  }, [hasMetaMask])

  const contract = useMemo(() => {
    if (!provider || !CONTRACT_ADDRESS) return null
    return new Contract(CONTRACT_ADDRESS, artifact.abi, provider)
  }, [provider])

  useEffect(() => {
    if (!hasMetaMask) return
    const onAccountsChanged = (accs) => setAccount(accs?.[0] || '')
    const onChainChanged = () => window.location.reload()
    window.ethereum.on('accountsChanged', onAccountsChanged)
    window.ethereum.on('chainChanged', onChainChanged)
    return () => {
      window.ethereum.removeListener('accountsChanged', onAccountsChanged)
      window.ethereum.removeListener('chainChanged', onChainChanged)
    }
  }, [hasMetaMask])

  async function connect() {
    setError('')
    setLastTx('')
    if (!hasMetaMask) {
      setError('MetaMask not found. Install MetaMask to continue.')
      return
    }
    const accs = await window.ethereum.request({ method: 'eth_requestAccounts' })
    setAccount(accs?.[0] || '')

    const n = await provider.getNetwork()
    setChainId(Number(n.chainId))
  }

  async function requireContractReady() {
    if (!contract) {
      throw new Error('Set CONTRACT_ADDRESS in frontend/src/App.jsx after deploying the contract.')
    }
    if (!account) {
      throw new Error('Connect MetaMask first.')
    }
  }

  async function assignRole() {
    try {
      setError('')
      setLastTx('')
      await requireContractReady()
      const signer = await provider.getSigner()
      const c = contract.connect(signer)
      const tx = await c.assignRole(roleAddress, Number(role))
      setLastTx(tx.hash)
      await tx.wait()
    } catch (e) {
      setError(e?.reason || e?.message || String(e))
    }
  }

  async function registerProduct() {
    try {
      setError('')
      setLastTx('')
      await requireContractReady()
      const signer = await provider.getSigner()
      const c = contract.connect(signer)
      const tx = await c.registerProduct(prodName, prodDesc)
      setLastTx(tx.hash)
      await tx.wait()
    } catch (e) {
      setError(e?.reason || e?.message || String(e))
    }
  }

  async function transferProduct() {
    try {
      setError('')
      setLastTx('')
      await requireContractReady()
      const signer = await provider.getSigner()
      const c = contract.connect(signer)
      const tx = await c.transferProduct(BigInt(transferId), transferTo, transferNote)
      setLastTx(tx.hash)
      await tx.wait()
    } catch (e) {
      setError(e?.reason || e?.message || String(e))
    }
  }

  async function loadProduct() {
    try {
      setError('')
      setLastTx('')
      await requireContractReady()
      const p = await contract.getProduct(BigInt(viewId))
      setProduct({
        id: p.id?.toString?.() ?? String(p.id),
        name: p.name,
        description: p.description,
        currentOwner: p.currentOwner,
        currentOwnerRole: Number(p.currentOwnerRole),
        status: Number(p.status),
      })
      const h = await contract.getProductHistory(BigInt(viewId))
      setHistory(
        h.map((x) => ({
          timestamp: Number(x.timestamp),
          from: x.from,
          to: x.to,
          fromRole: Number(x.fromRole),
          toRole: Number(x.toRole),
          status: Number(x.status),
          note: x.note,
        }))
      )
    } catch (e) {
      setError(e?.reason || e?.message || String(e))
    }
  }

  return (
    <div className="app-container">
      <div className="header">
        <div>
          <h1>{STUDENT_NAME} — Supply Chain DApp (Polygon Amoy)</h1>
          <div style={{ fontSize: 12, opacity: 0.9 }}>
            Account: {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'Not connected'}
            {chainId != null ? ` | ChainId: ${chainId}` : ''}
          </div>
        </div>
        <button className="connect-btn" onClick={connect}>
          {account ? 'Connected' : 'Connect MetaMask'}
        </button>
      </div>

      {!CONTRACT_ADDRESS ? (
        <div className="card">
          <h2>Contract not configured</h2>
          <p>
            Deploy the contract, then paste the deployed address into{' '}
            <code>frontend/src/App.jsx</code> as <code>CONTRACT_ADDRESS</code>.
          </p>
        </div>
      ) : null}

      {error ? (
        <div className="card" style={{ borderLeft: '4px solid #ef4444' }}>
          <h2>Error</h2>
          <p style={{ margin: 0 }}>{error}</p>
        </div>
      ) : null}

      {lastTx ? (
        <div className="card" style={{ borderLeft: '4px solid #22c55e' }}>
          <h2>Last Transaction</h2>
          <p style={{ margin: 0, wordBreak: 'break-all' }}>{lastTx}</p>
        </div>
      ) : null}

      <div className="main-content">
        <div className="card">
          <h2>1) Assign Role (Owner only)</h2>
          <div className="form-group">
            <label>Address</label>
            <input value={roleAddress} onChange={(e) => setRoleAddress(e.target.value)} placeholder="0x..." />
          </div>
          <div className="form-group">
            <label>Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="1">Manufacturer</option>
              <option value="2">Distributor</option>
              <option value="3">Retailer</option>
              <option value="4">Customer</option>
            </select>
          </div>
          <button className="action-btn" onClick={assignRole}>
            Assign Role
          </button>
        </div>

        <div className="card">
          <h2>2) Register Product (Manufacturer)</h2>
          <div className="form-group">
            <label>Product Name</label>
            <input value={prodName} onChange={(e) => setProdName(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Description</label>
            <input value={prodDesc} onChange={(e) => setProdDesc(e.target.value)} />
          </div>
          <button className="action-btn" onClick={registerProduct}>
            Register
          </button>
        </div>

        <div className="card">
          <h2>3) Transfer Product</h2>
          <div className="form-group">
            <label>Product ID</label>
            <input value={transferId} onChange={(e) => setTransferId(e.target.value)} placeholder="1" />
          </div>
          <div className="form-group">
            <label>To Address</label>
            <input value={transferTo} onChange={(e) => setTransferTo(e.target.value)} placeholder="0x..." />
          </div>
          <div className="form-group">
            <label>Note</label>
            <input value={transferNote} onChange={(e) => setTransferNote(e.target.value)} placeholder="In transit..." />
          </div>
          <button className="action-btn" onClick={transferProduct}>
            Transfer
          </button>
        </div>

        <div className="card">
          <h2>4) View Product + History</h2>
          <div className="form-group">
            <label>Product ID</label>
            <input value={viewId} onChange={(e) => setViewId(e.target.value)} placeholder="1" />
          </div>
          <button className="action-btn" onClick={loadProduct}>
            Load
          </button>

          {product ? (
            <div style={{ marginTop: 16 }}>
              <h3 style={{ marginBottom: 8 }}>{product.name}</h3>
              <p style={{ margin: '4px 0' }}>{product.description}</p>
              <p style={{ margin: '4px 0' }}>
                <b>Owner:</b> {product.currentOwner}
              </p>
              <p style={{ margin: '4px 0' }}>
                <b>Owner Role:</b> {ROLE_LABEL[product.currentOwnerRole]}
              </p>
              <p style={{ margin: '4px 0' }}>
                <b>Status:</b> {STATUS_LABEL[product.status]}
              </p>

              <h3 style={{ marginTop: 16 }}>Audit trail</h3>
              {history.length === 0 ? <p>No history.</p> : null}
              {history.map((h, idx) => (
                <div className="history-item" key={idx}>
                  <p className="timestamp">{new Date(h.timestamp * 1000).toLocaleString()}</p>
                  <p>
                    <b>{ROLE_LABEL[h.fromRole]}</b> → <b>{ROLE_LABEL[h.toRole]}</b>
                  </p>
                  <p style={{ wordBreak: 'break-all' }}>
                    {h.from} → {h.to}
                  </p>
                  <p>
                    <b>Status:</b> {STATUS_LABEL[h.status]}
                  </p>
                  <p>
                    <b>Note:</b> {h.note}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default App
