
import React, { useState } from "react";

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

        {activeMenu === "Dashboard" ? (
          <>
            <section className="welcome-banner">
              <div>
                <span className="welcome-tag">
                  YOUR FARM AT A GLANCE
                </span>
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
                value="12.5 Acres" note="Across all farms" />

              <StatCard icon="🌾" title="Active Crops"
                value="08" note="Currently growing" />

              <StatCard icon="💧" title="Water Usage"
                value="2,450 L" note="This month" />

              <StatCard icon="💰" title="Total Expenses"
                value="₹24,500" note="This season" />
            </section>

            <section className="dashboard-grid">

              <div className="panel crop-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Crop Overview</h3>
                    <p>Monitor your active crops</p>
                  </div>
                  <button className="text-button">
                    View all →
                  </button>
                </div>

                <div className="crop-list">
                  <Crop name="Rice" area="5 Acres"
                    status="Growing" progress="72%" />

                  <Crop name="Cotton" area="3 Acres"
                    status="Growing" progress="55%" />

                  <Crop name="Maize" area="2.5 Acres"
                    status="Healthy" progress="85%" />

                  <Crop name="Turmeric" area="2 Acres"
                    status="Growing" progress="40%" />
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

                <div className="weather-temperature">
                  29°C
                </div>

                <p className="weather-description">
                  Partly Cloudy
                </p>

                <div className="weather-details">
                  <div>
                    <span>💧 Humidity</span>
                    <strong>65%</strong>
                  </div>
                  <div>
                    <span>🌬 Wind</span>
                    <strong>12 km/h</strong>
                  </div>
                  <div>
                    <span>🌧 Rainfall</span>
                    <strong>10%</strong>
                  </div>
                </div>
                <small className="demo-note">
                  Demonstration weather data
                </small>
              </div>

            </section>

            <section className="panel activity-panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent Farm Activities</h3>
                  <p>Latest farming updates</p>
                </div>
                <button className="text-button">
                  View history →
                </button>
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

              <div className="activity-row">
                <span className="activity-icon">📦</span>
                <div>
                  <strong>Fertilizer inventory checked</strong>
                  <small>Farm storage · 2 days ago</small>
                </div>
                <span className="activity-status">Completed</span>
              </div>
            </section>
          </>
        ) : (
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
          <div
            className="progress-fill"
            style={{ width: progress }}
          />
        </div>
        <small>{progress}</small>
      </div>
      <span className="crop-status">{status}</span>
    </div>
  );
}

export default App;
