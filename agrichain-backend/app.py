

from flask import Flask, request, jsonify
from flask_cors import CORS
from web3 import Web3
import pickle
import pandas as pd
import numpy as np
import json
import os
from dotenv import load_dotenv

load_dotenv(dotenv_path="env")

app = Flask(__name__)
CORS(app)  
HARDHAT_RPC = os.getenv("HARDHAT_RPC", "http://127.0.0.1:8545")
CONTRACT_ADDRESS = os.getenv("CONTRACT_ADDRESS", "")  # paste after deploying


ABI_PATH = os.path.join(os.path.dirname(__file__), "SupplyChain.json")
with open(ABI_PATH) as f:
    contract_json = json.load(f)
    CONTRACT_ABI = contract_json["abi"]


w3 = Web3(Web3.HTTPProvider(HARDHAT_RPC))

def get_contract():
    if not CONTRACT_ADDRESS:
        raise Exception("CONTRACT_ADDRESS not set in .env file")
    return w3.eth.contract(
        address=Web3.to_checksum_address(CONTRACT_ADDRESS),
        abi=CONTRACT_ABI
    )



MODEL_PATH = os.path.join(os.path.dirname(__file__), "agrichain_model.pkl")

def load_model():
    if not os.path.exists(MODEL_PATH):
        return None
    with open(MODEL_PATH, "rb") as f:
        return pickle.load(f)

model_bundle = load_model()

# Load dataset for state/district lookup
DATA_PATH = os.path.join(os.path.dirname(__file__), "mandi_prices.csv")
df_lookup = None
if os.path.exists(DATA_PATH):
    df_lookup = pd.read_csv(DATA_PATH)
    df_lookup.columns = df_lookup.columns.str.strip().str.lower().str.replace(" ", "_")
    df_lookup["state"] = df_lookup["state"].str.strip().str.lower()
    df_lookup["district_name"] = df_lookup["district_name"].str.strip().str.lower()



@app.route("/api/health", methods=["GET"])
def health():
    blockchain_ok = w3.is_connected()
    model_ok = model_bundle is not None
    return jsonify({
        "status": "ok",
        "blockchain_connected": blockchain_ok,
        "model_loaded": model_ok,
        "contract_address": CONTRACT_ADDRESS or "NOT SET"
    })


@app.route("/api/batches", methods=["GET"])
def get_all_batches():
    """Get all batch IDs and their details from blockchain"""
    try:
        contract = get_contract()
        batch_ids = contract.functions.getAllBatches().call()

        batches = []
        for bid in batch_ids:
            details = contract.functions.getBatchDetails(bid).call()
            batches.append({
                "batchId":     bid,
                "description": details[0],
                "status":      details[1],
                "owner":       details[2]
            })

        return jsonify({"success": True, "batches": batches})

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/register", methods=["POST"])
def register_batch():
    """Register a new crop batch on the blockchain"""
    try:
        data = request.json
        batch_id    = data.get("batchId")
        description = data.get("description")  # product + weight combined

        if not batch_id or not description:
            return jsonify({"success": False, "error": "batchId and description required"}), 400

        contract = get_contract()

        # Use first Hardhat account as the signer
        account = w3.eth.accounts[0]

        tx_hash = contract.functions.registerBatch(
            batch_id, description
        ).transact({"from": account})

        receipt = w3.eth.wait_for_transaction_receipt(tx_hash)

        return jsonify({
            "success": True,
            "txHash": receipt.transactionHash.hex(),
            "batchId": batch_id,
            "message": f"Batch {batch_id} registered on blockchain"
        })

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/transfer", methods=["POST"])
def transfer_batch():
    """Transfer ownership + update status of a batch"""
    try:
        data      = request.json
        batch_id  = data.get("batchId")
        new_owner = data.get("newOwner")
        status    = data.get("status", "In Transit")

        if not batch_id or not new_owner:
            return jsonify({"success": False, "error": "batchId and newOwner required"}), 400

        contract = get_contract()
        account  = w3.eth.accounts[0]

        
        tx1 = contract.functions.updateStatus(
            batch_id, status
        ).transact({"from": account})
        w3.eth.wait_for_transaction_receipt(tx1)

        
        tx2 = contract.functions.transferOwnership(
            batch_id,
            Web3.to_checksum_address(new_owner)
        ).transact({"from": account})
        receipt = w3.eth.wait_for_transaction_receipt(tx2)

        return jsonify({
            "success": True,
            "txHash": receipt.transactionHash.hex(),
            "message": f"Batch {batch_id} transferred to {new_owner} with status '{status}'"
        })

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/trace/<batch_id>", methods=["GET"])
def trace_batch(batch_id):
    """Get full details of a batch from blockchain"""
    try:
        contract = get_contract()
        details  = contract.functions.getBatchDetails(batch_id).call()

        if not details[0]:
            return jsonify({"success": False, "error": "Batch not found"}), 404

        return jsonify({
            "success":     True,
            "batchId":     batch_id,
            "description": details[0],
            "status":      details[1],
            "owner":       details[2]
        })

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500




