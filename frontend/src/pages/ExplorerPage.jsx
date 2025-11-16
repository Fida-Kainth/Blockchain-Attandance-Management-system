import React, { useEffect, useState } from "react";
import api from "../services/api.js";

const ExplorerPage = () => {
  const [ownerType, setOwnerType] = useState("department");
  const [ownerRef, setOwnerRef] = useState("");
  const [entities, setEntities] = useState([]);
  const [chain, setChain] = useState(null);
  const [validationReport, setValidationReport] = useState(null);

  const loadEntities = async () => {
    if (ownerType === "department") {
      const res = await api.get("/departments");
      setEntities(res.data.data || []);
    } else if (ownerType === "class") {
      const res = await api.get("/classes");
      setEntities(res.data.data || []);
    } else if (ownerType === "student") {
      const res = await api.get("/students");
      setEntities(res.data.data || []);
    }
  };

  const loadChain = async () => {
    if (!ownerRef) return;
    const res = await api.get(`/validation/${ownerType}/${ownerRef}`);
    setChain(res.data.data.chain);
    setValidationReport({ isValid: res.data.data.isValid });
  };

  const runGlobalValidation = async () => {
    const res = await api.get("/validation");
    setValidationReport(res.data.data);
  };

  useEffect(() => {
    loadEntities();
    setOwnerRef("");
    setChain(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ownerType]);

  return (
    <div className="panel">
      <h2>Blockchain Explorer</h2>

      <div className="toolbar">
        <select
          value={ownerType}
          onChange={(e) => setOwnerType(e.target.value)}
        >
          <option value="department">Department Chains</option>
          <option value="class">Class Chains</option>
          <option value="student">Student Chains</option>
        </select>
        <select
          value={ownerRef}
          onChange={(e) => setOwnerRef(e.target.value)}
        >
          <option value="">Select Entity</option>
          {entities.map((e) => (
            <option key={e._id} value={e._id}>
              {e.name || e.regNo}
            </option>
          ))}
        </select>
        <button onClick={loadChain}>Load Chain</button>
        <button onClick={runGlobalValidation}>Run Global Validation</button>
      </div>

      {validationReport && (
        <div className="validation-summary">
          {typeof validationReport.allValid === "boolean" ? (
            <>
              <p>
                All Chains Valid:{" "}
                {validationReport.allValid ? "Yes" : "No (see backend logs)"}
              </p>
            </>
          ) : (
            <p>Chain Valid: {validationReport.isValid ? "Yes" : "No"}</p>
          )}
        </div>
      )}

      {chain && (
        <>
          <h3>Blocks</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Index</th>
                <th>Timestamp</th>
                <th>Nonce</th>
                <th>Hash</th>
                <th>Prev Hash</th>
                <th>Tx Count</th>
              </tr>
            </thead>
            <tbody>
              {chain.map((b) => (
                <tr key={b.hash}>
                  <td>{b.index}</td>
                  <td>{b.timestamp}</td>
                  <td>{b.nonce}</td>
                  <td className="hash-cell">{b.hash}</td>
                  <td className="hash-cell">{b.previousHash}</td>
                  <td>{(b.transactions || []).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
};

export default ExplorerPage;


