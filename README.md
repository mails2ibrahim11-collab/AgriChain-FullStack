<div align="center">

# 🌾 AgriChain

### Smart Traceability and Demand Forecasting

*Empowering Indian farmers with AI-driven crop intelligence and blockchain-verified supply chain transparency*

---

![Python](https://img.shields.io/badge/Python-3.14-3776AB?style=for-the-badge&logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Solidity](https://img.shields.io/badge/Solidity-0.8.0-363636?style=for-the-badge&logo=solidity&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.1-000000?style=for-the-badge&logo=flask&logoColor=white)
![Hardhat](https://img.shields.io/badge/Hardhat-2.22-F7DC6F?style=for-the-badge)
![scikit-learn](https://img.shields.io/badge/scikit--learn-1.8-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white)

---

</div>

## 📌 Overview

AgriChain is a full-stack integrated platform that solves two critical failures in Indian agriculture simultaneously:

| Problem | Solution |
|---|---|
| 🌱 Farmers grow the wrong crops due to demand uncertainty | AI model predicts crop demand using 737K+ real mandi price records |
| 🔍 Consumers cannot verify where their food comes from | Blockchain records every batch movement with tamper-proof permanence |

> **Agriculture employs 42% of India's workforce.** AgriChain directly contributes to **UN SDG 2 (Zero Hunger)** and **UN SDG 12 (Responsible Consumption)**.

---

## ✨ Key Features

- 🤖 **AI Crop Demand Forecasting** — Random Forest model (R² = 0.75) predicts modal prices for 5 crops across 30 states
- ⛓️ **Blockchain Traceability** — Every batch movement recorded immutably on Ethereum via smart contract
- 📱 **QR Code Integration** — Generate QR at harvest, scan at point of sale for instant verification
- 👥 **4 Role-Based Dashboards** — Farmer, Seller, Admin, Consumer — each with tailored functionality
- 🔗 **REST API Integration** — Flask backend with 8 endpoints bridging AI model and blockchain
- 🔐 **Role-Based Access Control** — Protected routing ensures users only access their dashboard

---

## 🏗️ System Architecture

```
┌──────────────────────────────────────────────────────┐
│              USER LAYER (Browsers)                   │
│   Farmer  │  Seller  │  Admin  │  Consumer           │
└─────────────────────┬────────────────────────────────┘
                      │ HTTPS
                      ▼
┌──────────────────────────────────────────────────────┐
│          PRESENTATION LAYER (Frontend)               │
│           React + Vite  ·  Port 5173                 │
│    Role-based Dashboards  ·  QR Generation/Scanning  │
└─────────────────────┬────────────────────────────────┘
                      │ REST API (JSON)
                      ▼
┌──────────────────────────────────────────────────────┐
│           APPLICATION LAYER (Backend)                │
│              Flask REST API  ·  Port 5000            │
│       8 Endpoints  ·  CORS  ·  Request Routing       │
└──────────┬───────────────────────────┬───────────────┘
           │                           │
           ▼                           ▼
┌──────────────────────┐    ┌──────────────────────────┐
│      ML MODEL        │    │    BLOCKCHAIN LAYER      │
│   Random Forest      │    │   Hardhat Ethereum       │
│  agrichain_model.pkl │    │   SupplyChain.sol        │
│    scikit-learn      │    │   web3.py + ethers.js    │
└──────────────────────┘    └──────────────────────────┘
```

---

## 🧠 Machine Learning Results

Trained on **737,392 records** of Indian Agricultural Mandi Prices (2023–2025):

| Model | R² Score | MAE (Rs/quintal) | RMSE | Result |
|---|---|---|---|---|
| Linear Regression | 0.10 | 1054.72 | 1845.84 | ❌ Too simple |
| XGBoost | 0.64 | 529.04 | 1164.45 | ✅ Good |
| **Random Forest** | **0.75** | **325.40** | **924.54** | 🏆 **Selected** |

**Features used:** State · District · Market · Commodity · Variety · Grade · Year · Month · Week · Quarter · Day of Week

**Sample prediction** for Prayagraj, Uttar Pradesh, May:

```
🍅 Tomato  →  Rs. 2615  →  🟢 HIGH DEMAND
🌾 Wheat   →  Rs. 2437  →  🟢 HIGH DEMAND
🍚 Rice    →  Rs. 1722  →  🟡 MEDIUM DEMAND
🥔 Potato  →  Rs. 1139  →  🟡 MEDIUM DEMAND
🧅 Onion   →  Rs. 1078  →  🔴 LOW DEMAND
```

---

## ⛓️ Smart Contract

`SupplyChain.sol` deployed on local Hardhat Ethereum network:

```solidity
registerBatch(id, description)     // Farmer registers new batch → status: "Registered"
updateStatus(id, status)           // Update supply chain stage
transferOwnership(id, newOwner)    // Transfer to next party
getBatchDetails(id)                // Read batch details (view — free, no gas)
getAllBatches()                    // List all batch IDs (view — free, no gas)
```

**Status flow:**
```
Registered → In Transit → At Warehouse → At Retailer → Delivered
```

**Deterministic contract address:**
```
0x5FbDB2315678afecb367f032d93F642f64180aa3
```

---

## 📁 Project Structure

```
Agrichain/
│
├── 📄 hardhat.config.js               # Hardhat config (Solidity 0.8.0)
├── 📄 package.json                    # Node dependencies
│
├── 📂 contracts/
│   └── SupplyChain.sol                # Smart contract
│
├── 📂 scripts/
│   └── deploy.cjs                     # Contract deployment script
│
├── 📂 agrichain-backend/
│   ├── app.py                         # Flask REST API (8 endpoints)
│   ├── env                            # Environment config
│   ├── SupplyChain.json               # Contract ABI
│   ├── agrichain_model.pkl            # Trained ML model
│   ├── mandi_prices.csv               # Dataset for lookups
│   └── requirements.txt
│
├── 📂 supply-chain-frontend-main/
│   └── supply-chain-frontend-main/
│       └── src/
│           ├── App.jsx                # Routing + ProtectedRoute
│           ├── api.js                 # All API calls
│           ├── mockUsers.js           # Demo credentials
│           └── pages/
│               ├── Login.jsx
│               ├── farmer/FarmerDashboard.jsx
│               ├── seller/SellerDashboard.jsx
│               ├── admin/AdminDashboard.jsx
│               └── consumer/ConsumerDashboard.jsx
│
├── step1_train_random_forest.py       # ML training script
└── mandi_prices.csv                   # Full dataset (737K rows)
```

---

## 🚀 Getting Started

### Prerequisites

```
Node.js  v18+
Python   3.10+
npm      v8+
```

### 1. Install Dependencies

```bash
# Root level (Hardhat)
npm install

# Frontend
cd supply-chain-frontend-main/supply-chain-frontend-main
npm install
cd ../..

# Backend
cd agrichain-backend
pip install -r requirements.txt
cd ..
```

### 2. Train the ML Model (run once only)

```bash
python step1_train_random_forest.py
```

> ⏱️ Takes 5–10 minutes. Generates `agrichain_model.pkl`

---

## ▶️ Running the Application

Open **4 terminals** and run in this exact order:

### Terminal 1 — 🔗 Start Blockchain
```bash
npx hardhat node
```
✅ Wait for 20 accounts to appear. **Keep this running forever.**

### Terminal 2 — 📦 Deploy Smart Contract
```bash
npx hardhat run scripts/deploy.cjs --network localhost
```
✅ Should print:
```
SUCCESS! Contract Address: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### Terminal 3 — 🐍 Start Flask Backend
```bash
cd agrichain-backend
python app.py
```
✅ Should print:
```
Blockchain : http://127.0.0.1:8545
Model      : Loaded
Dataset    : Loaded
Running on http://127.0.0.1:5000
```

### Terminal 4 — ⚛️ Start React Frontend
```bash
cd supply-chain-frontend-main/supply-chain-frontend-main
npm run dev
```
✅ Should print:
```
Local: http://localhost:5173/
```

### 🌐 Open in Browser
```
http://localhost:5173
```

---

## ⚙️ Environment Configuration

File: `agrichain-backend/env`

```env
HARDHAT_RPC=http://127.0.0.1:8545
CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

> ⚠️ **Important:** Always restart Hardhat completely before deploying. A fresh Hardhat node always produces the same deterministic contract address — you never need to change this file.

---

## 🔑 Demo Accounts

| Role | Email | Password |
|---|---|---|
| 🌱 Farmer | farmer.ibrahim@agrichain.com | farmer123 |
| 🏪 Seller | seller.market@agrichain.com | seller123 |
| 🛡️ Admin | admin.control@agrichain.com | admin123 |
| 🛒 Consumer | consumer.user@agrichain.com | consumer123 |

---

## 🖥️ Dashboard Features

### 🌱 Farmer
- Register crop batches on the blockchain
- Download QR codes for physical batch labelling
- Get AI crop demand predictions by state, district, and month
- Colour-coded results: 🟢 HIGH · 🟡 MEDIUM · 🔴 LOW

### 🏪 Seller
- Transfer batch ownership to next supply chain participant
- Update batch status with one click
- All transfers permanently recorded on blockchain

### 🛡️ Admin
- View all registered batches live from blockchain
- Search and filter by batch ID, description, or status
- Real-time supply chain statistics

### 🛒 Consumer
- Enter batch ID manually or scan QR code via camera
- View complete verified farm-to-consumer journey timeline
- Every detail pulled directly from blockchain

---

## 🔌 API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | System health check |
| `GET` | `/api/states` | List all available states |
| `GET` | `/api/districts/<state>` | List districts for a state |
| `POST` | `/api/predict` | Crop demand prediction |
| `GET` | `/api/batches` | All batches from blockchain |
| `POST` | `/api/register` | Register new batch |
| `POST` | `/api/transfer` | Transfer batch ownership |
| `GET` | `/api/trace/<batch_id>` | Trace a specific batch |

---

## 🛠️ Troubleshooting

| Problem | Cause | Fix |
|---|---|---|
| `EADDRINUSE: port 8545` | Hardhat already running | Find that terminal, do not start another |
| `Contract address not set` | env file missing value | Check `agrichain-backend/env` |
| `Model NOT FOUND` | pkl file missing | Run `step1_train_random_forest.py` |
| Empty state dropdowns | Flask not running | Start Terminal 3 |
| `Calling an account which is not a contract` | Wrong contract address | Restart Hardhat fresh then redeploy |
| QR scan not working | Camera permissions blocked | Allow camera access in browser settings |
| `No such file: app.py` | Wrong directory | Run `cd agrichain-backend` first |

---
 Mohammad Ibrahim Faheem - 22ETCS002065 - B.Tech - CSE
---

## 🏛️ Institution

**M. S. Ramaiah University of Applied Sciences**
Department of Computer Science & Engineering · Faculty of Engineering and Technology
Bengaluru — 560 054 · Course Code: CSP402A

---

## 🌍 SDG Alignment

| Goal | Contribution |
|---|---|
| 🌾 **SDG 2 — Zero Hunger** | Reduces post-harvest losses through data-driven crop planning |
| ♻️ **SDG 12 — Responsible Consumption** | Enables verified transparent supply chain tracking |

---

<div align="center">

**AgriChain © 2026 — Blockchain + AI for Indian Agriculture**

</div>
