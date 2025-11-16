import React, { useState } from "react";
import DepartmentsPage from "./pages/DepartmentsPage.jsx";
import ClassesPage from "./pages/ClassesPage.jsx";
import StudentsPage from "./pages/StudentsPage.jsx";
import AttendancePage from "./pages/AttendancePage.jsx";
import ExplorerPage from "./pages/ExplorerPage.jsx";
import "./styles/layout.css";

const App = () => {
  const [activeTab, setActiveTab] = useState("departments");

  const renderTab = () => {
    switch (activeTab) {
      case "departments":
        return <DepartmentsPage />;
      case "classes":
        return <ClassesPage />;
      case "students":
        return <StudentsPage />;
      case "attendance":
        return <AttendancePage />;
      case "explorer":
        return <ExplorerPage />;
      default:
        return <DepartmentsPage />;
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>BAMS - Blockchain Attendance Management</h1>
        <p>Department → Class → Student → Attendance (3-layer blockchain)</p>
      </header>
      <nav className="app-nav">
        <button
          className={activeTab === "departments" ? "active" : ""}
          onClick={() => setActiveTab("departments")}
        >
          Departments
        </button>
        <button
          className={activeTab === "classes" ? "active" : ""}
          onClick={() => setActiveTab("classes")}
        >
          Classes
        </button>
        <button
          className={activeTab === "students" ? "active" : ""}
          onClick={() => setActiveTab("students")}
        >
          Students
        </button>
        <button
          className={activeTab === "attendance" ? "active" : ""}
          onClick={() => setActiveTab("attendance")}
        >
          Attendance
        </button>
        <button
          className={activeTab === "explorer" ? "active" : ""}
          onClick={() => setActiveTab("explorer")}
        >
          Blockchain Explorer
        </button>
      </nav>
      <main className="app-main">{renderTab()}</main>
    </div>
  );
};

export default App;


