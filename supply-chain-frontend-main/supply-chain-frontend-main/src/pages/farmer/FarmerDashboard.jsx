import { useState, useEffect } from "react";
import { FaSeedling, FaClipboardList, FaSignOutAlt, FaChartBar } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import { registerBatch, getStates, getDistricts, predictDemand } from "../../api";

function FarmerDashboard() {
  const [tab, setTab] = useState("register"); // "register" | "demand"

  // Register batch
  const [batchId, setBatchId]         = useState("");
  const [productName, setProductName] = useState("");
  const [weight, setWeight]           = useState("");
  const [qrData, setQrData]           = useState(null);
  const [message, setMessage]         = useState("");
  const [loading, setLoading]         = useState(false);

  // AI Demand
  const [states, setStates]         = useState([]);
  const [districts, setDistricts]   = useState([]);
  const [selState, setSelState]     = useState("");
  const [selDistrict, setSelDistrict] = useState("");
  const [selMonth, setSelMonth]     = useState(1);
  const [predictions, setPredictions] = useState([]);
  const [predLoading, setPredLoading] = useState(false);
  const [predError, setPredError]   = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    getStates().then((res) => {
      if (res.success) setStates(res.states);
    });
  }, []);

  const handleStateChange = async (e) => {
    const st = e.target.value;
    setSelState(st);
    setSelDistrict("");
    setPredictions([]);
    if (st) {
      const res = await getDistricts(st);
      if (res.success) setDistricts(res.districts);
    }
  };

  const handleRegister = async () => {
    if (!batchId || !productName || !weight) {
      setMessage("Please fill all fields.");
      return;
    }
    setLoading(true);
    setMessage("");
    const description = `${productName} | ${weight}`;
    const res = await registerBatch(batchId, description);
    if (res.success) {
      const qrPayload = JSON.stringify({
        app: "AgriChain", batchId, product: productName,
        farmer: "Farmer", weight
      });
      setQrData(qrPayload);
      setMessage(`Batch ${batchId} registered on blockchain! TX: ${res.txHash?.slice(0,18)}...`);
      setBatchId(""); setProductName(""); setWeight("");
    } else {
      setMessage(`Error: ${res.error}`);
    }
    setLoading(false);
  };

  const handlePredict = async () => {
    if (!selState || !selDistrict) {
      setPredError("Please select state and district.");
      return;
    }
    setPredLoading(true);
    setPredError("");
    const res = await predictDemand(selState, selDistrict, selMonth);
    if (res.success) {
      setPredictions(res.results);
    } else {
      setPredError(res.error);
    }
    setPredLoading(false);
  };

  const downloadQR = () => {
    const canvas = document.getElementById("batchQR");
    const pngUrl = canvas.toDataURL("image/png").replace("image/png", "image/octet-stream");
    const link = document.createElement("a");
    link.href = pngUrl;
    link.download = `AgriChain_${Date.now()}_QR.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleLogout = () => {
    localStorage.removeItem("role");
    navigate("/");
  };

  const demandColor = (d) =>
    d === "HIGH" ? "#2ecc71" : d === "MEDIUM" ? "#f59e0b" : "#e74c3c";

  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#1a2e1a,#2d4a1e,#3d2b1f)", fontFamily:"'Segoe UI',sans-serif", color:"#fff" }}>

      {/* Navbar */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"16px 32px", background:"rgba(0,0,0,0.3)", borderBottom:"1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
          <FaSeedling style={{ color:"#7ec850", fontSize:"24px" }} />
          <span style={{ fontWeight:"bold", fontSize:"20px" }}>AgriChain</span>
        </div>
        <span style={{ color:"#a0b890", fontSize:"14px" }}>Farmer Portal</span>
        <button onClick={handleLogout} style={{ background:"transparent", border:"1px solid rgba(255,255,255,0.2)", color:"#a0b890", padding:"6px 14px", borderRadius:"8px", cursor:"pointer" }}>
          <FaSignOutAlt /> Logout
        </button>
      </div>

      {/* Tab Switcher */}
      <div style={{ display:"flex", justifyContent:"center", gap:"16px", padding:"24px 0 0" }}>
        {[["register","Register Batch","#7ec850"],["demand","Crop Demand AI","#60a5fa"]].map(([key, label, color]) => (
          <button key={key} onClick={() => setTab(key)} style={{
            padding:"10px 28px", borderRadius:"10px", border:"none", cursor:"pointer", fontWeight:"bold", fontSize:"14px",
            background: tab === key ? color : "rgba(255,255,255,0.08)",
            color: tab === key ? "#1a2e1a" : "#a0b890"
          }}>{label}</button>
        ))}
      </div>

      <div style={{ display:"flex", justifyContent:"center", padding:"30px 20px" }}>

        {/* TAB 1 — Register Batch */}
        {tab === "register" && (
          <div style={{ background:"rgba(255,255,255,0.07)", borderRadius:"20px", padding:"40px", maxWidth:"500px", width:"100%" }}>
            <div style={{ textAlign:"center", marginBottom:"30px" }}>
              <FaClipboardList style={{ fontSize:"40px", color:"#7ec850" }} />
              <h1 style={{ margin:"12px 0 6px", fontSize:"24px" }}>Register a New Batch</h1>
              <p style={{ color:"#a0b890", fontSize:"14px", margin:0 }}>Record your harvested crop on the blockchain</p>
            </div>

            <input type="text" placeholder="Batch Number (e.g. BATCH001)" value={batchId} onChange={(e) => setBatchId(e.target.value)}
              style={{ width:"100%", padding:"12px", marginBottom:"14px", borderRadius:"10px", border:"none", boxSizing:"border-box" }} />
            <input type="text" placeholder="Product Name (e.g. Wheat)" value={productName} onChange={(e) => setProductName(e.target.value)}
              style={{ width:"100%", padding:"12px", marginBottom:"14px", borderRadius:"10px", border:"none", boxSizing:"border-box" }} />
            <input type="text" placeholder="Weight (e.g. 500 kg)" value={weight} onChange={(e) => setWeight(e.target.value)}
              style={{ width:"100%", padding:"12px", marginBottom:"16px", borderRadius:"10px", border:"none", boxSizing:"border-box" }} />

            {message && <p style={{ marginBottom:"16px", color: message.startsWith("Error") ? "#ff6b6b" : "#7ec850", fontSize:"13px" }}>{message}</p>}

            <button onClick={handleRegister} disabled={loading}
              style={{ width:"100%", padding:"12px", background:"linear-gradient(135deg,#5a9e2f,#7ec850)", border:"none", borderRadius:"10px", color:"#fff", fontWeight:"bold", cursor:"pointer" }}>
              {loading ? "Registering on Blockchain..." : "Register Batch"}
            </button>

            {qrData && (
              <div style={{ marginTop:"30px", display:"flex", flexDirection:"column", alignItems:"center", gap:"14px" }}>
                <h3>Batch QR Code</h3>
                <div style={{ background:"#fff", padding:"12px", borderRadius:"12px" }}>
                  <QRCodeCanvas id="batchQR" value={qrData} size={200} bgColor="#ffffff" fgColor="#000000" />
                </div>
                <button onClick={downloadQR}
                  style={{ padding:"10px 18px", borderRadius:"10px", border:"none", background:"#7ec850", color:"#1a2e1a", fontWeight:"bold", cursor:"pointer" }}>
                  Download QR
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2 — AI Crop Demand */}
        {tab === "demand" && (
          <div style={{ background:"rgba(255,255,255,0.07)", borderRadius:"20px", padding:"40px", maxWidth:"600px", width:"100%" }}>
            <div style={{ textAlign:"center", marginBottom:"30px" }}>
              <FaChartBar style={{ fontSize:"40px", color:"#60a5fa" }} />
              <h1 style={{ margin:"12px 0 6px", fontSize:"24px" }}>Crop Demand Forecast</h1>
              <p style={{ color:"#a0b890", fontSize:"14px", margin:0 }}>Find out which crops are in HIGH demand for your region</p>
            </div>

            <select value={selState} onChange={handleStateChange}
              style={{ width:"100%", padding:"12px", marginBottom:"14px", borderRadius:"10px", border:"none", background:"#fff", color:"#1a2e1a", boxSizing:"border-box" }}>
              <option value="">-- Select State --</option>
              {states.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>

            <select value={selDistrict} onChange={(e) => setSelDistrict(e.target.value)} disabled={!selState}
              style={{ width:"100%", padding:"12px", marginBottom:"14px", borderRadius:"10px", border:"none", background:"#fff", color:"#1a2e1a", boxSizing:"border-box" }}>
              <option value="">-- Select District --</option>
              {districts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>

            <select value={selMonth} onChange={(e) => setSelMonth(parseInt(e.target.value))}
              style={{ width:"100%", padding:"12px", marginBottom:"20px", borderRadius:"10px", border:"none", background:"#fff", color:"#1a2e1a", boxSizing:"border-box" }}>
              {months.map((m, i) => <option key={i} value={i+1}>{m}</option>)}
            </select>

            {predError && <p style={{ color:"#ff6b6b", fontSize:"13px", marginBottom:"14px" }}>{predError}</p>}

            <button onClick={handlePredict} disabled={predLoading}
              style={{ width:"100%", padding:"12px", background:"linear-gradient(135deg,#2563eb,#60a5fa)", border:"none", borderRadius:"10px", color:"#fff", fontWeight:"bold", cursor:"pointer" }}>
              {predLoading ? "Analyzing..." : "Get Crop Recommendations"}
            </button>

            {predictions.length > 0 && (
              <div style={{ marginTop:"30px" }}>
                <h3 style={{ color:"#60a5fa", marginBottom:"16px" }}>Results for {selDistrict}, {selState} — {months[selMonth-1]}</h3>
                {predictions.map((p, i) => (
                  <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"14px 16px", marginBottom:"10px", borderRadius:"12px", background:"rgba(255,255,255,0.06)", border:`1px solid ${demandColor(p.demand)}44` }}>
                    <div>
                      <p style={{ margin:0, fontWeight:"bold", fontSize:"16px" }}>{p.commodity}</p>
                      <p style={{ margin:"2px 0 0", fontSize:"12px", color:"#a0b890" }}>Predicted Price</p>
                    </div>
                    <div style={{ textAlign:"right" }}>
                      <p style={{ margin:0, fontWeight:"bold", color: demandColor(p.demand), fontSize:"18px" }}>Rs. {p.predictedPrice}</p>
                      <span style={{ fontSize:"12px", fontWeight:"bold", color: demandColor(p.demand) }}>{p.demand} DEMAND</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default FarmerDashboard;
