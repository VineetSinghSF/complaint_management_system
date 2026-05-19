import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const name = localStorage.getItem("name");

  const links = [
    { to: "/", label: "🏠 Dashboard" },
    { to: "/add", label: "📝 New Complaint" },
    { to: "/complaints", label: "📋 All Complaints" },
    { to: "/status", label: "🔄 Update Status" },
    { to: "/ai", label: "🤖 AI Analysis" },
  ];

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span className="brand-icon">🛡️</span>
        <span>Smart Complaint System</span>
      </div>
      <div className="nav-links">
        {links.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className={`nav-link ${pathname === l.to ? "active" : ""}`}
          >
            {l.label}
          </Link>
        ))}
      </div>
      <div className="nav-right">
        <span className="nav-user">👤 {name}</span>
        <button className="btn-logout" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}