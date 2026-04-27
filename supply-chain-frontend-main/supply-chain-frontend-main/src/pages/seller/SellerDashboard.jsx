import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaExchangeAlt, FaBoxOpen, FaTags, FaSeedling, FaSignOutAlt, FaTruck, FaWarehouse, FaStore, FaCheckCircle } from "react-icons/fa";
import { transferBatch } from "../../api";

const ROLE_ADDRESSES = {
  "Distributor": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
  "Warehouse":   "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
  "Retailer":    "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
  "Consumer":    "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65",
};

const ROLE_STATUS = {
  "Distributor": "In Transit",
  "Warehouse":   "At Warehouse",
  "Retailer":    "At Retailer",
  "Consumer":    "Delivered",
};

function SellerDashboard() {
  const [batchId,    setBatchId]    = useState("");
  const [transferTo, setTransferTo] = useState("");
  const [status,     setStatus]     = useState("In Transit");
  const [message,    setMessage]    = useState("");
  const [error,      setError]      = useState("");
  const [loading,    setLoading]    = useState(false);
  const navigate = useNavigate();

  const handleRoleChange = (role) => {
    setTransferTo(role);
    if (ROLE_STATUS[role]) setStatus(ROLE_STATUS[role]);
  };

  const handleTransfer = async () => {
    if (!batchId) {
      setError("Please enter a Batch ID.");
      setMessage("");
      return;
    }
    if (!transferTo) {
      setError("Please select who you are transferring to.");
      setMessage("");
      return;
    }
    const newOwner = ROLE_ADDRESSES[transferTo];
    setLoading(true);
    setError("");
    setMessage("");
    const res = await transferBatch(batchId, newOwner, status);
    if (res.success) {
      setMessage(`Batch ${batchId} transferred to ${transferTo}! TX: ${res.txHash?.slice(0, 18)}...`);
      setBatchId(""); setTransferTo(""); setStatus("In Transit");
    } else {
      setError(`Error: ${res.error}`);
    }
    setLoading(false);
  };

  const handleLogout = () => { localStorage.removeItem("role"); navigate("/"); };

  const inputStyle = { background: "transparent", border: "none", outline: "none", color: "#fff", width: "100%", fontSize: "14px" };
  const wrapStyle  = { display: "flex", alignItems: "center", background: "rgba(255,255,255,0.07)", borderRadius: "10px", padding: "10px 14px", border: "1px solid rgba(255,255,255,0.1)", marginBottom: "18px" };

  const roleIcons = {
    "Distributor": <FaTruck style={{ marginRight: "8px" }} />,
    "Warehouse":   <FaWarehouse style={{ marginRight: "8px" }} />,
    "Retailer":    <FaStore style={{ marginRight: "8px" }} />,
    "Consumer":    <FaCheckCircle style={{ marginRight: "8px" }} />,
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg,#1a1a2e,#2d2b3d,#1a2e1a)", fontFamily: "'Segoe UI',sans-serif", color: "#fff" }}>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 32px", background: "rgba(0,0,0,0.3)", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <FaSeedling style={{ color: "#7ec850", fontSize: "24px" }} />
          <span style={{ fontWeight: "bold", fontSize: "20px" }}>AgriChain</span>
        </div>
        <span style={{ color: "#a0b890", fontSize: "14px" }}>Seller Portal</span>
        <button onClick={handleLogout} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.2)", color: "#a0b890", padding: "6px 14px", borderRadius: "8px", cursor: "pointer" }}>
          <FaSignOutAlt /> Logout
        </button>
      </div>

      <div style={{ textAlign: "center", marginTop: "40px", marginBottom: "30px" }}>
        <FaExchangeAlt style={{ fontSize: "40px", color: "#a78bfa" }} />
        <h1 style={{ fontSize: "30px", color: "#a78bfa", margin: "10px 0 4px" }}>Seller Dashboard</h1>
        <p style={{ color: "#9a9ab0", margin: 0 }}>Record batch transfers on the blockchain</p>
      </div>

      <div style={{ maxWidth: "480px", margin: "0 auto", background: "rgba(255,255,255,0.05)", borderRadius: "20px", padding: "36px", border: "1px solid rgba(167,139,250,0.2)" }}>
        <h2 style={{ color: "#a78bfa", marginTop: 0, marginBottom: "24px" }}>Transfer a Batch</h2>

        {/* Batch ID */}
        <div style={wrapStyle}>
          <FaBoxOpen style={{ color: "#a78bfa", marginRight: "10px" }} />
          <input
            type="text"
            placeholder="Batch ID (e.g. BATCH001)"
            value={batchId}
            onChange={(e) => setBatchId(e.target.value)}
            style={inputStyle}
          />
        </div>

        {/* Transfer To — button grid instead of wallet address input */}
        <div style={{ marginBottom: "18px" }}>
          <p style={{ color: "#a0b890", fontSize: "13px", marginBottom: "10px", marginTop: 0 }}>
            Transfer To
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            {Object.keys(ROLE_ADDRESSES).map((role) => (
              <button
                key={role}
                onClick={() => handleRoleChange(role)}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center",
                  padding: "10px 14px", borderRadius: "10px",
                  border: transferTo === role ? "2px solid #a78bfa" : "1px solid rgba(255,255,255,0.1)",
                  background: transferTo === role ? "rgba(167,139,250,0.15)" : "rgba(255,255,255,0.05)",
                  color: transferTo === role ? "#a78bfa" : "#ccc",
                  cursor: "pointer", fontSize: "14px",
                  fontWeight: transferTo === role ? "bold" : "normal",
                  transition: "all 0.2s",
                }}
              >
                {roleIcons[role]}{role}
              </button>
            ))}
          </div>
        </div>

        {/* Status — auto set but still editable */}
        <div style={wrapStyle}>
          <FaTags style={{ color: "#a78bfa", marginRight: "10px" }} />
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ ...inputStyle, background: "transparent" }}>
            <option value="In Transit"   style={{ background: "#2d2b3d" }}>In Transit</option>
            <option value="At Warehouse" style={{ background: "#2d2b3d" }}>At Warehouse</option>
            <option value="At Retailer"  style={{ background: "#2d2b3d" }}>At Retailer</option>
            <option value="Delivered"    style={{ background: "#2d2b3d" }}>Delivered</option>
          </select>
        </div>

        {/* Summary */}
        {transferTo && (
          <div style={{ background: "rgba(167,139,250,0.08)", border: "1px solid rgba(167,139,250,0.2)", borderRadius: "10px", padding: "12px 14px", marginBottom: "18px", fontSize: "13px", color: "#c4b5fd" }}>
            Transferring to <strong>{transferTo}</strong> with status <strong>{status}</strong>
          </div>
        )}

        {error   && <p style={{ color: "#ff6b6b", fontSize: "13px", marginBottom: "16px" }}>{error}</p>}
        {message && <p style={{ color: "#7ec850", fontSize: "13px", marginBottom: "16px" }}>{message}</p>}

        <button
          onClick={handleTransfer}
          disabled={loading}
          style={{ width: "100%", padding: "12px", background: "linear-gradient(135deg,#7c3aed,#a78bfa)", border: "none", borderRadius: "10px", color: "#fff", fontSize: "16px", fontWeight: "bold", cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1 }}
        >
          {loading ? "Recording on Blockchain..." : "Record Transfer"}
        </button>
      </div>
    </div>
  );
}

export default SellerDashboard;