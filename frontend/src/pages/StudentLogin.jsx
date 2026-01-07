import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./StudentLogin.css";

function StudentLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // already login pannirundhaa direct-a correct page ku poganum
  useEffect(() => {
    const isStudent = localStorage.getItem("studentLoggedIn") === "true";
    const adminToken = localStorage.getItem("adminToken");

    if (isStudent) {
      navigate("/search"); // student -> search page
    } else if (adminToken) {
      navigate("/add"); // admin -> add page
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // 1) Student login branch
    if (username === "student" && password === "student123") {
      localStorage.setItem("studentLoggedIn", "true");
      navigate("/search");
      return;
    }

    // 2) Admin login branch (use backend /api/login)
    try {
      const res = await axios.post("http://localhost:5000/api/login", {
        username,
        password,
      });

      localStorage.setItem("adminToken", res.data.token);
      navigate("/add");
    } catch (err) {
      if (err.response?.status === 401) {
        setError("Invalid username or password");
      } else {
        setError("Login failed. Please try again.");
      }
    }
  };

  const handleReset = () => {
    setUsername("");
    setPassword("");
    setError("");
  };

  return (
    <div className="page-center">
      <div className="card login-card">
        <h2>Student Login</h2>
        <p className="login-sub">Login to view your examination results.</p>

        <form
          className="login-form"
          onSubmit={handleSubmit}
          autoComplete="off"
        >
          <div className="field">
            <label>Username</label>
            <input
              type="text"
              name="student-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="off"
              placeholder="Enter username"
            />
          </div>

          <div className="field">
            <label>Password</label>
            <input
              type="password"
              name="student-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="Enter password"
            />
          </div>

          {error && <div className="alert error">{error}</div>}

          <div className="button-row">
            <button type="submit" className="btn btn-primary login-btn">
              Login
            </button>
            <button
              type="button"
              className="btn btn-ghost login-reset-btn"
              onClick={handleReset}
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default StudentLogin;