@app.route("/api/states", methods=["GET"])
def get_states():
    """Return list of all available states"""
    if df_lookup is None:
        return jsonify({"success": False, "error": "Dataset not loaded"}), 500

    states = sorted(df_lookup["state"].unique().tolist())
    return jsonify({"success": True, "states": [s.title() for s in states]})


@app.route("/api/districts/<state>", methods=["GET"])
def get_districts(state):
    """Return list of districts for a given state"""
    if df_lookup is None:
        return jsonify({"success": False, "error": "Dataset not loaded"}), 500

    state_lower = state.lower()
    districts = sorted(
        df_lookup[df_lookup["state"] == state_lower]["district_name"].unique().tolist()
    )
    return jsonify({"success": True, "districts": [d.title() for d in districts]})


@app.route("/api/predict", methods=["POST"])
def predict_demand():
    """Predict crop demand for a given location and month"""
    try:
        if model_bundle is None:
            return jsonify({"success": False, "error": "Model not loaded. Run step1_train_random_forest.py first."}), 500

        data          = request.json
        farmer_state  = data.get("state", "").lower().strip()
        farmer_dist   = data.get("district", "").lower().strip()
        farmer_month  = int(data.get("month", 6))

        model           = model_bundle["model"]
        le_encoders     = model_bundle["le_encoders"]
        FEATURES        = model_bundle["features"]
        all_commodities = model_bundle["all_commodities"]

        farmer_year      = 2025
        farmer_quarter   = (farmer_month - 1) // 3 + 1
        farmer_week      = farmer_month * 4
        farmer_dayofweek = 0

        def safe_encode(le, val):
            if val in le.classes_:
                return int(le.transform([val])[0])
            return 0

        results = []
        for commodity in all_commodities:
            input_data = {}
            for feat in FEATURES:
                if feat == "state":
                    input_data[feat] = safe_encode(le_encoders["state"], farmer_state)
                elif feat == "district_name":
                    input_data[feat] = safe_encode(le_encoders["district_name"], farmer_dist)
                elif feat == "market_name":
                    input_data[feat] = 0
                elif feat == "commodity":
                    input_data[feat] = safe_encode(le_encoders["commodity"], commodity)
                elif feat == "variety":
                    input_data[feat] = 0
                elif feat == "grade":
                    input_data[feat] = 0
                elif feat == "year":
                    input_data[feat] = farmer_year
                elif feat == "month":
                    input_data[feat] = farmer_month
                elif feat == "week":
                    input_data[feat] = farmer_week
                elif feat == "quarter":
                    input_data[feat] = farmer_quarter
                elif feat == "dayofweek":
                    input_data[feat] = farmer_dayofweek
                else:
                    input_data[feat] = 0

            price = model.predict(pd.DataFrame([input_data]))[0]
            results.append({
                "commodity": commodity.title(),
                "predictedPrice": round(float(price), 2)
            })

        # Sort by price descending
        results.sort(key=lambda x: x["predictedPrice"], reverse=True)

        # Add demand labels
        total = len(results)
        for i, r in enumerate(results):
            if i < total * 0.4:
                r["demand"] = "HIGH"
            elif i < total * 0.75:
                r["demand"] = "MEDIUM"
            else:
                r["demand"] = "LOW"

        return jsonify({
            "success":  True,
            "location": f"{farmer_dist.title()}, {farmer_state.title()}",
            "month":    farmer_month,
            "results":  results
        })

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500




if __name__ == "__main__":
    print("=" * 50)
    print("  AgriChain Backend Starting...")
    print(f"  Blockchain : {HARDHAT_RPC}")
    print(f"  Model      : {'Loaded' if model_bundle else 'NOT FOUND'}")
    print(f"  Dataset    : {'Loaded' if df_lookup is not None else 'NOT FOUND'}")
    print("=" * 50)
    app.run(debug=True, port=5000)
