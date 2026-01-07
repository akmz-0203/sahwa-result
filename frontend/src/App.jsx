import { Outlet, useNavigate } from "react-router-dom";
import "./App.css";

function App() {
  const year = new Date().getFullYear();
  const navigate = useNavigate();

  const isAdminLoggedIn = !!localStorage.getItem("adminToken");
  const isStudentLoggedIn =
    localStorage.getItem("studentLoggedIn") === "true";

  const handleStudentLogout = () => {
    localStorage.removeItem("studentLoggedIn");
    navigate("/"); // Student login page ku thirumba
  };

  const handleAdminLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/"); // Common login page ku
  };

  return (
    <div className="layout">
      <header className="topbar">
        <div className="brand">
          <div className="logo-circle">
            <img src="/logo.png" alt="Sahwa Arabic College logo" />
          </div>

          <div className="brand-text">
            <h1>Sahwa Arabic College</h1>
            <p>Online Result Portal</p>
          </div>
        </div>

        <nav className="nav-links">
          {/* STUDENT SIDE – only when admin login illa */}
          {!isAdminLoggedIn && (
            <>
              {/* Login pannalai na – just label “Results” (click illa) */}
              {!isStudentLoggedIn && (
                <span className="nav-label">Results</span>
              )}

              {/* Login aana piragu – Logout button mattum */}
              {isStudentLoggedIn && (
                <button
                  type="button"
                  className="nav-link add-nav-btn"
                  onClick={handleStudentLogout}
                >
                  Logout
                </button>
              )}
            </>
          )}

          {/* ADMIN SIDE – admin login aana piragu Logout button */}
          {isAdminLoggedIn && (
            <button
              type="button"
              className="nav-link add-nav-btn"
              onClick={handleAdminLogout}
            >
              Logout
            </button>
          )}
        </nav>
      </header>

      <main className="content">
        <Outlet />
      </main>

      <footer className="footer">
        © {year} Arabic College. All rights reserved.
      </footer>
    </div>
  );
}

export default App;