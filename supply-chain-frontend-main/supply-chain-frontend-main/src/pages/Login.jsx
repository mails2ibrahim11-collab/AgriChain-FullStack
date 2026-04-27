import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaLeaf, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaUserAlt } from "react-icons/fa";
import mockUsers from "../mockUsers";

function Login() {
  const [mode, setMode]             = useState("login"); // "login" | "signup"
  const [email, setEmail]           = useState("");
  const [password, setPassword]     = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [role, setRole]             = useState("farmer");
  const [error, setError]           = useState("");
  const [success, setSuccess]       = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  // ---- LOGIN ----
  const handleLogin = () => {
    // Check mock users first
    let user = mockUsers.find((u) => u.email === email && u.password === password);

    // Then check locally registered users
    if (!user) {
      const registered = JSON.parse(localStorage.getItem("registeredUsers") || "[]");
      user = registered.find((u) => u.email === email && u.password === password);
    }

    if (user) {
      localStorage.setItem("role", user.role);
      navigate("/" + user.role);
    } else {
      setError("Invalid email or password.");
    }
  };

  // ---- SIGNUP ----
  const handleSignup = () => {
    setError("");
    setSuccess("");

    if (!email || !password || !confirmPass) {
      setError("Please fill all fields.");
      return;
    }
    if (!email.includes("@")) {
      setError("Please enter a valid email.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPass) {
      setError("Passwords do not match.");
      return;
    }

    // Check if email already exists
    const registered = JSON.parse(localStorage.getItem("registeredUsers") || "[]");
    const alreadyExists =
      mockUsers.find((u) => u.email === email) ||
      registered.find((u) => u.email === email);

    if (alreadyExists) {
      setError("An account with this email already exists.");
      return;
    }

    // Save new user
    const newUser = { email, password, role };
    registered.push(newUser);
    localStorage.setItem("registeredUsers", JSON.stringify(registered));

    setSuccess("Account created! You can now log in.");
    setEmail("");
    setPassword("");
    setConfirmPass("");
    setRole("farmer");
    setTimeout(() => {
      setMode("login");
      setSuccess("");
    }, 1500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    mode === "login" ? handleLogin() : handleSignup();
  };

  const inputWrap = {
    display: "flex", alignItems: "center",
    background: "rgba(255,255,255,0.08)", borderRadius: "10px",
    padding: "10px 14px", border: "1px solid rgba(255,255,255,0.1)",
  };
  const inputStyle = {
    background: "transparent", border: "none", outline: "none",
    color: "#fff", width: "100%", fontSize: "14px",
  };
  const labelStyle = {
    color: "#a0b890", fontSize: "13px", display: "block", marginBottom: "6px",
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #1a2e1a 0%, #2d4a1e 50%, #3d2b1f 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Segoe UI', sans-serif",
    }}>
      <div style={{
        background: "rgba(255,255,255,0.07)", backdropFilter: "blur(10px)",
        borderRadius: "20px", padding: "50px 40px", width: "100%", maxWidth: "400px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.1)",
      }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <FaLeaf style={{ fontSize: "48px", color: "#7ec850" }} />
          <h1 style={{ color: "#fff", margin: "10px 0 4px", fontSize: "26px" }}>AgriChain</h1>
          <p style={{ color: "#a0b890", margin: 0, fontSize: "14px" }}>
            AI-Powered Supply Chain Traceability
          </p>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: "flex", marginBottom: "24px", background: "rgba(255,255,255,0.05)", borderRadius: "10px", padding: "4px" }}>
          {["login", "signup"].map((m) => (
            <button key={m} onClick={() => { setMode(m); setError(""); setSuccess(""); }}
              style={{
                flex: 1, padding: "8px", border: "none", borderRadius: "8px", cursor: "pointer",
                fontWeight: "bold", fontSize: "14px",
                background: mode === m ? "linear-gradient(135deg,#5a9e2f,#7ec850)" : "transparent",
                color: mode === m ? "#1a2e1a" : "#a0b890",
              }}>
              {m === "login" ? "Login" : "Sign Up"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>

          {/* Email */}
          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Email Address</label>
            <div style={inputWrap}>
              <FaEnvelope style={{ color: "#7ec850", marginRight: "10px" }} />
              <input type="email" placeholder="Enter your email" value={email}
                onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
            </div>
          </div>

          {/* Password */}
          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Password</label>
            <div style={inputWrap}>
              <FaLock style={{ color: "#7ec850", marginRight: "10px" }} />
              <input type={showPassword ? "text" : "password"}
                placeholder="Enter your password" value={password}
                onChange={(e) => setPassword(e.target.value)} style={inputStyle} />
              <span onClick={() => setShowPassword(!showPassword)}
                style={{ color: "#7ec850", cursor: "pointer", marginLeft: "8px" }}>
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>
          </div>

          {/* Confirm Password — signup only */}
          {mode === "signup" && (
            <div style={{ marginBottom: "16px" }}>
              <label style={labelStyle}>Confirm Password</label>
              <div style={inputWrap}>
                <FaLock style={{ color: "#7ec850", marginRight: "10px" }} />
                <input type="password" placeholder="Confirm your password" value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)} style={inputStyle} />
              </div>
            </div>
          )}

          {/* Role — signup only */}
          {mode === "signup" && (
            <div style={{ marginBottom: "20px" }}>
              <label style={labelStyle}>Select Role</label>
              <div style={inputWrap}>
                <FaUserAlt style={{ color: "#7ec850", marginRight: "10px" }} />
                <select value={role} onChange={(e) => setRole(e.target.value)}
                  style={{ ...inputStyle, background: "transparent" }}>
                  <option value="farmer"   style={{ background: "#2d4a1e" }}>Farmer</option>
                  <option value="seller"   style={{ background: "#2d4a1e" }}>Seller</option>
                  <option value="consumer" style={{ background: "#2d4a1e" }}>Consumer</option>
                  <option value="admin"    style={{ background: "#2d4a1e" }}>Admin</option>
                </select>
              </div>
            </div>
          )}

          {/* Error / Success */}
          {error && (
            <p style={{ color: "#ff6b6b", fontSize: "13px", marginBottom: "16px", textAlign: "center" }}>
              {error}
            </p>
          )}
          {success && (
            <p style={{ color: "#7ec850", fontSize: "13px", marginBottom: "16px", textAlign: "center" }}>
              {success}
            </p>
          )}

          {/* Submit Button */}
          <button type="submit" style={{
            width: "100%", padding: "12px",
            background: "linear-gradient(135deg, #5a9e2f, #7ec850)",
            border: "none", borderRadius: "10px", color: "#fff",
            fontSize: "16px", fontWeight: "bold", cursor: "pointer",
          }}>
            {mode === "login" ? "Login" : "Create Account"}
          </button>

        </form>

        {/* Demo credentials hint */}
        {mode === "login" && (
          <div style={{ marginTop: "20px", padding: "12px", background: "rgba(255,255,255,0.04)", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.08)" }}>
            <p style={{ color: "#6a8060", fontSize: "11px", margin: "0 0 6px", fontWeight: "bold" }}>DEMO ACCOUNTS</p>
            <p style={{ color: "#6a8060", fontSize: "11px", margin: "2px 0" }}>farmer.ibrahim@agrichain.com / farmer123</p>
            <p style={{ color: "#6a8060", fontSize: "11px", margin: "2px 0" }}>seller.market@agrichain.com / seller123</p>
            <p style={{ color: "#6a8060", fontSize: "11px", margin: "2px 0" }}>admin.control@agrichain.com / admin123</p>
            <p style={{ color: "#6a8060", fontSize: "11px", margin: "2px 0" }}>consumer.user@agrichain.com / consumer123</p>
          </div>
        )}

        <p style={{ color: "#6a8060", fontSize: "12px", textAlign: "center", marginTop: "20px" }}>
          AgriChain © 2026 — Blockchain + AI Agriculture
        </p>
      </div>
    </div>
  );
}

export default Login;
