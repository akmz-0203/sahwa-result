import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./ResultPage.css";

function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result;

  // ===== STUDENT LOGIN CHECK =====
  useEffect(() => {
    const loggedIn = localStorage.getItem("studentLoggedIn");
    if (loggedIn !== "true") {
      navigate("/"); // StudentLogin page
    }
  }, [navigate]);
  // ================================

  if (!result) {
    return (
      <div className="page-center">
        <div className="sheet empty-card">
          <p>No result data. Please search again.</p>
          <button className="btn-back" onClick={() => navigate("/search")}>
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  // photo file name -> /photos/<name> ; empty na default image
  const photoSrc = result.photo_url
    ? `/photos/${result.photo_url}` // e.g. /photos/com1221.jpg
    : "/student-placeholder.png"; // keep this file in public/

  const statusClass =
    result.result_status?.toLowerCase() === "pass"
      ? "status-pass"
      : "status-fail";

  return (
    <div className="result-page">
      <div className="sheet-actions">
        <button className="btn-print" onClick={handlePrint}>
          Print
        </button>
        <button className="btn-back" onClick={() => navigate("/search")}>
          Back
        </button>
      </div>

      <div className="page-center">
        <div className="sheet">
          <header className="sheet-header">
            <div className="sheet-logo-circle">
              <img src="/logo.png" alt="Sahwa Arabic College logo" />
            </div>
            <div className="sheet-title">
              <h1>Sahwa Arabic College</h1>
              <p className="sub">Official Examination Result</p>
              <p className="exam-line">
                {result.exam} Examination – {result.year}
              </p>
            </div>
          </header>

          <hr className="sheet-divider" />

          <section className="sheet-details">
            <div className="details-left">
              <p>
                <span>Student Name</span>
                {result.student_name}
              </p>
              <p>
                <span>Index Number</span>
                {result.index_no}
              </p>
              <p>
                <span>Result Status</span>
                {result.result_status}
              </p>
            </div>

            <div className="details-right">
              <div className="photo-frame">
                <img src={photoSrc} alt="Student" />
              </div>

              <div className="total-box">
                <span>Total Marks</span>
                <strong>{result.total}</strong>
                <span className={`status-pill ${statusClass}`}>
                  {result.result_status}
                </span>
              </div>
            </div>
          </section>

          <section className="sheet-table">
            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Mark</th>
                </tr>
              </thead>
              <tbody>
                {result.subject1 && (
                  <tr>
                    <td>{result.subject1}</td>
                    <td>{result.subject1_mark}</td>
                  </tr>
                )}
                {result.subject2 && (
                  <tr>
                    <td>{result.subject2}</td>
                    <td>{result.subject2_mark}</td>
                  </tr>
                )}
                {result.subject3 && (
                  <tr>
                    <td>{result.subject3}</td>
                    <td>{result.subject3_mark}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>

          <section className="sheet-footer">
            <div className="signatures">
              <div className="sign-line">
                <span>__________________________</span>
                <p>Controller of Examinations</p>
              </div>
              <div className="sign-line">
                <span>__________________________</span>
                <p>Principal</p>
              </div>
            </div>
            <p className="note">
              This is a system generated document and does not require a
              physical signature.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export default ResultPage;