import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation, Navigate } from "react-router-dom";
import axios from "axios";
import { QRCodeSVG } from "qrcode.react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./App.css";

// Use the current hostname so devices on the local network can connect to the API
const API = `https://nkvd7xx6-5000.inc1.devtunnels.ms`;

// ==========================================
// ================= LANDING ================
// ==========================================
function LandingPage() {
  // Hardcoded to your exact network IP so the QR code will always scan properly on any phone,
  // regardless of if this page is opened on 'localhost' or '127.0.0.1' on the computer.
  const checkinUrl = `http://192.168.100.186:3000/checkin`;

  return (
    <div className="landing-container d-flex flex-column align-items-center justify-content-center min-vh-100 bg-light p-4">
      <div className="text-center w-100" style={{ maxWidth: "800px" }}>
        <h1 className="display-4 fw-bold mb-4 text-primary">Welcome to VSM</h1>
        <p className="lead mb-5 text-secondary">The modern Visitor Management System</p>

        <div className="d-flex gap-4 justify-content-center flex-wrap mb-5">
          <Link to="/checkin" className="btn btn-primary btn-lg shadow-sm px-5 py-3 rounded-pill fw-semibold">
            <i className="bi bi-person-badge me-2"></i> Visitor Check-in
          </Link>
          <Link to="/admin" className="btn btn-outline-dark btn-lg shadow-sm px-5 py-3 rounded-pill fw-semibold bg-white">
            <i className="bi bi-shield-lock me-2"></i> Admin Portal
          </Link>
        </div>

        {/* <div className="card shadow-sm border-0 rounded-4 bg-white mx-auto fade-in mt-4" style={{ maxWidth: "350px" }}>
          <div className="card-body p-4 text-center">
            <h5 className="fw-bold mb-1">Mobile Check-in</h5>
            <p className="text-secondary mb-2 small">Scan or visit the URL below with your phone</p>

            <a href={checkinUrl} target="_blank" rel="noreferrer" className="d-block mb-3 fw-bold small word-break text-decoration-none text-primary">
              {checkinUrl}
            </a>

            <div className="bg-light p-3 rounded-4 d-inline-block border">
              <QRCodeSVG value={checkinUrl} size={160} level={"H"} />
            </div>
          </div>
        </div> */}

      </div>
    </div>
  );
}

