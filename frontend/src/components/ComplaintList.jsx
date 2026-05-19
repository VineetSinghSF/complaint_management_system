import { useState, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL;
const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

const CATEGORIES = ["All", "Water Supply", "Electricity", "Roads", "Sanitation", "Healthcare", "Education", "Other"];
const STATUSES = ["All", "Pending", "In Progress", "Resolved", "Rejected"];

export default function ComplaintList() {
  const [complaints, setComplaints] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });

  const showMsg = (text, type) => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "" }), 3000);
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/complaints`, authHeader());
      setComplaints(res.data);
      setFiltered(res.data);
    } catch {
      showMsg("Failed to fetch complaints", "error");
    }
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    let data = [...complaints];
    if (category !== "All") data = data.filter((c) => c.category === category);
    if (status !== "All") data = data.filter((c) => c.status === status);
    if (location.trim()) data = data.filter((c) => c.location.toLowerCase().includes(location.toLowerCase()));
    setFiltered(data);
  }, [category, status, location, complaints]);

  const handleSearchLocation = async () => {
    if (!location.trim()) return fetchAll();
    try {
      const res = await axios.get(`${API}/complaints/search?location=${location}`, authHeader());
      setFiltered(res.data);
    } catch {
      showMsg("Search failed", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this complaint?")) return;
    try {
      await axios.delete(`${API}/complaints/${id}`, authHeader());
      showMsg("Deleted successfully", "success");
      fetchAll();
    } catch {
      showMsg("Delete failed", "error");
    }
  };

  const priorityColor = { High: "#ef4444", Medium: "#f97316", Low: "#22c55e" };

  return (
    <div className="page">
      <div className="page-header">
        <h1>📋 All Complaints</h1>
        <p>{filtered.length} complaint{filtered.length !== 1 ? "s" : ""} found</p>
      </div>

      {msg.text && (
        <div className={`alert ${msg.type === "error" ? "alert-error" : "alert-success"}`}>
          {msg.text}
        </div>
      )}

      {/* Filters */}
      <div className="filter-bar">
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <input
          type="text"
          placeholder="🔍 Search by location..."
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearchLocation()}
        />
        <button className="btn-search" onClick={handleSearchLocation}>Search</button>
        <button className="btn-reset" onClick={() => { setCategory("All"); setStatus("All"); setLocation(""); fetchAll(); }}>
          Reset
        </button>
      </div>

      {loading ? (
        <div className="loader">Loading complaints...</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state"><span>📭</span><p>No complaints found</p></div>
      ) : (
        <div className="complaint-list">
          {filtered.map((c) => (
            <div className="complaint-card" key={c._id}>
              <div className="complaint-top">
                <div>
                  <h3>{c.title}</h3>
                  <p className="complaint-meta">
                    👤 {c.name} &nbsp;|&nbsp; ✉️ {c.email} &nbsp;|&nbsp; 📍 {c.location}
                  </p>
                </div>
                <div className="complaint-badges">
                  <span className={`status-pill ${c.status.toLowerCase().replace(" ", "-")}`}>
                    {c.status}
                  </span>
                  {c.aiAnalysis?.priority && (
                    <span className="priority-badge" style={{ color: priorityColor[c.aiAnalysis.priority], borderColor: priorityColor[c.aiAnalysis.priority] }}>
                      🔥 {c.aiAnalysis.priority}
                    </span>
                  )}
                </div>
              </div>

              <p className="complaint-desc">{c.description}</p>

              <div className="complaint-tags">
                <span className="cat-tag">🗂️ {c.category}</span>
                {c.aiAnalysis?.department && (
                  <span className="dept-tag">🏢 {c.aiAnalysis.department}</span>
                )}
              </div>

              {c.aiAnalysis?.summary && (
                <div className="ai-mini">
                  <span>🤖 AI Summary:</span> {c.aiAnalysis.summary}
                </div>
              )}

              <div className="card-footer">
                <span className="date-added">
                  📅 {new Date(c.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric", month: "short", year: "numeric",
                  })}
                </span>
                <button className="btn-delete" onClick={() => handleDelete(c._id)}>
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}