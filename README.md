# AgriChain: Smart Traceability and Demand Forecasting

An integrated digital platform combining blockchain-based agricultural supply chain traceability with AI-driven crop demand forecasting, built for the Indian agricultural market.

---

## What It Does

AgriChain solves two critical problems in Indian agriculture:

- **Farmers** lack data-driven tools to decide what to grow — AgriChain provides ML-based crop demand predictions using historical mandi price data
- **Consumers** cannot verify where their food comes from — AgriChain provides tamper-proof blockchain traceability with QR code scanning

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, react-router-dom, qrcode.react, html5-qrcode |
| Backend | Python 3.14, Flask 3.1, web3.py 7.15, flask-cors |
| Machine Learning | scikit-learn 1.8, pandas, numpy, xgboost, pickle |
| Blockchain | Solidity 0.8.0, Hardhat 2.22, ethers.js |
| Dataset | Indian Agricultural Mandi Prices 2023–2025 (Kaggle) |

---

## Project Structure

```
Agrichain/
├── contracts/
│   └── SupplyChain.sol          # Solidity smart contract
├── scripts/
│   └── deploy.cjs               # Hardhat deployment script
├── hardhat.config.js            # Hardhat configuration
├── package.json                 # Node dependencies
├── agrichain-backend/
│   ├── app.py                   # Flask REST API (8 endpoints)
│   ├── env                      # Environment config (RPC + contract address)
│   ├── SupplyChain.json         # Contract ABI
│   ├── agrichain_model.pkl      # Trained Random Forest model
│   └── mandi_prices.csv         # Dataset for state/district lookup
├── supply-chain-frontend-main/
│   └── supply-chain-frontend-main/
│       ├── src/
│       │   ├── App.jsx          # Routing + ProtectedRoute
│       │   ├── api.js           # All backend API calls
│       │   ├── mockUsers.js     # Demo user credentials
│       │   └── pages/
│       │       ├── Login.jsx
│       │       ├── farmer/FarmerDashboard.jsx
│       │       ├── seller/SellerDashboard.jsx
│       │       ├── admin/AdminDashboard.jsx
│       │       └── consumer/ConsumerDashboard.jsx
│       └── package.json
├── step1_train_random_forest.py # ML training script
└── mandi_prices.csv             # Full dataset
```

---

## Prerequisites

Make sure these are installed before running:

- **Node.js** v18 or above
- **Python** 3.10 or above
- **npm** v8 or above

---

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/your-repo/agrichain.git
cd Agrichain
```

### 2. Install Node dependencies (blockchain + frontend)

```bash
# Root level (Hardhat)
npm install

# Frontend
cd supply-chain-frontend-main/supply-chain-frontend-main
npm install
cd ../..
```

### 3. Install Python dependencies

```bash
cd agrichain-backend
pip install -r requirements.txt
cd ..
```

### 4. Train the ML model (run once)

```bash
python step1_train_random_forest.py
```

This will generate `agrichain_model.pkl`. Takes 5–10 minutes on first run.

---

## Running the Application

Open **4 separate terminals** and run in this exact order:

### Terminal 1 — Start Blockchain

```bash
cd "path/to/Agrichain"
npx hardhat node
```

Wait until you see all 20 accounts printed. **Keep this terminal open.**

### Terminal 2 — Deploy Smart Contract

```bash
cd "path/to/Agrichain"
npx hardhat run scripts/deploy.cjs --network localhost
```

You should see:

```
SUCCESS! Contract Address: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### Terminal 3 — Start Flask Backend

```bash
cd "path/to/Agrichain/agrichain-backend"
python app.py
```

Wait until you see:

```
Blockchain : http://127.0.0.1:8545
Model      : Loaded
Dataset    : Loaded
Running on http://127.0.0.1:5000
```

### Terminal 4 — Start React Frontend

```bash
cd "path/to/Agrichain/supply-chain-frontend-main/supply-chain-frontend-main"
npm run dev
```

Wait until you see:

```
Local: http://localhost:5173/
```

### Open the app

Go to **http://localhost:5173** in your browser.

---

## Environment Configuration

The backend reads from `agrichain-backend/env`:

```
HARDHAT_RPC=http://127.0.0.1:8545
CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

> **Important:** Always restart Hardhat completely before deploying. If Hardhat has prior transactions, the contract will deploy at a different address and you must update this file.

---

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Farmer | farmer.ibrahim@agrichain.com | farmer123 |
| Seller | seller.market@agrichain.com | seller123 |
| Admin | admin.control@agrichain.com | admin123 |
| Consumer | consumer.user@agrichain.com | consumer123 |

---

## Features by Role

### Farmer
- Register crop batches on the blockchain
- Download QR codes for physical batch labelling
- Get AI-powered crop demand predictions by state, district, and month

### Seller / Distributor
- Transfer batch ownership to next supply chain participant
- Update batch status (In Transit, At Warehouse, At Retailer, Delivered)

### Admin
- View all registered batches live from the blockchain
- Search and filter by batch ID, description, or status
- Monitor supply chain statistics

### Consumer
- Enter batch ID manually or scan QR code via camera
- View complete verified farm-to-consumer journey
- See current batch status and ownership history

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | System health check |
| GET | /api/states | List all available states |
| GET | /api/districts/\<state\> | List districts for a state |
| POST | /api/predict | Crop demand prediction |
| GET | /api/batches | All batches from blockchain |
| POST | /api/register | Register new batch |
| POST | /api/transfer | Transfer batch ownership |
| GET | /api/trace/\<batch_id\> | Trace a specific batch |

---

## Machine Learning Model

- **Algorithm:** Random Forest Regressor
- **Dataset:** 737,392 records, Indian Agricultural Mandi Prices 2023–2025
- **Target:** Modal Price (Rs/quintal)
- **Features:** State, District, Market, Commodity, Variety, Grade, Year, Month, Week, Quarter, Day of Week
- **Train/Test Split:** 80/20

| Model | R² Score | MAE |
|---|---|---|
| Linear Regression | 0.10 | 1054.72 |
| XGBoost | 0.64 | 529.04 |
| **Random Forest** | **0.75** | **325.40** |

---

## Smart Contract

`SupplyChain.sol` exposes 5 functions:

```solidity
registerBatch(id, description)    // Farmer registers new batch
updateStatus(id, status)          // Update supply chain stage
transferOwnership(id, newOwner)   // Transfer to next party
getBatchDetails(id)               // Read batch details (view)
getAllBatches()                    // List all batch IDs (view)
```

---

## Troubleshooting

| Problem | Solution |
|---|---|
| `EADDRINUSE: port 8545` | Hardhat is already running, find that terminal |
| `Contract address not set` | Check `agrichain-backend/env` file |
| `Model NOT FOUND` | Run `step1_train_random_forest.py` first |
| Empty state/district dropdowns | Flask is not running, start Terminal 3 |
| `Calling an account which is not a contract` | Wrong contract address in env file, redeploy and update |
| Site cannot be reached at 5000 | Flask is not running |
| QR scan not working | Allow camera permissions in browser |

---
 Mohammad Ibrahim Faheem - B.Tech - CSE
---

## Institution

M. S. Ramaiah University of Applied Sciences  
Department of Computer Science & Engineering  
Faculty of Engineering and Technology  
Bengaluru — 560 054

---

## SDG Alignment

- **SDG 2 — Zero Hunger:** Reduces post-harvest losses through data-driven crop planning
- **SDG 12 — Responsible Consumption and Production:** Enables verified, transparent supply chain tracking
