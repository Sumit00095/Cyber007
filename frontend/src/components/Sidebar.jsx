import {
  Shield,
  LayoutDashboard,
  ShieldAlert,
  Brain,
  FileSearch,
  Activity,
  Bell,
  FileText,
  LogOut,
} from "lucide-react";

const menuItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "threats",
    label: "Threat Monitoring",
    icon: ShieldAlert,
  },
  {
    id: "ai-phishing",
    label: "AI Phishing Detection",
    icon: Brain,
  },
  {
    id: "logs",
    label: "Log Analyzer",
    icon: FileSearch,
  },
  {
    id: "alerts",
    label: "Security Alerts",
    icon: Bell,
  },
  {
    id: "reports",
    label: "Security Reports",
    icon: FileText,
  },
];

export default function Sidebar({ activePage, setActivePage }) {
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Shield size={25} />
        </div>

        <div className="logo-text">
          <h2>CyberShield</h2>
          <span>Security Management</span>
        </div>
      </div>

      {/* Navigation */}
      <div className="sidebar-navigation">
        <p className="sidebar-section-title">MAIN MENU</p>

        <nav className="sidebar-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-menu-item ${
                  activePage === item.id ? "active" : ""
                }`}
                onClick={() => setActivePage(item.id)}
              >
                <Icon size={20} />

                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* System Status */}
      <div className="sidebar-system-status">
        <div className="sidebar-status-indicator"></div>

        <div>
          <strong>System Status</strong>
          <span>Security system active</span>
        </div>
      </div>

      {/* Logout */}
      <div className="sidebar-bottom">
        <button
          type="button"
          className="sidebar-logout-button"
          onClick={handleLogout}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}