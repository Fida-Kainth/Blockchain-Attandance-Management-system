import React, { useEffect, useState } from "react";
import api from "../services/api.js";

const AttendancePage = () => {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState("");
  const [status, setStatus] = useState("present");
  const [ledger, setLedger] = useState([]);

  const loadStudents = async () => {
    const res = await api.get("/students");
    setStudents(res.data.data || []);
  };

  const loadLedger = async (studentId) => {
    if (!studentId) {
      setLedger([]);
      return;
    }
    const res = await api.get(`/students/${studentId}/attendance`);
    setLedger(res.data.data || []);
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleMark = async (e) => {
    e.preventDefault();
    if (!selectedStudent) return;
    await api.post("/attendance", {
      studentId: selectedStudent,
      status,
    });
    await loadLedger(selectedStudent);
  };

  const currentBlocks = ledger;

  return (
    <div className="panel">
      <h2>Attendance</h2>

      <form className="form-inline" onSubmit={handleMark}>
        <select
          value={selectedStudent}
          onChange={(e) => {
            setSelectedStudent(e.target.value);
            loadLedger(e.target.value);
          }}
        >
          <option value="">Select Student</option>
          {students.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name} ({s.regNo})
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="present">Present</option>
          <option value="absent">Absent</option>
          <option value="leave">Leave</option>
        </select>
        <button type="submit">Mark Attendance</button>
      </form>

      <h3>Student Attendance Ledger (Blocks)</h3>
      <table className="data-table">
        <thead>
          <tr>
            <th>Index</th>
            <th>Timestamp</th>
            <th>Status</th>
            <th>Hash</th>
            <th>Prev Hash</th>
          </tr>
        </thead>
        <tbody>
          {currentBlocks.map((b) => {
            const tx = (b.transactions || []).find(
              (t) => t.type === "attendance"
            );
            if (!tx) return null;
            return (
              <tr key={b.hash}>
                <td>{b.index}</td>
                <td>{tx.timestamp}</td>
                <td>{tx.status}</td>
                <td className="hash-cell">{b.hash}</td>
                <td className="hash-cell">{b.previousHash}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default AttendancePage;


