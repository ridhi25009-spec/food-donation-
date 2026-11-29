
import React, { useEffect, useState } from "react";
import { api } from "./api";

const demo = [
  ["Admin", "admin@foodshare.com", "Admin@123"],
  ["Donor", "donor@foodshare.com", "Donor@123"],
  ["NGO", "ngo@foodshare.com", "Ngo@123"],
  ["Volunteer", "volunteer@foodshare.com", "Volunteer@123"]
];

function App() {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Donor",
    organization: ""
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState(null);
  const [tab, setTab] = useState("Overview");

  const [donation, setDonation] = useState({
    title: "",
    foodType: "Cooked meals",
    quantity: "",
    expiry: "",
    pickupAddress: "",
    description: ""
  });

  async function load() {
    try {
      if (user?.role === "Volunteer" || user?.role === "Admin") {
        const d = await api("/tasks");
        setTasks(d.tasks || []);
      }

      if (user?.role === "Donor" || user?.role === "Admin") {
        const d = await api("/donations");
        setDonations(d.donations || []);
      }

      if (user?.role === "NGO" || user?.role === "Admin") {
        const d = await api("/requests");
        setRequests(d.requests || []);
      }

      if (user?.role === "Admin") {
        setStats(await api("/admin/stats"));
      }
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    if (user) load();
  }, [user]);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const path =
        mode === "login" ? "/auth/login" : "/auth/register";

      const body =
        mode === "login"
          ? { email: form.email, password: form.password }
          : form;

      const d = await api(path, {
        method: "POST",
        body: JSON.stringify(body)
      });

      localStorage.setItem("token", d.token);
      localStorage.setItem("user", JSON.stringify(d.user));
      setUser(d.user);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function updateTask(id, status) {
    try {
      await api(`/tasks/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });

      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function addDonation(e) {
    e.preventDefault();

    try {
      await api("/donations", {
        method: "POST",
        body: JSON.stringify(donation)
      });

      setDonation({
        title: "",
        foodType: "Cooked meals",
        quantity: "",
        expiry: "",
        pickupAddress: "",
        description: ""
      });

      load();
      setTab("My Donations");
    } catch (e) {
      setError(e.message);
    }
  }

  function logout() {
    localStorage.clear();
    setUser(null);
    setTasks([]);
    setError("");
  }

  if (!user) {
    return (
      <div className="auth">
        <div className="auth-art">
          <div className="logo">🥗 FoodShare</div>
          <h1>
            Good food.
            <br />
            Better communities.
          </h1>
          <p>
            Connect surplus food with people who need it.
            Reduce waste, one donation at a time.
          </p>

          <div className="stats">
            <span><b>01</b> Donate</span>
            <span><b>02</b> Collect</span>
            <span><b>03</b> Share</span>
          </div>
        </div>

        <form className="auth-card" onSubmit={submit}>
          <div className="eyebrow">WELCOME TO FOODSHARE</div>
          <h2>
            {mode === "login"
              ? "Sign in to your account"
              : "Create your account"}
          </h2>

          <p className="muted">
            Manage donations, requests and delivery tasks.
          </p>

          {mode === "register" && (
            <>
              <label>Full name</label>
              <input
                required
                value={form.name}
                onChange={e =>
                  setForm({ ...form, name: e.target.value })
                }
              />

              <label>Role</label>
              <select
                value={form.role}
                onChange={e =>
                  setForm({ ...form, role: e.target.value })
                }
              >
                <option>Donor</option>
                <option>NGO</option>
                <option>Volunteer</option>
              </select>

              {form.role === "NGO" && (
                <>
                  <label>Organization</label>
                  <input
                    value={form.organization}
                    onChange={e =>
                      setForm({
                        ...form,
                        organization: e.target.value
                      })
                    }
                  />
                </>
              )}
            </>
          )}

          <label>Email address</label>
          <input
            required
            type="email"
            value={form.email}
            onChange={e =>
              setForm({ ...form, email: e.target.value })
            }
          />

          <label>Password</label>
          <input
            required
            type="password"
            value={form.password}
            onChange={e =>
              setForm({ ...form, password: e.target.value })
            }
          />

          {error && <div className="error">{error}</div>}

          <button className="primary" disabled={busy}>
            {busy
              ? "Please wait..."
              : mode === "login"
              ? "Sign in"
              : "Create account"}
          </button>

          <p className="switch">
            {mode === "login"
              ? "New to FoodShare?"
              : "Already registered?"}{" "}
            <a
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
              }}
            >
              {mode === "login" ? "Create account" : "Sign in"}
            </a>
          </p>

          <div className="demo">
            <b>Demo login credentials</b>

            {demo.map(x => (
              <div key={x[0]}>
                <span>{x[0]}</span>
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setForm({
                      ...form,
                      email: x[1],
                      password: x[2]
                    });
                  }}
                >
                  Use demo
                </button>
              </div>
            ))}
          </div>
        </form>
      </div>
    );
  }

  const filtered = tasks.filter(
    t =>
      tab === "Overview" ||
      tab === "All Tasks" ||
      t.status === tab
  );

  const navItems = [
    "Overview",
    ...(user.role === "Volunteer"
      ? ["All Tasks", "Pending", "Assigned", "In Progress", "Completed"]
      : []),
    ...(user.role === "Donor"
      ? ["Add Donation", "My Donations"]
      : []),
    ...(user.role === "NGO" ? ["My Requests"] : []),
    ...(user.role === "Admin"
      ? [
          "All Tasks",
          "Pending",
          "Assigned",
          "In Progress",
          "Completed",
          "Donations",
          "Requests"
        ]
      : [])
  ];

  return (
    <div className="app">
      <aside>
        <div className="logo">🥗 FoodShare</div>
        <div className="side-label">WORKSPACE</div>

        {navItems.map(x => (
          <button
            className={tab === x ? "nav active" : "nav"}
            onClick={() => setTab(x)}
            key={x}
          >
            {x === "Overview"
              ? "▦"
              : x === "Add Donation"
              ? "＋"
              : "◦"}{" "}
            {x}
          </button>
        ))}

        <div className="side-bottom">
          <div className="avatar">{user.name?.[0]}</div>
          <div>
            <b>{user.name}</b>
            <small>{user.role}</small>
          </div>
          <button className="logout" onClick={logout}>↪</button>
        </div>
      </aside>

      <main>
        <header>
          <div>
            <div className="eyebrow">
              WORKSPACE / {user.role.toUpperCase()}
            </div>
            <h1>{tab}</h1>
          </div>

          <div className="user-chip">
            <span className="dot"></span>
            {user.name} <small>{user.role}</small>
          </div>
        </header>

        {error && <div className="error">{error}</div>}

        {tab === "Add Donation" && (
          <section className="panel">
            <h2>Add a food donation</h2>

            <form className="form-grid" onSubmit={addDonation}>
              {Object.keys(donation).map(k => (
                <label key={k}>
                  {k.replace(/([A-Z])/g, " $1")}
                  <input
                    required
                    value={donation[k]}
                    onChange={e =>
                      setDonation({
                        ...donation,
                        [k]: e.target.value
                      })
                    }
                  />
                </label>
              ))}

              <button className="primary">Publish donation</button>
            </form>
          </section>
        )}

        {(user.role === "Volunteer" || user.role === "Admin") && (
          <>
            <section className="metrics">
              {["Pending", "Assigned", "In Progress", "Completed"].map(s => (
                <div className="metric" key={s}>
                  <span>{s}</span>
                  <b>{tasks.filter(t => t.status === s).length}</b>
                  <small>Tasks</small>
                </div>
              ))}
            </section>

            {(tab === "Overview" ||
              tab === "All Tasks" ||
              ["Pending", "Assigned", "In Progress", "Completed"].includes(tab)) && (
              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h2>{tab === "Overview" ? "Task management" : tab}</h2>
                    <p className="muted">
                      Track collection and delivery progress
                    </p>
                  </div>

                  <span className="pill">{filtered.length} tasks</span>
                </div>

                <div className="task-grid">
                  {filtered.map(t => (
                    <article className="task" key={t._id}>
                      <div className="task-top">
                        <span className="task-code">{t.taskCode}</span>
                        <span
                          className={
                            "status " +
                            t.status.replace(" ", "").toLowerCase()
                          }
                        >
                          {t.status}
                        </span>
                      </div>

                      <h3>{t.title}</h3>
                      <p>{t.foodDetails}</p>

                      <div className="task-meta">
                        <span>📍 Pickup</span>
                        <b>{t.pickupAddress}</b>

                        <span>🏠 Deliver to</span>
                        <b>{t.deliveryAddress}</b>

                        <span>🕒 Schedule</span>
                        <b>{t.scheduledAt || "To be scheduled"}</b>
                      </div>

                      {user.role === "Volunteer" &&
                        t.status !== "Completed" && (
                          <div className="actions">
                            {(t.status === "Assigned" ||
                              t.status === "Pending") && (
                              <button
                                onClick={() =>
                                  updateTask(t._id, "In Progress")
                                }
                              >
                                Start task
                              </button>
                            )}

                            <button
                              onClick={() =>
                                updateTask(t._id, "Completed")
                              }
                            >
                              Mark completed
                            </button>
                          </div>
                        )}
                    </article>
                  ))}

                  {!filtered.length && (
                    <p className="empty">
                      No tasks in this status yet.
                    </p>
                  )}
                </div>
              </section>
            )}
          </>
        )}

        {user.role === "Donor" && tab === "Overview" && (
          <section className="panel">
            <h2>Your donation activity</h2>
            <p>Share surplus food with local communities.</p>
            <button
              className="primary"
              onClick={() => setTab("Add Donation")}
            >
              ＋ Add donation
            </button>
          </section>
        )}

        {user.role === "Donor" && tab === "My Donations" && (
          <section className="panel">
            <h2>My donations</h2>

            {donations.map(d => (
              <p className="list-row" key={d._id}>
                <b>{d.title}</b>
                <span>{d.quantity} · {d.status}</span>
              </p>
            ))}
          </section>
        )}

        {user.role === "NGO" && (
          <section className="panel">
            <h2>My requests</h2>

            {requests.map(r => (
              <p className="list-row" key={r._id}>
                <b>{r.donation?.title || "Donation request"}</b>
                <span>{r.status}</span>
              </p>
            ))}

            {!requests.length && (
              <p className="empty">No requests yet.</p>
            )}
          </section>
        )}

        {user.role === "Admin" && tab === "Overview" && (
          <section className="panel">
            <h2>Platform overview</h2>

            <div className="metrics">
              {["users", "donations", "requests"].map(k => (
                <div className="metric" key={k}>
                  <span>{k}</span>
                  <b>{stats?.[k] ?? "—"}</b>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;