// ==========================================
// ============= SELF CHECK-IN ==============
// ==========================================
function SelfCheckin() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [visitorEmail, setVisitorEmail] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [personToMeet, setPersonToMeet] = useState("");
  const [purpose, setPurpose] = useState("");
  const [idDocument, setIdDocument] = useState(null);

  const [message, setMessage] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: "", type: "" });

    // Validation
    if (!fullName.trim() || !phone.trim() || !personToMeet.trim() || !purpose.trim()) {
      setMessage({ text: "Please fill in all required fields.", type: "danger" });
      return;
    }
    if (!/^[0-9]{10}$/.test(phone)) {
      setMessage({ text: "Phone number must be 10 digits.", type: "danger" });
      return;
    }
    if (visitorEmail && !/^\S+@\S+\.\S+$/.test(visitorEmail)) {
      setMessage({ text: "Invalid email format.", type: "danger" });
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("full_name", fullName);
    formData.append("phone", phone);
    formData.append("email", visitorEmail);
    formData.append("id_number", idNumber);
    formData.append("person_to_meet", personToMeet);
    formData.append("purpose", purpose);
    if (idDocument) {
      formData.append("id_document", idDocument);
    }

    try {
      await axios.post(`${API}/public/add-visitor`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setMessage({ text: "Check-in successful! Welcome to the building.", type: "success" });
      setTimeout(() => {
        navigate("/");
      }, 3000);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Check-in failed. Please try again.", type: "danger" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkin-container min-vh-100 d-flex align-items-center justify-content-center py-5">
      <div className="card shadow-lg border-0 rounded-4" style={{ maxWidth: "500px", width: "100%" }}>
        <div className="card-body p-5">
          <div className="text-center mb-4">
            <h2 className="fw-bold text-primary">Self Check-in</h2>
            <p className="text-muted">Please provide your details below</p>
          </div>

          {message.text && (
            <div className={`alert alert-${message.type} alert-dismissible fade show`} role="alert">
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label fw-semibold">Full Name *</label>
              <input type="text" className="form-control form-control-lg bg-light" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>

            <div className="row mb-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Phone *</label>
                <input type="tel" className="form-control form-control-lg bg-light" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">ID Number</label>
                <input type="text" className="form-control form-control-lg bg-light" value={idNumber} onChange={(e) => setIdNumber(e.target.value)} />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">Email Address</label>
              <input type="email" className="form-control form-control-lg bg-light" value={visitorEmail} onChange={(e) => setVisitorEmail(e.target.value)} />
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">Person to Meet *</label>
              <input type="text" className="form-control form-control-lg bg-light" value={personToMeet} onChange={(e) => setPersonToMeet(e.target.value)} required />
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold">Purpose of Visit *</label>
              <textarea className="form-control form-control-lg bg-light" rows="2" value={purpose} onChange={(e) => setPurpose(e.target.value)} required></textarea>
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold">ID Document (Image or PDF)</label>
              <input
                type="file"
                className="form-control form-control-lg bg-light"
                accept="image/*,.pdf"
                onChange={(e) => setIdDocument(e.target.files[0])}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg w-100 rounded-pill fw-bold" disabled={loading}>
              {loading ? "Processing..." : "Submit Check-in"}
            </button>
            <div className="text-center mt-3">
              <Link to="/" className="text-decoration-none text-secondary">Cancel and return home</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// ============= ADMIN PORTAL ===============
// ==========================================

function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API}/login`, { email, password });
      localStorage.setItem("token", res.data.token);
      onLogin(res.data.token);
    } catch (err) {
      setMessage("Invalid Email or Password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="card shadow-lg border-0 rounded-4" style={{ maxWidth: "400px", width: "100%" }}>
        <div className="card-body p-5">
          <div className="text-center mb-4">
            <h3 className="fw-bold">Admin Portal</h3>
            <p className="text-muted">Sign in to manage visitors</p>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <input
                type="email"
                className="form-control form-control-lg bg-light"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="mb-4">
              <input
                type="password"
                className="form-control form-control-lg bg-light"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-dark btn-lg w-100 rounded-pill fw-bold" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
            {message && <p className="text-danger text-center mt-3 mb-0">{message}</p>}
          </form>
          <div className="text-center mt-4">
            <Link to="/" className="text-decoration-none text-secondary small">Back to Home</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminLayout({ children, onLogout }) {
  const location = useLocation();
  const currentPath = location.pathname;

  return (
    <div className="d-flex min-vh-100 bg-light">
      {/* SIDEBAR */}
      <div className="bg-dark text-white p-4 shadow d-flex flex-column" style={{ width: "260px" }}>
        <div className="text-center mb-4">
          <h4 className="fw-bold mb-0 text-white">VSM Admin</h4>
          <small className="text-secondary">Dashboard</small>
        </div>
        <hr className="border-secondary" />

        <div className="d-flex flex-column gap-2 flex-grow-1">
          <Link
            to="/admin"
            className={`btn w-100 text-start px-3 py-2 rounded-3 ${currentPath === "/admin" ? "btn-primary" : "btn-outline-secondary border-0 text-white"}`}
          >
            Overview
          </Link>
          <Link
            to="/admin/visitors"
            className={`btn w-100 text-start px-3 py-2 rounded-3 ${currentPath === "/admin/visitors" ? "btn-primary" : "btn-outline-secondary border-0 text-white"}`}
          >
            Visitor Log
          </Link>

          <div className="mt-4 px-2">
            <h6 className="text-uppercase text-secondary small fw-bold mb-3">Quick Actions</h6>
            <Link
              to="/admin/add"
              className={`btn w-100 text-start px-3 py-2 rounded-3 ${currentPath === "/admin/add" ? "btn-primary" : "btn-outline-secondary border-0 text-white"}`}
            >
              + Manual Add
            </Link>
            <Link
              to="/admin/qr-generator"
              className={`btn w-100 text-start px-3 py-2 rounded-3 ${currentPath === "/admin/qr-generator" ? "btn-primary" : "btn-outline-secondary border-0 text-white"}`}
            >
              <i className="bi bi-qr-code me-2"></i> QR Generator
            </Link>
          </div>
        </div>

        <button className="btn btn-danger w-100 mt-auto rounded-3" onClick={onLogout}>
          Sign Out
        </button>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-grow-1 p-5 overflow-auto">
        {children}
      </div>
    </div>
  );
}

function AdminDashboard({ visitors }) {
  const totalVisitors = visitors.length;
  const insideVisitors = visitors.filter(v => !v.checkout_time).length;
  const checkedOutVisitors = visitors.filter(v => v.checkout_time).length;

  return (
    <div className="fade-in">
      <div className="d-flex justify-content-between align-items-center mb-5">
        <div>
          <h2 className="fw-bold text-dark mb-0">Overview</h2>
          <p className="text-secondary mb-0">Today's visitor statistics and tools</p>
        </div>
      </div>

      <div className="row g-4 mb-5">
        <div className="col-md-4">
          <div className="card shadow-sm border-0 rounded-4 h-100 bg-white">
            <div className="card-body p-4 d-flex align-items-center">
              <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-circle me-4">
                <i className="bi bi-people fs-3"></i>
              </div>
              <div>
                <h6 className="text-secondary fw-bold text-uppercase mb-1">Total Visitors</h6>
                <h2 className="fw-bold mb-0">{totalVisitors}</h2>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card shadow-sm border-0 rounded-4 h-100 bg-white">
            <div className="card-body p-4 d-flex align-items-center">
              <div className="bg-success bg-opacity-10 text-success p-3 rounded-circle me-4">
                <i className="bi bi-box-arrow-in-right fs-3"></i>
              </div>
              <div>
                <h6 className="text-secondary fw-bold text-uppercase mb-1">Checked In (Inside)</h6>
                <h2 className="fw-bold mb-0">{insideVisitors}</h2>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card shadow-sm border-0 rounded-4 h-100 bg-white">
            <div className="card-body p-4 d-flex align-items-center">
              <div className="bg-secondary bg-opacity-10 text-secondary p-3 rounded-circle me-4">
                <i className="bi bi-box-arrow-right fs-3"></i>
              </div>
              <div>
                <h6 className="text-secondary fw-bold text-uppercase mb-1">Checked Out</h6>
                <h2 className="fw-bold mb-0">{checkedOutVisitors}</h2>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-12">
          <div className="card shadow-sm border-0 rounded-4 bg-white">
            <div className="card-body p-4">
              <h5 className="fw-bold mb-4">Recent Activity (Inside)</h5>
              {insideVisitors === 0 ? (
                <p className="text-muted text-center pt-4">No visitors currently inside.</p>
              ) : (
                <ul className="list-group list-group-flush">
                  {visitors.filter(v => !v.checkout_time).slice(0, 5).map(v => (
                    <li key={v.id} className="list-group-item px-0 py-3 d-flex justify-content-between align-items-center border-bottom-0">
                      <div>
                        <h6 className="mb-0 fw-semibold">{v.full_name}</h6>
                        <small className="text-secondary">To meet: {v.person_to_meet}</small>
                      </div>
                      <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2">Inside</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminVisitors({ visitors, fetchVisitors }) {
  const handleCheckout = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API}/checkout/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchVisitors();
    } catch (err) {
      console.log(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API}/delete-visitor/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchVisitors();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="fade-in">
      <div className="mb-5">
        <h2 className="fw-bold text-dark mb-0">Visitor Log</h2>
        <p className="text-secondary">Complete history of all visitors</p>
      </div>

      <div className="card shadow-sm border-0 rounded-4 bg-white overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="py-3 px-4 text-secondary fw-semibold">Name & Contact</th>
                <th className="py-3 px-4 text-secondary fw-semibold">Meeting Info</th>
                <th className="py-3 px-4 text-secondary fw-semibold">Time</th>
                <th className="py-3 px-4 text-secondary fw-semibold">Status</th>
                <th className="py-3 px-4 text-end text-secondary fw-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visitors.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-5 text-muted">No visitors found.</td>
                </tr>
              ) : visitors.map(visitor => (
                <tr key={visitor.id}>
                  <td className="py-3 px-4">
                    <div className="fw-semibold text-dark">{visitor.full_name}</div>
                    <div className="small text-secondary">{visitor.phone} {visitor.email && `• ${visitor.email}`}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div><span className="text-muted small">Host: </span>{visitor.person_to_meet}</div>
                    <div className="text-truncate" style={{ maxWidth: '150px' }} title={visitor.purpose}><span className="text-muted small">Purpose: </span>{visitor.purpose}</div>
                    {visitor.id_document && (
                      <div className="mt-1">
                        <a href={`${API}/uploads/visiter-doc/${visitor.id_document}`} target="_blank" rel="noreferrer" className="badge bg-info bg-opacity-10 text-info text-decoration-none">
                          <i className="bi bi-file-earmark-text me-1"></i> View ID
                        </a>
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="small text-dark">In: {new Date(visitor.checkin_time).toLocaleString()}</div>
                    {visitor.checkout_time && <div className="small text-secondary">Out: {new Date(visitor.checkout_time).toLocaleString()}</div>}
                  </td>
                  <td className="py-3 px-4">
                    {visitor.checkout_time ? (
                      <span className="badge bg-secondary bg-opacity-10 text-secondary rounded-pill px-3 py-2">Checked Out</span>
                    ) : (
                      <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2">Inside</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-end">
                    {!visitor.checkout_time && (
                      <button className="btn btn-sm btn-outline-success rounded-pill me-2 px-3" onClick={() => handleCheckout(visitor.id)}>
                        Checkout
                      </button>
                    )}
                    <button className="btn btn-sm btn-outline-danger rounded-pill px-3" onClick={() => handleDelete(visitor.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AdminAddManual({ fetchVisitors }) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [visitorEmail, setVisitorEmail] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [personToMeet, setPersonToMeet] = useState("");
  const [purpose, setPurpose] = useState("");
  const [idDocument, setIdDocument] = useState(null);

  const [message, setMessage] = useState({ text: "", type: "" });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("full_name", fullName);
    formData.append("phone", phone);
    formData.append("email", visitorEmail);
    formData.append("id_number", idNumber);
    formData.append("person_to_meet", personToMeet);
    formData.append("purpose", purpose);
    if (idDocument) {
      formData.append("id_document", idDocument);
    }

    try {
      await axios.post(`${API}/add-visitor`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data"
        }
      });
      fetchVisitors();

      // Clear the form fields upon success
      setFullName("");
      setPhone("");
      setVisitorEmail("");
      setIdNumber("");
      setPersonToMeet("");
      setPurpose("");
      setIdDocument(null);

      setMessage({ text: "Visitor added successfully.", type: "success" });
      setTimeout(() => {
        setMessage({ text: "", type: "" });
      }, 3000);

    } catch (err) {
      setMessage({ text: "Error saving visitor.", type: "danger" });
    }
  };

  return (
    <div className="fade-in max-w-lg">
      <div className="mb-5">
        <h2 className="fw-bold text-dark mb-0">Manual Registration</h2>
        <p className="text-secondary">Register a visitor manually from the admin desk</p>
      </div>

      <div className="card shadow-sm border-0 rounded-4 bg-white" style={{ maxWidth: '600px' }}>
        <div className="card-body p-5">
          {message.text && <div className={`alert alert-${message.type}`}>{message.text}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label text-muted small fw-bold">Full Name *</label>
              <input type="text" className="form-control bg-light border-0 px-3 py-2" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div className="row mb-3">
              <div className="col-md-6">
                <label className="form-label text-muted small fw-bold">Phone *</label>
                <input type="text" className="form-control bg-light border-0 px-3 py-2" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label className="form-label text-muted small fw-bold">Email</label>
                <input type="email" className="form-control bg-light border-0 px-3 py-2" value={visitorEmail} onChange={(e) => setVisitorEmail(e.target.value)} />
              </div>
            </div>
            <div className="mb-3">
              <label className="form-label text-muted small fw-bold">ID Number</label>
              <input type="text" className="form-control bg-light border-0 px-3 py-2" value={idNumber} onChange={(e) => setIdNumber(e.target.value)} />
            </div>
            <div className="row mb-4">
              <div className="col-md-6">
                <label className="form-label text-muted small fw-bold">Person To Meet *</label>
                <input type="text" className="form-control bg-light border-0 px-3 py-2" value={personToMeet} onChange={(e) => setPersonToMeet(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label className="form-label text-muted small fw-bold">Purpose *</label>
                <input type="text" className="form-control bg-light border-0 px-3 py-2" value={purpose} onChange={(e) => setPurpose(e.target.value)} required />
              </div>
            </div>
            <div className="mb-4">
              <label className="form-label text-muted small fw-bold">ID Document (Image or PDF)</label>
              <input
                type="file"
                className="form-control bg-light border-0 px-3 py-2 w-100"
                accept="image/*,.pdf"
                onChange={(e) => setIdDocument(e.target.files[0])}
              />
            </div>
            <button type="submit" className="btn btn-primary rounded-pill px-4 py-2 fw-semibold">Register Visitor</button>
          </form>
        </div>
      </div>
    </div>
  );
}

function AdminQRGenerator() {
  const [url, setUrl] = useState("");
  const qrRef = React.useRef();

  const downloadQR = () => {
    const svg = qrRef.current.querySelector("svg");
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = "qr-code.png";
      downloadLink.href = `${pngFile}`;
      downloadLink.click();
    };
    img.src = `data:image/svg+xml;base64,${btoa(svgData)}`;
  };

  return (
    <div className="fade-in max-w-lg">
      <div className="mb-5">
        <h2 className="fw-bold text-dark mb-0">QR Code Generator</h2>
        <p className="text-secondary">Generate and download QR codes for any URL</p>
      </div>

      <div className="card shadow-sm border-0 rounded-4 bg-white" style={{ maxWidth: "500px" }}>
        <div className="card-body p-5">
          <div className="mb-4">
            <label className="form-label text-muted small fw-bold">Enter Link / URL</label>
            <input
              type="text"
              className="form-control bg-light border-0 px-3 py-3 rounded-3"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>

          {url && (
            <div className="text-center mt-4 p-4 bg-light rounded-4 border">
              <div ref={qrRef} className="d-inline-block p-3 bg-white rounded-3 shadow-sm border mb-3">
                <QRCodeSVG value={url} size={200} level={"H"} includeMargin={true} />
              </div>
              <p className="small text-secondary mb-3 word-break">{url}</p>
              <button onClick={downloadQR} className="btn btn-primary rounded-pill px-4 py-2 fw-semibold">
                <i className="bi bi-download me-2"></i> Download PNG
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// ============= MAIN APP COMP ==============
// ==========================================
function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [visitors, setVisitors] = useState([]);

  const fetchVisitors = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${API}/visitors`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setVisitors(res.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        handleLogout();
      }
    }
  };

  useEffect(() => {
    fetchVisitors();
    const interval = setInterval(() => {
      if (token) fetchVisitors();
    }, 5000);
    return () => clearInterval(interval);
  }, [token]);

  const handleLogin = (newToken) => {
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/checkin" element={<SelfCheckin />} />

        <Route path="/admin/login" element={token ? <Navigate to="/admin" replace /> : <AdminLogin onLogin={handleLogin} />} />

        <Route path="/admin" element={token ? <AdminLayout onLogout={handleLogout}><AdminDashboard visitors={visitors} /></AdminLayout> : <Navigate to="/admin/login" replace />} />
        <Route path="/admin/visitors" element={token ? <AdminLayout onLogout={handleLogout}><AdminVisitors visitors={visitors} fetchVisitors={fetchVisitors} /></AdminLayout> : <Navigate to="/admin/login" replace />} />
        <Route path="/admin/add" element={token ? <AdminLayout onLogout={handleLogout}><AdminAddManual fetchVisitors={fetchVisitors} /></AdminLayout> : <Navigate to="/admin/login" replace />} />
        <Route path="/admin/qr-generator" element={token ? <AdminLayout onLogout={handleLogout}><AdminQRGenerator /></AdminLayout> : <Navigate to="/admin/login" replace />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
