import React, { useEffect, useState } from "react";
import api from "../services/api.js";

const ClassesPage = () => {
  const [departments, setDepartments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [form, setForm] = useState({
    name: "",
    code: "",
    departmentId: "",
    semester: "",
    section: "",
  });

  const loadDepartments = async () => {
    const res = await api.get("/departments");
    setDepartments(res.data.data || []);
  };

  const loadClasses = async () => {
    const res = await api.get("/classes", {
      params: { departmentId: departmentFilter || undefined },
    });
    setClasses(res.data.data || []);
  };

  useEffect(() => {
    loadDepartments();
    loadClasses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post("/classes", {
      ...form,
      semester: Number(form.semester),
    });
    setForm({
      name: "",
      code: "",
      departmentId: "",
      semester: "",
      section: "",
    });
    await loadClasses();
  };

  const handleUpdate = async (id, updates) => {
    await api.put(`/classes/${id}`, updates);
    await loadClasses();
  };

  return (
    <div className="panel">
      <h2>Classes</h2>

      <form className="form-grid" onSubmit={handleCreate}>
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          placeholder="Code"
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value })}
        />
        <select
          value={form.departmentId}
          onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
        >
          <option value="">Select Department</option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name}
            </option>
          ))}
        </select>
        <input
          placeholder="Semester"
          type="number"
          value={form.semester}
          onChange={(e) => setForm({ ...form, semester: e.target.value })}
        />
        <input
          placeholder="Section"
          value={form.section}
          onChange={(e) => setForm({ ...form, section: e.target.value })}
        />
        <button type="submit">Add</button>
      </form>

      <div className="toolbar">
        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
        >
          <option value="">Filter by Department</option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name}
            </option>
          ))}
        </select>
        <button onClick={loadClasses}>Apply Filter</button>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Code</th>
            <th>Department</th>
            <th>Semester</th>
            <th>Section</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {classes.map((c) => (
            <tr key={c._id}>
              <td>{c.name}</td>
              <td>{c.code}</td>
              <td>{c.department?.name}</td>
              <td>{c.semester}</td>
              <td>{c.section}</td>
              <td>{c.isDeleted ? "Deleted" : "Active"}</td>
              <td>
                <button
                  onClick={() =>
                    handleUpdate(c._id, { isDeleted: !c.isDeleted })
                  }
                >
                  {c.isDeleted ? "Restore" : "Delete (chain block)"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ClassesPage;


