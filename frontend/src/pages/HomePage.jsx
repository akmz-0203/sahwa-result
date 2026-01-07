import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./HomePage.css";

function HomePage() {
  const [exam, setExam] = useState("");
  const [year, setYear] = useState("");
  const [index, setIndex] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // ===== STUDENT LOGIN CHECK =====
  useEffect(() => {
    const loggedIn = localStorage.getItem("studentLoggedIn");
    if (loggedIn !== "true") {
      // student login pannala -> login page ku anupu
      navigate("/");
    }
  }, [navigate]);
  // ================================

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!exam || !year || !index) {
      setError("Please fill all the fields.");
      return;
    }

    try {
      const res = await axios.get("http://localhost:5000/api/results/search", {
        params: { exam, year, index },
      });

      navigate("/result", { state: { result: res.data } });
    } catch (err) {
      if (err.response && err.response.status === 404) {
        setError("No result found for the given details.");
      } else {
        setError("Server error. Please try again later.");
      }
    }
  };

  const handleReset = () => {
    setExam("");
    setYear("");
    setIndex("");
    setError("");
  };

  return (
    <div className="page-center">
      <div className="card search-card">
        <div className="card-header">
          <h2>Search Your Result</h2>
          <p>Enter your exam details to view your marks.</p>
        </div>

        <form className="search-form" onSubmit={handleSubmit}>
          <div className="field-row">
            <div className="field">
              <label>Exam</label>
              <select value={exam} onChange={(e) => setExam(e.target.value)}>
                <option value="">Select exam</option>
                <option value="Final">Final</option>
                <option value="First Year">First Year</option>
                <option value="Second Year">Second Year</option>
              </select>
            </div>

            <div className="field">
              <label>Year</label>
              <select value={year} onChange={(e) => setYear(e.target.value)}>
                <option value="">Select year</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
                <option value="2023">2023</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label>Index Number</label>
            <input
              type="text"
              placeholder="Ex. AC1234"
              value={index}
              onChange={(e) => setIndex(e.target.value)}
            />
          </div>

          {error && <div className="alert error">{error}</div>}

          <div className="button-row">
            <button type="submit" className="btn btn-primary wide">
              Search Result
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleReset}
            >
              Reset
            </button>
          </div>
        </form>

        <div className="info-strip"></div>
      </div>
    </div>
  );
}

export default HomePage;