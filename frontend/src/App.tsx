// import React, { useState } from "react";
// import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
// import SignupPage from "./SignupPage";
// import LoginPage from "./LoginPage";
// import UploadPage from "./UploadPage";
// import ReportPage from "./ReportPage";
// import DepartmentReportsPage from "./DepartmentReportsPage";
// import PolicyPage from "./components/Policy";
// import CommunityPage from "./components/Community";
// import FinancePage from "./components/Finance";
// import ResearcherPage from "./components/Researcher";

// function App() {
//   const [reportId, setReportId] = useState<string | null>(null);

//   return (
//     <Router>
//       <Routes>
//         {/* Signup page */}
//         <Route path="/" element={<SignupPage />} />

//         {/* Login page */}
//         <Route path="/login" element={<LoginPage />} />

//         {/* Upload/report flow */}
//         <Route
//           path="/upload"
//           element={
//             !reportId ? (
//               <UploadPage onReportReady={setReportId} />
//             ) : (
//               <ReportPage reportId={reportId} />
//             )
//           }
//         />

//         {/* Department Reports Dashboard */}
//         <Route path="/department-reports" element={<DepartmentReportsPage />} />

//         {/* Department-specific routes */}
//         <Route path="/Policy" element={<PolicyPage />} />
//         <Route path="/Community" element={<CommunityPage />} />
//         <Route path="/Finance" element={<FinancePage />} />
//         <Route path="/Researcher" element={<ResearcherPage />} />

//         {/* Redirect unknown routes */}
//         <Route path="*" element={<Navigate to="/" />} />
//       </Routes>
//     </Router>
//   );
// }

// export default App;

import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import SignupPage from "./SignupPage";
import LoginPage from "./LoginPage";
import UploadPage from "./UploadPage";
import ReportPage from "./ReportPage";
import DepartmentReportsPage from "./DepartmentReportsPage";
import PolicyPage from "./components/Policy";
import CommunityPage from "./components/Community";
import FinancePage from "./components/Finance";
import ResearcherPage from "./components/Researcher";
import ReportsSidebar from "./ReportsSidebar";

// ── AUTH PAGES that should NOT show the sidebar ────────────────────────────────
const AUTH_PATHS = new Set(["/", "/login"]);

// ── Inner layout – needs useLocation so it must live inside <Router> ──────────
function AppLayout() {
  const location = useLocation();
  const navigate  = useNavigate();

  // Shared report ID state: set by UploadPage after generation OR sidebar click
  const [reportId, setReportId] = useState<string | null>(null);
  // Track sidebar collapsed state so the main content area adjusts its margin
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const showSidebar = !AUTH_PATHS.has(location.pathname);
  const sidebarW    = sidebarCollapsed ? 52 : 260;

  /** Called by the sidebar when a past report card is clicked */
  const handleSelectReport = (id: string) => {
    setReportId(id);
    navigate("/upload");   // /upload renders ReportPage when reportId is set
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      {showSidebar && (
        <ReportsSidebar
          onSelectReport={handleSelectReport}
          activeReportId={reportId}
          // Pass a callback so the sidebar can tell the layout its width
          onCollapsedChange={setSidebarCollapsed}
        />
      )}

      {/* ── Main content area, offset by sidebar width ───────────────────── */}
      <div
        style={{
          flex:       1,
          marginLeft: showSidebar ? sidebarW : 0,
          transition: "margin-left 0.22s cubic-bezier(.4,0,.2,1)",
          minWidth:   0,
        }}
      >
        <Routes>
          {/* Auth pages – no sidebar */}
          <Route path="/"      element={<SignupPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Upload / report flow */}
          <Route
            path="/upload"
            element={
              !reportId ? (
                <UploadPage onReportReady={setReportId} />
              ) : (
                <ReportPage reportId={reportId} />
              )
            }
          />

          {/* Department Reports Dashboard */}
          <Route path="/department-reports" element={<DepartmentReportsPage />} />

          {/* Department-specific routes */}
          <Route path="/Policy"     element={<PolicyPage />} />
          <Route path="/Community"  element={<CommunityPage />} />
          <Route path="/Finance"    element={<FinancePage />} />
          <Route path="/Researcher" element={<ResearcherPage />} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </div>
  );
}

// ── Root ────────────────────────────────────────────────────────────────────────
function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;

