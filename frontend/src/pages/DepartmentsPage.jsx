import React, { useEffect, useState } from "react";
import api from "../services/api.js";

const DepartmentsPage = () => {
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name: "", code: "" });

  const load = async () => {
    const res = await api.get("/departments", {
      params: { search },
    });
    setDepartments(res.data.data || []);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post("/departments", form);
    setForm({ name: "", code: "" });
    await load();
  };

  const handleUpdate = async (id, updates) => {
    await api.put(`/departments/${id}`, updates);
    await load();
  };

  return (
    <div className="panel">
      <h2>Departments</h2>
      <form className="form-inline" onSubmit={handleCreate}>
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
        <button type="submit">Add</button>
      </form>

      <div className="toolbar">
        <input
          placeholder="Search by name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button onClick={load}>Search</button>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Code</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {departments.map((d) => (
            <tr key={d._id}>
              <td>{d.name}</td>
              <td>{d.code}</td>
              <td>{d.isDeleted ? "Deleted" : "Active"}</td>
              <td>
                <button
                  onClick={() =>
                    handleUpdate(d._id, { isDeleted: !d.isDeleted })
                  }
                >
                  {d.isDeleted ? "Restore" : "Delete (chain block)"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DepartmentsPage;


