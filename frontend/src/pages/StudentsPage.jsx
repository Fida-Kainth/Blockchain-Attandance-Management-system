import React, { useEffect, useState } from "react";
import api from "../services/api.js";

const StudentsPage = () => {
  const [departments, setDepartments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [filters, setFilters] = useState({
    departmentId: "",
    classId: "",
    search: "",
  });
  const [form, setForm] = useState({
    name: "",
    regNo: "",
    departmentId: "",
    classId: "",
  });

  const loadDepartments = async () => {
    const res = await api.get("/departments");
    setDepartments(res.data.data || []);
  };

  const loadClasses = async () => {
    const res = await api.get("/classes", {
      params: { departmentId: filters.departmentId || undefined },
    });
    setClasses(res.data.data || []);
  };

  const loadStudents = async () => {
    const res = await api.get("/students", {
      params: {
        departmentId: filters.departmentId || undefined,
        classId: filters.classId || undefined,
        search: filters.search || undefined,
      },
    });
    setStudents(res.data.data || []);
  };

  useEffect(() => {
    loadDepartments();
    loadClasses();
    loadStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post("/students", form);
    setForm({ name: "", regNo: "", departmentId: "", classId: "" });
    await loadStudents();
  };

  const handleUpdate = async (id, updates) => {
    await api.put(`/students/${id}`, updates);
    await loadStudents();
  };

  return (
    <div className="panel">
      <h2>Students</h2>

      <form className="form-grid" onSubmit={handleCreate}>
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          placeholder="Roll / Reg No"
          value={form.regNo}
          onChange={(e) => setForm({ ...form, regNo: e.target.value })}
        />
        <select
          value={form.departmentId}
          onChange={(e) =>
            setForm({ ...form, departmentId: e.target.value })
          }
        >
          <option value="">Select Department</option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name}
            </option>
          ))}
        </select>
        <select
          value={form.classId}
          onChange={(e) => setForm({ ...form, classId: e.target.value })}
        >
          <option value="">Select Class</option>
          {classes.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name} ({c.section})
            </option>
          ))}
        </select>
        <button type="submit">Add</button>
      </form>

      <div className="toolbar">
        <select
          value={filters.departmentId}
          onChange={(e) =>
            setFilters({ ...filters, departmentId: e.target.value })
          }
        >
          <option value="">Filter by Department</option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name}
            </option>
          ))}
        </select>
        <select
          value={filters.classId}
          onChange={(e) => setFilters({ ...filters, classId: e.target.value })}
        >
          <option value="">Filter by Class</option>
          {classes.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name} ({c.section})
            </option>
          ))}
        </select>
        <input
          placeholder="Search name or roll"
          value={filters.search}
          onChange={(e) =>
            setFilters({ ...filters, search: e.target.value })
          }
        />
        <button onClick={loadStudents}>Apply Filters</button>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Reg No</th>
            <th>Department</th>
            <th>Class</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s._id}>
              <td>{s.name}</td>
              <td>{s.regNo}</td>
              <td>{s.department?.name}</td>
              <td>{s.class?.name}</td>
              <td>{s.isDeleted ? "Deleted" : "Active"}</td>
              <td>
                <button
                  onClick={() =>
                    handleUpdate(s._id, { isDeleted: !s.isDeleted })
                  }
                >
                  {s.isDeleted ? "Restore" : "Delete (chain block)"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default StudentsPage;


