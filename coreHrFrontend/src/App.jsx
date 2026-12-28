import { useCallback, useEffect, useState } from "react";
import "./styles/utilities.css";
import EmployeeDashboard from "./pages/EmployeeDashboard";

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    // Uncomment once your backend endpoint is live:
    // setLoading(true);
    // setError("");
    // try {
    //   const res = await fetch("/api/employee/dashboard");
    //   if (!res.ok) throw new Error(`Request failed (${res.status})`);
    //   setData(await res.json());
    // } catch (err) {
    //   setError(err.message || "Failed to load dashboard.");
    // } finally {
    //   setLoading(false);
    // }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <EmployeeDashboard
      data={data}
      loading={loading}
      error={error}
      onRetry={loadDashboard}
      // Optional mutation handlers (each returns the created/updated row from the API):
      // onSubmitLeave={async (payload) => ...}
      // onSubmitExpense={async (formData) => ...}
      // onSubmitResignation={async (payload) => ...}
      // onWithdrawResignation={async (id, payload) => ...}
      // onUpdateProfile={async (payload) => ...}
      // onDownloadPayslip={(slip) => ...}
      // onLogout={async () => ...}
    />
  );
}

export default App;
