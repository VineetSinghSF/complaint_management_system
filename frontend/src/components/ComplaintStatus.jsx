import { useState, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL;
const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

const STATUSES = ["Pending", "In Progress", "Resolved", "Rejected"];

export default function ComplaintStatus() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });
  const [updating, setUpdating] = useState(null);

  const showMsg = (text, type) => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "" }), 3000);
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/complaints`, authHeader());
      setComplaints(res.data);
    } catch {
      showMsg("Failed to fetch", "error");
    }
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const handleStatusChange = async (id, newStatus) => {
    setUpdating(id);
    try {
      await axios.put(`${API}/complaints/${id}`, { status: newStatus }, authHeader());
      showMsg("Status updated successfully ✅", "success");
      fetchAll();
    } catch {
      showMsg("Update failed", "error");
    }
    setUpdating(null);
  };

  const statusIcon = {
    Pending: "⏳", "In Progress": "🔄", Resolved: "✅", Rejected: "❌",
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>🔄 Update Complaint Status</h1>
        <p>Change status of complaints as they progress</p>
      </div>

      {msg.text && (
        <div className={`alert ${msg.type === "error" ? "alert-error" : "alert-success"}`}>
          {msg.text}
        </div>
      )}

      {loading ? (
        <div className="loader">Loading...</div>
      ) : (
        <div className="status-list">
          {complaints.map((c) => (
            <div className="status-card" key={c._id}>
              <div className="status-top">
                <div>
                  <h3>{c.title}</h3>
                  <p>📍 {c.location} &nbsp;|&nbsp; 🗂️ {c.category} &nbsp;|&nbsp; 👤 {c.name}</p>
                </div>
                <span className={`status-pill ${c.status.toLowerCase().replace(" ", "-")}`}>
                  {statusIcon[c.status]} {c.status}
                </span>
              </div>
              <p className="complaint-desc">{c.description}</p>
              <div className="status-actions">
                <span className="update-label">Change Status:</span>
                <div className="status-btns">
                  {STATUSES.map((s) => (
                    <button
                      key={s}
                      className={`status-btn ${c.status === s ? "active-status" : ""}`}
                      onClick={() => handleStatusChange(c._id, s)}
                      disabled={updating === c._id || c.status === s}
                    >
                      {statusIcon[s]} {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}