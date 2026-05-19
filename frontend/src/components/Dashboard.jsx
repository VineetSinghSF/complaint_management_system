import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;
const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

export default function Dashboard() {
  const [complaints, setComplaints] = useState([]);
  const name = localStorage.getItem("name");

  useEffect(() => {
    axios.get(`${API}/complaints`, authHeader()).then((res) => setComplaints(res.data));
  }, []);

  const counts = {
    total: complaints.length,
    pending: complaints.filter((c) => c.status === "Pending").length,
    inProgress: complaints.filter((c) => c.status === "In Progress").length,
    resolved: complaints.filter((c) => c.status === "Resolved").length,
  };

  const categories = [...new Set(complaints.map((c) => c.category))];

  return (
    <div className="page">
      <div className="hero-dash">
        <h1>Welcome back, <span className="gradient-text">{name}</span> 👋</h1>
        <p>Manage and track complaints using AI-powered analysis</p>
      </div>

      {/* Stats */}
      <div className="stats-row">
        {[
          { label: "Total Complaints", value: counts.total, icon: "📋", color: "#6c63ff" },
          { label: "Pending", value: counts.pending, icon: "⏳", color: "#f97316" },
          { label: "In Progress", value: counts.inProgress, icon: "🔄", color: "#06b6d4" },
          { label: "Resolved", value: counts.resolved, icon: "✅", color: "#22c55e" },
        ].map((s) => (
          <div className="stat-card" key={s.label} style={{ borderTopColor: s.color }}>
            <span className="stat-icon">{s.icon}</span>
            <span className="stat-num" style={{ color: s.color }}>{s.value}</span>
            <span className="stat-label">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <h2 className="section-title">⚡ Quick Actions</h2>
      <div className="quick-actions">
        {[
          { to: "/add", icon: "📝", title: "File Complaint", desc: "Submit a new complaint" },
          { to: "/complaints", icon: "📋", title: "View All", desc: "Browse all complaints" },
          { to: "/status", icon: "🔄", title: "Update Status", desc: "Change complaint status" },
          { to: "/ai", icon: "🤖", title: "AI Analysis", desc: "Analyze with AI" },
        ].map((a) => (
          <Link to={a.to} className="action-card" key={a.to}>
            <span className="action-icon">{a.icon}</span>
            <h3>{a.title}</h3>
            <p>{a.desc}</p>
          </Link>
        ))}
      </div>

      {/* Recent Complaints */}
      {complaints.length > 0 && (
        <>
          <h2 className="section-title">🕐 Recent Complaints</h2>
          <div className="recent-list">
            {complaints.slice(0, 5).map((c) => (
              <div className="recent-card" key={c._id}>
                <div className="recent-left">
                  <span className="cat-dot" />
                  <div>
                    <h4>{c.title}</h4>
                    <p>📍 {c.location} &nbsp;|&nbsp; 🗂️ {c.category}</p>
                  </div>
                </div>
                <span className={`status-pill ${c.status.toLowerCase().replace(" ", "-")}`}>
                  {c.status}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}