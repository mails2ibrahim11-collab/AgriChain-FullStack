import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaShieldAlt, FaCheckCircle, FaTimesCircle, FaClock, FaSeedling, FaSignOutAlt, FaSync } from "react-icons/fa";
import { getAllBatches } from "../../api";

function AdminDashboard() {
  const navigate    = useNavigate();
  const [search, setSearch]   = useState("");
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const searchRef = useRef(null);

  const fetchBatches = async () => {
    setLoading(true);
    setError("");
    const res = await getAllBatches();
    if (res.success) {
      setBatches(res.batches);
    } else {
      setError(res.error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBatches();
    if (searchRef.current) searchRef.current.focus();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("role");
    navigate("/");
  };

  const statusColors = { "Delivered":"#7ec850", "In Transit":"#f59e0b", "At Warehouse":"#60a5fa", "At Retailer":"#a78bfa", "Registered":"#94a3b8" };
  const statusIcons  = { "Delivered":<FaCheckCircle />, "In Transit":<FaClock />, "At Warehouse":<FaClock />, "At Retailer":<FaTimesCircle />, "Registered":<FaClock /> };

  const filtered = batches.filter((b) =>
    b.batchId.toLowerCase().includes(search.toLowerCase()) ||
    b.description.toLowerCase().includes(search.toLowerCase()) ||
    b.status.toLowerCase().includes(search.toLowerCase())
  );

  const total    = batches.length;
  const delivered = batches.filter((b) => b.status === "Delivered").length;
  const inTransit = batches.filter((b) => b.status === "In Transit").length;

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#0f172a,#1e293b)", fontFamily:"'Segoe UI',sans-serif", color:"#fff" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"16px 32px", background:"rgba(0,0,0,0.3)", borderBottom:"1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
          <FaSeedling style={{ color:"#7ec850", fontSize:"24px" }} />
          <span style={{ fontWeight:"bold", fontSize:"20px" }}>AgriChain</span>
        </div>
        <span style={{ color:"#a0b890", fontSize:"14px" }}>Admin Portal</span>
        <button onClick={handleLogout} style={{ background:"transparent", border:"1px solid rgba(255,255,255,0.2)", color:"#a0b890", padding:"6px 14px", borderRadius:"8px", cursor:"pointer" }}>
          <FaSignOutAlt /> Logout
        </button>
      </div>

      <div style={{ textAlign:"center", marginTop:"40px", marginBottom:"30px" }}>
        <FaShieldAlt style={{ fontSize:"40px", color:"#60a5fa" }} />
        <h1 style={{ fontSize:"30px", color:"#60a5fa", margin:"10px 0 4px" }}>Admin Dashboard</h1>
        <p style={{ color:"#94a3b8", margin:0 }}>Live blockchain supply chain data</p>
      </div>

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"16px", maxWidth:"700px", margin:"0 auto 30px" }}>
        {[
          { label:"Total Batches", value:total, color:"#60a5fa" },
          { label:"Delivered",     value:delivered, color:"#7ec850" },
          { label:"In Transit",    value:inTransit, color:"#f59e0b" },
        ].map((s, i) => (
          <div key={i} style={{ background:"rgba(255,255,255,0.05)", borderRadius:"14px", padding:"20px", textAlign:"center", border:`1px solid ${s.color}33` }}>
            <p style={{ fontSize:"32px", fontWeight:"bold", color:s.color, margin:0 }}>{s.value}</p>
            <p style={{ color:"#94a3b8", fontSize:"13px", margin:"4px 0 0" }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search + Refresh */}
      <div style={{ maxWidth:"700px", margin:"0 auto 20px", display:"flex", gap:"10px" }}>
        <input ref={searchRef} type="text" placeholder="Search by Batch ID, description or status..." value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex:1, padding:"12px 16px", background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:"12px", color:"#fff", fontSize:"14px", outline:"none" }} />
        <button onClick={fetchBatches}
          style={{ padding:"12px 18px", background:"rgba(96,165,250,0.15)", border:"1px solid #60a5fa44", borderRadius:"12px", color:"#60a5fa", cursor:"pointer" }}>
          <FaSync />
        </button>
      </div>

      {error && <p style={{ textAlign:"center", color:"#ff6b6b" }}>{error}</p>}
      {loading && <p style={{ textAlign:"center", color:"#94a3b8" }}>Loading from blockchain...</p>}

      {/* Batch List */}
      <div style={{ maxWidth:"700px", margin:"0 auto 40px" }}>
        {filtered.map((batch, i) => (
          <div key={i} style={{ background:"rgba(255,255,255,0.04)", borderRadius:"14px", padding:"18px 20px", marginBottom:"12px", border:"1px solid rgba(255,255,255,0.08)", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:"10px" }}>
            <div>
              <p style={{ margin:"0 0 4px", fontWeight:"bold" }}>{batch.batchId}</p>
              <p style={{ margin:"0 0 4px", fontSize:"13px", color:"#94a3b8" }}>{batch.description}</p>
              <p style={{ margin:0, fontSize:"12px", color:"#64748b" }}>Owner: {batch.owner?.slice(0,10)}...</p>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:"6px", color: statusColors[batch.status] || "#fff", fontWeight:"bold", fontSize:"13px" }}>
              {statusIcons[batch.status]} {batch.status}
            </div>
          </div>
        ))}
        {!loading && filtered.length === 0 && (
          <p style={{ textAlign:"center", color:"#64748b" }}>No batches found.</p>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
