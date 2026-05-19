import { useState, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL;
const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

export default function AIAnalysis() {
  const [complaints, setComplaints] = useState([]);
  const [selected, setSelected] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });

  const showMsg = (text, type) => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "" }), 3000);
  };

  useEffect(() => {
    axios.get(`${API}/complaints`, authHeader()).then((res) => setComplaints(res.data));
  }, []);

  const handleAnalyze = async () => {
    if (!selected) return showMsg("Select a complaint first", "error");
    setLoading(true);
    setAiResult(null);
    try {
      const res = await axios.post(
        `${API}/ai/analyze`,
        {
          title: selected.title,
          description: selected.description,
          category: selected.category,
          complaintId: selected._id,
        },
        authHeader()
      );
      setAiResult(res.data.aiAnalysis);
      showMsg("AI Analysis complete! ✅", "success");
    } catch (err) {
      showMsg(err.response?.data?.message || "AI analysis failed", "error");
    }
    setLoading(false);
  };

  const priorityColor = { High: "#ef4444", Medium: "#f97316", Low: "#22c55e" };
  const priorityBg = {
    High: "rgba(239,68,68,0.1)", Medium: "rgba(249,115,22,0.1)", Low: "rgba(34,197,94,0.1)",
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>🤖 AI Complaint Analyzer</h1>
        <p>Use AI to detect priority, suggest department and generate auto-response</p>
      </div>

      {msg.text && (
        <div className={`alert ${msg.type === "error" ? "alert-error" : "alert-success"}`}>
          {msg.text}
        </div>
      )}

      <div className="ai-layout">
        {/* Left — Select Complaint */}
        <div className="ai-left">
          <div className="card">
            <h2>📋 Select a Complaint</h2>
            <div className="complaint-select-list">
              {complaints.map((c) => (
                <div
                  key={c._id}
                  className={`select-item ${selected?._id === c._id ? "selected-item" : ""}`}
                  onClick={() => { setSelected(c); setAiResult(null); }}
                >
                  <h4>{c.title}</h4>
                  <p>🗂️ {c.category} &nbsp;|&nbsp; 📍 {c.location}</p>
                </div>
              ))}
            </div>

            {selected && (
              <div className="selected-preview">
                <h4>Selected: {selected.title}</h4>
                <p className="muted-text">{selected.description.slice(0, 120)}...</p>
                <button
                  className="btn-ai"
                  onClick={handleAnalyze}
                  disabled={loading}
                >
                  {loading ? "⏳ Analyzing..." : "🤖 Run AI Analysis"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right — AI Result */}
        <div className="ai-right">
          {loading && (
            <div className="ai-loading">
              <div className="ai-spinner" />
              <p>🤖 AI is analyzing the complaint...</p>
            </div>
          )}

          {aiResult && (
            <div className="ai-result">
              <h2>🧠 AI Analysis Result</h2>

              {/* Priority */}
              <div className="ai-block" style={{ background: priorityBg[aiResult.priority], borderColor: priorityColor[aiResult.priority] }}>
                <span className="ai-block-icon">🔥</span>
                <div>
                  <p className="ai-block-label">Priority Level</p>
                  <p className="ai-block-value" style={{ color: priorityColor[aiResult.priority] }}>
                    {aiResult.priority}
                  </p>
                </div>
              </div>

              {/* Department */}
              <div className="ai-block dept-block">
                <span className="ai-block-icon">🏢</span>
                <div>
                  <p className="ai-block-label">Responsible Department</p>
                  <p className="ai-block-value">{aiResult.department}</p>
                </div>
              </div>

              {/* Summary */}
              <div className="ai-text-block">
                <p className="ai-block-label">📄 AI Summary</p>
                <p>{aiResult.summary}</p>
              </div>

              {/* Auto Response */}
              <div className="ai-text-block response-block">
                <p className="ai-block-label">💬 Auto-Generated Response</p>
                <p>{aiResult.autoResponse}</p>
              </div>
            </div>
          )}

          {!aiResult && !loading && (
            <div className="empty-state">
              <span>🤖</span>
              <p>Select a complaint and click Run AI Analysis</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}