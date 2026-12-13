
import React, { useEffect, useState } from "react";

const API_URL = "/api/farms";

const menuItems = [
  "Dashboard",
  "My Farms",
  "Crop Management",
  "Irrigation",
  "Inventory",
  "Finance",
  "Weather",
  "Reports"
];

function App() {
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingFarm, setEditingFarm] = useState(null);

  const [form, setForm] = useState({
    name: "",
    location: "",
    area_acres: "",
    soil_type: ""
  });

  async function loadFarms() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load farms");
      }

      setFarms(data.farms || []);
    } catch (err) {
      setError(err.message || "Could not connect to the server");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (activeMenu === "My Farms") {
      loadFarms();
    }
  }, [activeMenu]);

  function resetForm() {
    setForm({
      name: "",
      location: "",
      area_acres: "",
      soil_type: ""
    });
    setEditingFarm(null);
    setShowForm(false);
  }

  function openEditForm(farm) {
    setForm({
      name: farm.name,
      location: farm.location,
      area_acres: String(farm.area_acres),
      soil_type: farm.soil_type || ""
    });

    setEditingFarm(farm);
    setShowForm(true);
    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    const payload = {
      name: form.name.trim(),
      location: form.location.trim(),
      area_acres: Number(form.area_acres),
      soil_type: form.soil_type.trim()
    };

    const isEditing = Boolean(editingFarm);

    try {
      const response = await fetch(
        isEditing ? `${API_URL}/${editingFarm.id}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save farm");
      }

      setMessage(
        isEditing
          ? "Farm updated successfully!"
          : "Farm added successfully!"
      );

      resetForm();
      await loadFarms();
    } catch (err) {
      setError(err.message || "Something went wrong");
    }
  }

  async function deleteFarm(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this farm?"
    );

    if (!confirmed) return;

    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete farm");
      }

      setMessage("Farm deleted successfully!");
      await loadFarms();
    } catch (err) {
      setError(err.message || "Could not delete farm");
    }
  }

  const totalArea = farms.reduce(
    (total, farm) => total + Number(farm.area_acres || 0),
    0
  );

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">🌱</span>
          <div>
            <h2>AgriTech</h2>
            <small>Smart Farming</small>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item}
              className={`nav-item ${
                activeMenu === item ? "active" : ""
              }`}
              onClick={() => setActiveMenu(item)}
            >
              {item === "Dashboard" ? "▦" :
               item === "My Farms" ? "⌂" :
               item === "Crop Management" ? "🌾" :
               item === "Irrigation" ? "💧" :
               item === "Inventory" ? "▤" :
               item === "Finance" ? "₹" :
               item === "Weather" ? "☀" : "▥"}
              <span>{item}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="profile-avatar">F</div>
          <div>
            <strong>Farmer Account</strong>
            <small>Farm Manager</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Pages / {activeMenu}</p>
            <h2>{activeMenu}</h2>
          </div>

          <div className="topbar-right">
            <span className="notification">🔔</span>
            <div className="user-info">
              <strong>Welcome, Farmer!</strong>
              <small>Manage your agriculture</small>
            </div>
          </div>
        </header>

        {activeMenu === "Dashboard" && (
          <Dashboard />
        )}

        {activeMenu === "My Farms" && (
          <section className="farms-page">
            <div className="farms-heading">
              <div>
                <h2>My Farms 🌱</h2>
                <p>Manage and monitor your registered farms.</p>
              </div>

              <button
                className="primary-button"
                onClick={() => {
                  setEditingFarm(null);
                  setForm({
                    name: "",
                    location: "",
                    area_acres: "",
                    soil_type: ""
                  });
                  setShowForm(true);
                  setMessage("");
                  setError("");
                }}
              >
                + Add New Farm
              </button>
            </div>

            <div className="farm-summary">
              <div className="farm-summary-card">
                <span>🌳</span>
                <div>
                  <small>Total Registered Farms</small>
                  <h3>{farms.length}</h3>
                </div>
              </div>

              <div className="farm-summary-card">
                <span>📐</span>
                <div>
                  <small>Total Farmland</small>
                  <h3>{totalArea.toLocaleString()} Acres</h3>
                </div>
              </div>
            </div>

            {message && (
              <div className="success-message">{message}</div>
            )}

            {error && (
              <div className="error-message">{error}</div>
            )}

            {showForm && (
              <div className="panel farm-form-panel">
                <div className="panel-heading">
                  <div>
                    <h3>
                      {editingFarm ? "Edit Farm" : "Register a New Farm"}
                    </h3>
                    <p>Enter your farm information below.</p>
                  </div>
                  <button
                    className="close-button"
                    onClick={resetForm}
                    type="button"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="farm-form-grid">
                    <label>
                      Farm Name *
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        placeholder="Example: Green Valley Farm"
                        required
                      />
                    </label>

                    <label>
                      Location *
                      <input
                        type="text"
                        value={form.location}
                        onChange={(e) =>
                          setForm({ ...form, location: e.target.value })
                        }
                        placeholder="Village, District, State"
                        required
                      />
                    </label>

                    <label>
                      Farm Area (Acres) *
                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        value={form.area_acres}
                        onChange={(e) =>
                          setForm({ ...form, area_acres: e.target.value })
                        }
                        placeholder="Enter area in acres"
                        required
                      />
                    </label>

                    <label>
                      Soil Type
                      <select
                        value={form.soil_type}
                        onChange={(e) =>
                          setForm({ ...form, soil_type: e.target.value })
                        }
                      >
                        <option value="">Select soil type</option>
                        <option value="Black Soil">Black Soil</option>
                        <option value="Red Soil">Red Soil</option>
                        <option value="Alluvial Soil">Alluvial Soil</option>
                        <option value="Sandy Soil">Sandy Soil</option>
                        <option value="Clay Soil">Clay Soil</option>
                        <option value="Loamy Soil">Loamy Soil</option>
                        <option value="Other">Other</option>
                      </select>
                    </label>
                  </div>

                  <div className="form-actions">
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={resetForm}
                    >
                      Cancel
                    </button>

                    <button className="primary-button" type="submit">
                      {editingFarm ? "Save Changes" : "Add Farm"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="panel farms-table-panel">
              <div className="panel-heading">
                <div>
                  <h3>Registered Farms</h3>
                  <p>Your farm records stored in the database</p>
                </div>

                <button
                  className="text-button"
                  onClick={loadFarms}
                  type="button"
                >
                  ↻ Refresh
                </button>
              </div>

              {loading ? (
                <p className="farm-status">Loading farm records...</p>
              ) : farms.length === 0 ? (
                <div className="empty-farms">
                  <span>🌱</span>
                  <h3>No farms registered yet</h3>
                  <p>Click Add New Farm to register your first farm.</p>
                </div>
              ) : (
                <div className="table-scroll">
                  <table className="farms-table">
                    <thead>
                      <tr>
                        <th>Farm Name</th>
                        <th>Location</th>
                        <th>Area</th>
                        <th>Soil Type</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {farms.map((farm) => (
                        <tr key={farm.id}>
                          <td><strong>{farm.name}</strong></td>
                          <td>{farm.location}</td>
                          <td>{farm.area_acres} Acres</td>
                          <td>{farm.soil_type || "Not specified"}</td>
                          <td>
                            <div className="table-actions">
                              <button
                                className="edit-button"
                                onClick={() => openEditForm(farm)}
                                type="button"
                              >
                                Edit
                              </button>

                              <button
                                className="delete-button"
                                onClick={() => deleteFarm(farm.id)}
                                type="button"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        {!["Dashboard", "My Farms"].includes(activeMenu) && (
          <section className="panel placeholder-panel">
            <div className="placeholder-icon">🌱</div>
            <h2>{activeMenu}</h2>
            <p>
              This module is under development.
              We'll build its features in upcoming stages.
            </p>
          </section>
        )}

        <footer className="footer">
          AgriTech © 2026 · Smart Agriculture Management
        </footer>
      </main>
    </div>
  );
}

function Dashboard() {
  return (
    <>
      <section className="welcome-banner">
        <div>
          <span className="welcome-tag">YOUR FARM AT A GLANCE</span>
          <h1>Grow smarter with AgriTech 🌱</h1>
          <p>
            Manage your farms, monitor crops and
            improve your agricultural productivity.
          </p>
        </div>
        <div className="banner-illustration">🌾</div>
      </section>

      <section className="stats-grid">
        <StatCard icon="🌳" title="Total Farmland"
          value="12.5 Acres" note="Sample dashboard data" />
        <StatCard icon="🌾" title="Active Crops"
          value="08" note="Sample dashboard data" />
        <StatCard icon="💧" title="Water Usage"
          value="2,450 L" note="Sample dashboard data" />
        <StatCard icon="💰" title="Total Expenses"
          value="₹24,500" note="Sample dashboard data" />
      </section>

      <section className="dashboard-grid">
        <div className="panel crop-panel">
          <div className="panel-heading">
            <div>
              <h3>Crop Overview</h3>
              <p>Monitor your active crops</p>
            </div>
          </div>

          <div className="crop-list">
            <Crop name="Rice" area="5 Acres" status="Growing" progress="72%" />
            <Crop name="Cotton" area="3 Acres" status="Growing" progress="55%" />
            <Crop name="Maize" area="2.5 Acres" status="Healthy" progress="85%" />
            <Crop name="Turmeric" area="2 Acres" status="Growing" progress="40%" />
          </div>
        </div>

        <div className="panel weather-panel">
          <div className="panel-heading">
            <div>
              <h3>Weather Today</h3>
              <p>Farm weather overview</p>
            </div>
            <span>☀️</span>
          </div>

          <div className="weather-temperature">29°C</div>
          <p className="weather-description">Partly Cloudy</p>

          <div className="weather-details">
            <div><span>💧 Humidity</span><strong>65%</strong></div>
            <div><span>🌬 Wind</span><strong>12 km/h</strong></div>
            <div><span>🌧 Rainfall</span><strong>10%</strong></div>
          </div>

          <small className="demo-note">Demonstration weather data</small>
        </div>
      </section>

      <section className="panel activity-panel">
        <div className="panel-heading">
          <div>
            <h3>Recent Farm Activities</h3>
            <p>Latest farming updates</p>
          </div>
        </div>

        <div className="activity-row">
          <span className="activity-icon">💧</span>
          <div>
            <strong>Irrigation completed</strong>
            <small>Rice field · Today</small>
          </div>
          <span className="activity-status">Completed</span>
        </div>

        <div className="activity-row">
          <span className="activity-icon">🌱</span>
          <div>
            <strong>Crop monitoring updated</strong>
            <small>Cotton field · Yesterday</small>
          </div>
          <span className="activity-status">Updated</span>
        </div>
      </section>
    </>
  );
}

function StatCard({ icon, title, value, note }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <p>{title}</p>
      <h2>{value}</h2>
      <small>{note}</small>
    </div>
  );
}

function Crop({ name, area, status, progress }) {
  return (
    <div className="crop-row">
      <div className="crop-information">
        <strong>{name}</strong>
        <small>{area}</small>
      </div>
      <div className="crop-progress">
        <div className="progress-track">
          <div className="progress-fill" style={{ width: progress }} />
        </div>
        <small>{progress}</small>
      </div>
      <span className="crop-status">{status}</span>
    </div>
  );
}

export default App;
