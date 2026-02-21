import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8081";
const TOKEN_KEY = "attendance_web_token";
const USER_KEY = "attendance_web_user";

function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_error) {
    return null;
  }
}

function formatPercent(value) {
  return `${Number(value || 0).toFixed(2)}%`;
}

function createApiClient(token) {
  return axios.create({
    baseURL: API_BASE,
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY) || "");
  const [user, setUser] = useState(getStoredUser);
  const [summary, setSummary] = useState({
    totalWorkingDays: 0,
    presentDays: 0,
    percentage: 0
  });
  const [records, setRecords] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [username, setUsername] = useState("asha");
  const [password, setPassword] = useState("123456");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const isLoggedIn = Boolean(token);

  const api = useMemo(() => {
    return token ? createApiClient(token) : null;
  }, [token]);

  useEffect(() => {
    if (!token) {
      return undefined;
    }

    const socket = io(API_BASE, {
      auth: { token }
    });

    socket.on("attendance:update", (payload) => {
      setRecords(payload.records || []);
      setSummary(payload.summary || {});
      setLastUpdated(payload.updatedAt || "");
      setError("");
    });

    socket.on("connect_error", () => {
      setError("Socket disconnected. Retrying...");
    });

    return () => {
      socket.disconnect();
    };
  }, [token]);

  useEffect(() => {
    if (!api) {
      return;
    }

    async function fetchAttendance() {
      try {
        // const { data } = await api.get("/api/attendance");
        const { data } = await api.get("/api/demo-attendance");
        setRecords(data.records || []);
        setSummary(data.summary || {});
        setLastUpdated(data.updatedAt || "");
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch attendance");
      }
    }

    fetchAttendance();
  }, [api]);

  async function handleLogin(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data } = await axios.post(`${API_BASE}/api/auth/login`, {
        username,
        password
      });

      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setRecords(data.records || []);
      setSummary(data.summary || {});
      setLastUpdated(data.updatedAt || "");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  async function markAttendance(status) {
    if (!api) {
      return;
    }

    setError("");

    try {
      await api.post("/api/attendance", {
        date: selectedDate,
        status
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update attendance");
    }
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken("");
    setUser(null);
    setSummary({ totalWorkingDays: 0, presentDays: 0, percentage: 0 });
    setRecords([]);
    setLastUpdated("");
  }

  if (!isLoggedIn) {
    return (
      <main className="page auth-layout">
        <section className="panel auth-panel">
          <h1>Attendance Live</h1>
          <p>Use demo users: asha / 123456 or ravi / 123456</p>

          <form onSubmit={handleLogin} className="auth-form">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Enter username"
              autoComplete="username"
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
            />

            <button type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          {error && <div className="error">{error}</div>}
        </section>
      </main>
    );
  }

  return (
    <main className="page dashboard-layout">
      <header className="panel header-panel">
        <div>
          <h1>Attendance Dashboard</h1>
          <p>{user?.name || "Employee"}</p>
        </div>
        <button className="secondary" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <section className="stats-grid">
        <article className="panel stat-card">
          <p>Total Working Days</p>
          <h2>{summary.totalWorkingDays || 0}</h2>
        </article>
        <article className="panel stat-card">
          <p>Present Days</p>
          <h2>{summary.presentDays || 0}</h2>
        </article>
        <article className="panel stat-card highlight">
          <p>Attendance Percentage</p>
          <h2>{formatPercent(summary.percentage)}</h2>
        </article>
      </section>

      <section className="panel action-panel">
        <div className="action-row">
          <label htmlFor="date">Date</label>
          <input
            id="date"
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
          />
        </div>

        <div className="action-row">
          <button onClick={() => markAttendance("PRESENT")}>Mark Present</button>
          <button className="danger" onClick={() => markAttendance("ABSENT")}>
            Mark Absent
          </button>
        </div>

        {lastUpdated && (
          <small>
            Last Live Update: {new Date(lastUpdated).toLocaleString("en-IN")}
          </small>
        )}
        {error && <div className="error">{error}</div>}
      </section>

      <section className="panel records-panel">
        <h3>Attendance Records</h3>
        <div className="records-table">
          <div className="records-head-row">
            <div className="records-head">Date</div>
            <div className="records-head">Status</div>
          </div>
          {records.map((item) => (
            <div key={item.date} className="record-row">
              <div>{item.date}</div>
              <div
                className={item.status === "PRESENT" ? "tag good" : "tag bad"}
              >
                {item.status}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
