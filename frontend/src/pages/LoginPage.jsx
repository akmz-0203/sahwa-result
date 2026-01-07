import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./LoginPage.css";

function LoginPage() {
  const [username, setUsername] = useState("");   // empty start
  const [password, setPassword] = useState("");   // empty start
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // already admin login pannirundhaa direct /add ku
  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (token) {
      navigate("/add");
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // backend admin login API
      const res = await axios.post("http://localhost:5000/api/login", {
        username,
        password,
      });

      // token save pannrom
      localStorage.setItem("adminToken", res.data.token);

      // optional: fields clear pannalaam
      setUsername("");
      setPassword("");

      // success -> Add Recorder page
      navigate("/add");
    } catch (err) {
      if (err.response?.status === 401) {
        setError("Invalid username or password");
      } else {
        setError("Login failed. Please try again.");
      }
    }
  };

  return (
    <div className="page-center">
      <div className="card login-card">
        <h2>Admin Login</h2>
        <p className="login-sub">
          Only authorised staff can add or modify results.
        </p>

        <form className="login-form" onSubmit={handleSubmit} autoComplete="off">
          <div className="field">
            <label>Username</label>
            <input
              type="text"
              name="admin-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="off"
              placeholder="Enter admin username"
            />
          </div>

          <div className="field">
            <label>Password</label>
            <input
              type="password"
              name="admin-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="Enter password"
            />
          </div>

          {error && <div className="alert error">{error}</div>}

          <button type="submit" className="btn btn-primary login-btn">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;