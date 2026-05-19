import { useState } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL;
const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

const CATEGORIES = [
  "Water Supply", "Electricity", "Roads",
  "Sanitation", "Healthcare", "Education", "Other",
];

export default function ComplaintForm() {
  const [form, setForm] = useState({
    name: localStorage.getItem("name") || "",
    email: localStorage.getItem("email") || "",
    title: "", description: "", category: "Water Supply", location: "",
  });
  const [msg, setMsg] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const showMsg = (text, type) => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "" }), 3500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API}/complaints`, form, authHeader());
      setSubmitted(res.data.complaint);
      showMsg("Complaint submitted successfully! ✅", "success");
      setForm((f) => ({ ...f, title: "", description: "", location: "" }));
    } catch (err) {
      showMsg(err.response?.data?.message || "Submission failed", "error");
    }
    setLoading(false);
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>📝 File a Complaint</h1>
        <p>Submit your complaint and we'll look into it promptly</p>
      </div>

      <div className="form-container">
        <form onSubmit={handleSubmit} className="main-form">
          <div className="form-row">
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Your name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Your email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Complaint Title</label>
              <input
                type="text"
                placeholder="Brief title of your complaint"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              placeholder="e.g. Ghaziabad, Sector 4"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              rows={5}
              placeholder="Describe your complaint in detail..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          {msg.text && (
            <div className={`alert ${msg.type === "error" ? "alert-error" : "alert-success"}`}>
              {msg.text}
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Submitting..." : "📤 Submit Complaint"}
          </button>
        </form>

        {/* Success Card */}
        {submitted && (
          <div className="success-card">
            <h3>✅ Complaint Registered!</h3>
            <p><b>ID:</b> {submitted._id}</p>
            <p><b>Title:</b> {submitted.title}</p>
            <p><b>Status:</b> <span className="status-pill pending">{submitted.status}</span></p>
            <p className="muted-text">Use AI Analysis to get priority and department suggestion.</p>
          </div>
        )}
      </div>
    </div>
  );
}