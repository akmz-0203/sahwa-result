import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./AddResultPage.css";

function AddResultPage() {
  const navigate = useNavigate();

  const emptyForm = {
    exam: "",
    year: "",
    index_no: "",
    student_name: "",
    photo_url: "",
    subject1: "",
    subject1_mark: "",
    subject2: "",
    subject2_mark: "",
    subject3: "",
    subject3_mark: "",
    total: "",
    result_status: "",
  };

  // form + mode
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info"); // "info" | "error"

  // list state
  const [results, setResults] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState("");

  // check admin login + load list
  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      // admin login illa -> main login page (StudentLogin) ku anuppu
      navigate("/");
      return;
    }
    fetchResults(token);
  }, [navigate]);

  const fetchResults = async (token) => {
    try {
      setLoadingList(true);
      setListError("");
      const res = await axios.get("http://localhost:5000/api/results", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setResults(res.data);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        setListError("Session expired. Please login again.");
        localStorage.removeItem("adminToken");
        navigate("/"); // back to common login
      } else {
        setListError("Failed to load results list.");
      }
    } finally {
      setLoadingList(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setMessageType("info");

    // ---------- VALIDATION ----------
    const trimmed = (v) => (v ?? "").toString().trim();

    if (
      !trimmed(form.exam) ||
      !trimmed(form.year) ||
      !trimmed(form.index_no) ||
      !trimmed(form.student_name) ||
      !trimmed(form.total) ||
      !trimmed(form.result_status)
    ) {
      setMessage(
        "Please fill Exam, Year, Index No, Student Name, Total and Result Status."
      );
      setMessageType("error");
      return;
    }

    if (isNaN(Number(form.year)) || Number(form.year) < 2000) {
      setMessage("Please enter a valid Year.");
      setMessageType("error");
      return;
    }

    if (isNaN(Number(form.total)) || Number(form.total) <= 0) {
      setMessage("Please enter a valid Total mark.");
      setMessageType("error");
      return;
    }

    const marks = [
      form.subject1_mark,
      form.subject2_mark,
      form.subject3_mark,
    ].filter((m) => trimmed(m) !== "");
    for (const m of marks) {
      if (isNaN(Number(m)) || Number(m) < 0) {
        setMessage("Subject marks must be valid numbers.");
        setMessageType("error");
        return;
      }
    }
    // ---------- END VALIDATION ----------

    try {
      const token = localStorage.getItem("adminToken");
      const payload = {
        ...form,
        year: Number(form.year),
        subject1_mark: Number(form.subject1_mark) || 0,
        subject2_mark: Number(form.subject2_mark) || 0,
        subject3_mark: Number(form.subject3_mark) || 0,
        total: Number(form.total),
      };

      if (editingId) {
        // update
        await axios.put(
          `http://localhost:5000/api/results/${editingId}`,
          payload,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setMessage("Result updated successfully.");
        setMessageType("info");
      } else {
        // create
        await axios.post("http://localhost:5000/api/results", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMessage("Result added successfully.");
        setMessageType("info");
      }

      resetForm();
      fetchResults(token);
    } catch (err) {
      console.error(err);

      if (err.response?.status === 401) {
        setMessage("Session expired. Please login again.");
        setMessageType("error");
        localStorage.removeItem("adminToken");
        navigate("/");
      } else if (
        err.response?.status === 400 &&
        err.response.data?.message === "Index number already exists"
      ) {
        // DUPLICATE INDEX MESSAGE
        if (editingId) {
          setMessage(
            "This index number is already used by another record. Each student must have a unique index number."
          );
        } else {
          setMessage(
            "Index number already exists. Please use a different index number for this new student."
          );
        }
        setMessageType("error");
      } else {
        setMessage("Error saving result. Please check the data.");
        setMessageType("error");
      }
    }
  };

  const handleRowClick = (row) => {
    // record data form‑la load
    setEditingId(row.id);
    setForm({
      exam: row.exam || "",
      year: row.year?.toString() || "",
      index_no: row.index_no || "",
      student_name: row.student_name || "",
      photo_url: row.photo_url || "",
      subject1: row.subject1 || "",
      subject1_mark: row.subject1_mark?.toString() || "",
      subject2: row.subject2 || "",
      subject2_mark: row.subject2_mark?.toString() || "",
      subject3: row.subject3 || "",
      subject3_mark: row.subject3_mark?.toString() || "",
      total: row.total?.toString() || "",
      result_status: row.result_status || "",
    });

    setMessage(`Editing record: ${row.index_no}`);
    setMessageType("info");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    resetForm();
    setMessage("");
    setMessageType("info");
  };

  const handleDelete = async () => {
    if (!editingId) return;

    const confirm = window.confirm(
      "Are you sure you want to delete this record?"
    );
    if (!confirm) return;

    try {
      const token = localStorage.getItem("adminToken");
      await axios.delete(`http://localhost:5000/api/results/${editingId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setMessage("Record deleted.");
      setMessageType("info");
      resetForm();
      fetchResults(token);
    } catch (err) {
      console.error(err);
      setMessage("Failed to delete record.");
      setMessageType("error");
    }
  };

  return (
    <div className="page-center admin-page">
      <div className="card admin-card">
        <div className="admin-header">
          <div>
            <h2>{editingId ? "Edit Result" : "Add Result Record"}</h2>
            <p className="sub">
              Admin panel – create, update or remove student result entries.
            </p>
          </div>
          {/* Logout button removed – nav bar la irukkum */}
        </div>

        {/* --- ADD / EDIT FORM --- */}
        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="field-row">
            <div className="field">
              <label>Exam</label>
              <input
                name="exam"
                value={form.exam}
                onChange={handleChange}
                placeholder="Final / First Year..."
              />
            </div>
            <div className="field">
              <label>Year</label>
              <input
                type="number"
                name="year"
                value={form.year}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label>Index No</label>
              <input
                name="index_no"
                value={form.index_no}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label>Student Name</label>
              <input
                name="student_name"
                value={form.student_name}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="field">
            <label>Photo Name (optional)</label>
            <input
              name="photo_url"
              value={form.photo_url}
              onChange={handleChange}
              placeholder="e.g. com1221.jpg (file in /photos folder)"
            />
          </div>

          <h3 className="section-title">Subjects</h3>

          <div className="field-row">
            <div className="field">
              <label>Subject 1</label>
              <input
                name="subject1"
                value={form.subject1}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label>Mark</label>
              <input
                type="number"
                name="subject1_mark"
                value={form.subject1_mark}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label>Subject 2</label>
              <input
                name="subject2"
                value={form.subject2}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label>Mark</label>
              <input
                type="number"
                name="subject2_mark"
                value={form.subject2_mark}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label>Subject 3</label>
              <input
                name="subject3"
                value={form.subject3}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label>Mark</label>
              <input
                type="number"
                name="subject3_mark"
                value={form.subject3_mark}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label>Total</label>
              <input
                type="number"
                name="total"
                value={form.total}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label>Result Status</label>
              <input
                name="result_status"
                value={form.result_status}
                onChange={handleChange}
                placeholder="PASS / FAIL"
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary wide">
              {editingId ? "Update Result" : "Save Result"}
            </button>

            {editingId && (
              <>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleCancelEdit}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleDelete}
                >
                  Delete
                </button>
              </>
            )}
          </div>

          {message && (
            <div
              className={`alert ${
                messageType === "error" ? "error" : "info"
              }`}
            >
              {message}
            </div>
          )}
        </form>

        {/* --- LIST OF RESULTS --- */}
        <div className="results-list-section">
          <h3>All Student Records</h3>
          {loadingList ? (
            <p className="muted">Loading records...</p>
          ) : listError ? (
            <p className="error-text">{listError}</p>
          ) : results.length === 0 ? (
            <p className="muted">No records found.</p>
          ) : (
            <div className="results-table-wrapper">
              <table className="results-table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Year</th>
                    <th>Exam</th>
                    <th>Index No</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr
                      key={r.id}
                      onClick={() => handleRowClick(r)}
                      className={editingId === r.id ? "selected" : ""}
                    >
                      <td>{r.student_name}</td>
                      <td>{r.year}</td>
                      <td>{r.exam}</td>
                      <td>{r.index_no}</td>
                      <td>{r.total}</td>
                      <td>{r.result_status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AddResultPage;