import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Html5QrcodeScanner } from "html5-qrcode";
import { FaSearch, FaSeedling, FaBoxOpen, FaTruck, FaStoreAlt, FaSignOutAlt, FaQrcode, FaCheckCircle } from "react-icons/fa";
import { traceBatch } from "../../api";

function ConsumerDashboard() {
  const [batchId, setBatchId]   = useState("");
  const [result, setResult]     = useState(null);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [scanning, setScanning] = useState(false);
  const navigate = useNavigate();

  const handleTrace = async (id = null) => {
    const idToTrace = id || batchId;
    if (!idToTrace) { setError("Please enter a Batch ID."); return; }

    setLoading(true);
    setError("");
    setResult(null);

    const res = await traceBatch(idToTrace);

    if (res.success) {
      // Build journey from status
      const statusOrder = ["Registered","In Transit","At Warehouse","At Retailer","Delivered"];
      const currentIdx  = statusOrder.indexOf(res.status);

      const journey = [
        { step:"Harvested & Registered", icon:"seed",  done: currentIdx >= 0 },
        { step:"Packed & In Transit",    icon:"truck", done: currentIdx >= 1 },
        { step:"At Warehouse",           icon:"box",   done: currentIdx >= 2 },
        { step:"At Retailer",            icon:"store", done: currentIdx >= 3 },
        { step:"Delivered",              icon:"check", done: currentIdx >= 4 },
      ];

      setResult({ ...res, journey });
      setBatchId(idToTrace);
    } else {
      setError(res.error || "Batch not found on blockchain.");
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!scanning) return;
    const scanner = new Html5QrcodeScanner("qr-reader", { fps:10, qrbox:250 }, false);
    scanner.render((decoded) => {
      try {
        const parsed = JSON.parse(decoded);
        if (parsed.app === "AgriChain") handleTrace(parsed.batchId);
        else handleTrace(decoded);
      } catch { handleTrace(decoded); }
      scanner.clear();
      setScanning(false);
    }, () => {});
  }, [scanning]);

  const handleLogout = () => { localStorage.removeItem("role"); navigate("/"); };

  const iconMap = { seed:<FaSeedling />, box:<FaBoxOpen />, truck:<FaTruck />, store:<FaStoreAlt />, check:<FaCheckCircle /> };

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#0f1f0f,#1a3a2a)", fontFamily:"'Segoe UI',sans-serif", color:"#fff" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"16px 32px", background:"rgba(0,0,0,0.3)", borderBottom:"1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
          <FaSeedling style={{ color:"#7ec850", fontSize:"24px" }} />
          <span style={{ fontWeight:"bold", fontSize:"20px" }}>AgriChain</span>
        </div>
        <span style={{ color:"#a0b890", fontSize:"14px" }}>Consumer Portal</span>
        <button onClick={handleLogout} style={{ background:"transparent", border:"1px solid rgba(255,255,255,0.2)", color:"#a0b890", padding:"6px 14px", borderRadius:"8px", cursor:"pointer" }}>
          <FaSignOutAlt /> Logout
        </button>
      </div>

      <div style={{ padding:"40px 20px" }}>
        <div style={{ textAlign:"center", marginBottom:"30px" }}>
          <h1 style={{ fontSize:"32px", color:"#7ec850", margin:0 }}>Trace Your Produce</h1>
          <p style={{ color:"#a0b890", marginTop:"8px" }}>Enter a Batch ID or scan a QR code — verified on blockchain</p>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleTrace(); }}
          style={{ maxWidth:"500px", margin:"0 auto 16px", display:"flex", gap:"10px" }}>
          <div style={{ flex:1, display:"flex", alignItems:"center", background:"rgba(255,255,255,0.07)", borderRadius:"12px", padding:"12px 16px", border:"1px solid rgba(255,255,255,0.1)" }}>
            <FaSearch style={{ color:"#7ec850", marginRight:"10px" }} />
            <input type="text" placeholder="Enter Batch ID (e.g. BATCH001)" value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              style={{ background:"transparent", border:"none", outline:"none", color:"#fff", width:"100%", fontSize:"15px" }} />
          </div>
          <button type="submit"
            style={{ padding:"12px 24px", background:"linear-gradient(135deg,#5a9e2f,#7ec850)", border:"none", borderRadius:"12px", color:"#fff", fontWeight:"bold", cursor:"pointer" }}>
            {loading ? "..." : "Trace"}
          </button>
        </form>

        <div style={{ textAlign:"center", marginBottom:"20px" }}>
          <button onClick={() => setScanning(true)}
            style={{ padding:"10px 18px", background:"#60a5fa", border:"none", borderRadius:"10px", color:"#fff", fontWeight:"bold", cursor:"pointer" }}>
            <FaQrcode /> Scan QR Code
          </button>
        </div>

        {scanning && <div id="qr-reader" style={{ maxWidth:"320px", margin:"0 auto 30px" }} />}
        {error && <p style={{ color:"#ff6b6b", textAlign:"center" }}>{error}</p>}

        {result && (
          <div style={{ maxWidth:"600px", margin:"0 auto" }}>
            <div style={{ background:"rgba(255,255,255,0.06)", borderRadius:"16px", padding:"24px", marginBottom:"24px", border:"1px solid rgba(126,200,80,0.2)" }}>
              <h2 style={{ color:"#7ec850", marginTop:0 }}>Batch Details — Verified on Blockchain</h2>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px" }}>
                {[
                  { label:"Batch ID",    value: result.batchId },
                  { label:"Description", value: result.description },
                  { label:"Status",      value: result.status },
                  { label:"Owner",       value: `${result.owner?.slice(0,12)}...` },
                ].map((item, i) => (
                  <div key={i}>
                    <p style={{ color:"#a0b890", fontSize:"12px", margin:"0 0 2px" }}>{item.label}</p>
                    <p style={{ color:"#fff", fontWeight:"bold", margin:0 }}>{item.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <h2 style={{ color:"#7ec850", marginBottom:"16px" }}>Product Journey</h2>
            {result.journey.map((step, i) => (
              <div key={i} style={{ display:"flex", alignItems:"flex-start", marginBottom:"20px", gap:"16px" }}>
                <div style={{ width:"44px", height:"44px", borderRadius:"50%", flexShrink:0,
                  background: step.done ? "linear-gradient(135deg,#5a9e2f,#7ec850)" : "rgba(255,255,255,0.1)",
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:"18px" }}>
                  {iconMap[step.icon]}
                </div>
                <div style={{ background:"rgba(255,255,255,0.05)", borderRadius:"12px", padding:"14px 18px", flex:1 }}>
                  <p style={{ margin:0, fontWeight:"bold", color: step.done ? "#7ec850" : "#888" }}>{step.step}</p>
                  <p style={{ margin:"4px 0 0", fontSize:"12px", color:"#a0b890" }}>{step.done ? "Completed" : "Pending"}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ConsumerDashboard;
