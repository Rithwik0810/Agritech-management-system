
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
  const [dashboardStats, setDashboardStats] = useState({
  total_farmland: 0,
  active_crops: 0,
  total_water: 0,
  total_expenses: 0
});
  const [dashboardCrops, setDashboardCrops] = useState([]);

const [dashboardLoading, setDashboardLoading] = useState(false);
const [dashboardError, setDashboardError] = useState("");
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [crops, setCrops] = useState([]);
  const [cropLoading, setCropLoading] = useState(false);
  const [cropError, setCropError] = useState("");
  const [cropMessage, setCropMessage] = useState("");
  const [showCropForm, setShowCropForm] = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);

  const [irrigationRecords, setIrrigationRecords] = useState([]);
const [irrigationLoading, setIrrigationLoading] = useState(false);
const [irrigationError, setIrrigationError] = useState("");
const [irrigationMessage, setIrrigationMessage] = useState("");
const [showIrrigationForm, setShowIrrigationForm] = useState(false);
const [editingIrrigation, setEditingIrrigation] = useState(null);

  const [inventoryItems, setInventoryItems] = useState([]);
const [inventoryLoading, setInventoryLoading] = useState(false);
const [inventoryError, setInventoryError] = useState("");
const [inventoryMessage, setInventoryMessage] = useState("");
const [showInventoryForm, setShowInventoryForm] = useState(false);
const [editingInventory, setEditingInventory] = useState(null);

  // Finance management states
const [financeTransactions, setFinanceTransactions] = useState([]);
const [financeLoading, setFinanceLoading] = useState(false);
const [financeError, setFinanceError] = useState("");
const [financeMessage, setFinanceMessage] = useState("");
const [showFinanceForm, setShowFinanceForm] = useState(false);
const [editingFinance, setEditingFinance] = useState(null);

  // Weather management states
const [weatherData, setWeatherData] = useState(null);
const [weatherLoading, setWeatherLoading] = useState(false);
const [weatherError, setWeatherError] = useState("");
const [financeForm, setFinanceForm] = useState({
  farm_id: "",
  transaction_type: "Income",
  category: "Crop Sales",
  amount: "",
  transaction_date: "",
  payment_method: "Cash",
  description: ""
});
  
const [inventoryForm, setInventoryForm] = useState({
  farm_id: "",
  item_name: "",
  category: "Seeds",
  quantity: "",
  unit: "Kg",
  purchase_date: "",
  expiry_date: "",
  cost: "",
  supplier: "",
  notes: ""
});
  
const [irrigationForm, setIrrigationForm] = useState({
  farm_id: "",
  crop_id: "",
  irrigation_method: "Drip",
  water_quantity_litres: "",
  irrigation_date: "",
  duration_minutes: "",
  status: "Scheduled",
  notes: ""
});
  const [cropForm, setCropForm] = useState({
    farm_id: "",
    crop_name: "",
    variety: "",
    planting_date: "",
    expected_harvest_date: "",
    area_acres: "",
    status: "Growing",
    notes: ""
  });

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

 
  // Load crops from the database
  async function loadCrops() {
    setCropLoading(true);
    setCropError("");

    try {
      const response = await fetch("/api/crops");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load crops");
      }

      setCrops(data.crops || []);
    } catch (err) {
      setCropError(err.message || "Could not load crops");
    } finally {
      setCropLoading(false);
    }
  }

  // Reset crop form
  function resetCropForm() {
    setCropForm({
      farm_id: "",
      crop_name: "",
      variety: "",
      planting_date: "",
      expected_harvest_date: "",
      area_acres: "",
      status: "Growing",
      notes: ""
    });

    setEditingCrop(null);
    setShowCropForm(false);
  }

  // Open crop form for editing
  function openEditCropForm(crop) {
    setCropForm({
      farm_id: String(crop.farm_id),
      crop_name: crop.crop_name,
      variety: crop.variety || "",
      planting_date: crop.planting_date || "",
      expected_harvest_date: crop.expected_harvest_date || "",
      area_acres: String(crop.area_acres),
      status: crop.status || "Growing",
      notes: crop.notes || ""
    });

    setEditingCrop(crop);
    setShowCropForm(true);
    setCropMessage("");
    setCropError("");
  }

  // Save a new crop or update an existing crop
  async function handleCropSubmit(event) {
    event.preventDefault();
    setCropMessage("");
    setCropError("");

    const payload = {
      ...cropForm,
      farm_id: Number(cropForm.farm_id),
      area_acres: Number(cropForm.area_acres)
    };

    const isEditing = Boolean(editingCrop);

    try {
      const response = await fetch(
        isEditing ? `/api/crops/${editingCrop.id}` : "/api/crops",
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
        throw new Error(data.message || "Unable to save crop");
      }

      setCropMessage(
        isEditing
          ? "Crop updated successfully!"
          : "Crop added successfully!"
      );

      resetCropForm();
      await loadCrops();
    } catch (err) {
      setCropError(err.message || "Something went wrong");
    }
  }

  // Delete a crop
  async function deleteCrop(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this crop?"
    );

    if (!confirmed) return;

    setCropMessage("");
    setCropError("");

    try {
      const response = await fetch(`/api/crops/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete crop");
      }

      setCropMessage("Crop deleted successfully!");
      await loadCrops();
    } catch (err) {
      setCropError(err.message || "Could not delete crop");
    }
  }


    // Load irrigation records from the database
  async function loadIrrigation() {
    setIrrigationLoading(true);
    setIrrigationError("");

    try {
      const response = await fetch("/api/irrigation");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load irrigation records");
      }

      setIrrigationRecords(data.irrigation || []);
    } catch (err) {
      setIrrigationError(err.message || "Could not load irrigation records");
    } finally {
      setIrrigationLoading(false);
    }
  }

  // Reset irrigation form
  function resetIrrigationForm() {
    setIrrigationForm({
      farm_id: "",
      crop_id: "",
      irrigation_method: "Drip",
      water_quantity_litres: "",
      irrigation_date: "",
      duration_minutes: "",
      status: "Scheduled",
      notes: ""
    });

    setEditingIrrigation(null);
    setShowIrrigationForm(false);
  }

  // Open irrigation form for editing
  function openEditIrrigationForm(record) {
    setIrrigationForm({
      farm_id: String(record.farm_id),
      crop_id: String(record.crop_id),
      irrigation_method: record.irrigation_method,
      water_quantity_litres: String(record.water_quantity_litres),
      irrigation_date: record.irrigation_date,
      duration_minutes: record.duration_minutes
        ? String(record.duration_minutes)
        : "",
      status: record.status || "Scheduled",
      notes: record.notes || ""
    });

    setEditingIrrigation(record);
    setShowIrrigationForm(true);
    setIrrigationMessage("");
    setIrrigationError("");
  }

  // Save or update an irrigation record
  async function handleIrrigationSubmit(event) {
    event.preventDefault();
    setIrrigationMessage("");
    setIrrigationError("");

    const payload = {
      ...irrigationForm,
      farm_id: Number(irrigationForm.farm_id),
      crop_id: Number(irrigationForm.crop_id),
      water_quantity_litres: Number(
        irrigationForm.water_quantity_litres
      ),
      duration_minutes: irrigationForm.duration_minutes
        ? Number(irrigationForm.duration_minutes)
        : null
    };

    const isEditing = Boolean(editingIrrigation);

    try {
      const response = await fetch(
        isEditing
          ? `/api/irrigation/${editingIrrigation.id}`
          : "/api/irrigation",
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
        throw new Error(data.message || "Unable to save irrigation record");
      }

      setIrrigationMessage(
        isEditing
          ? "Irrigation record updated successfully!"
          : "Irrigation record added successfully!"
      );

      resetIrrigationForm();
      await loadIrrigation();
    } catch (err) {
      setIrrigationError(err.message || "Something went wrong");
    }
  }

  // Delete an irrigation record
  async function deleteIrrigation(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this irrigation record?"
    );

    if (!confirmed) return;

    setIrrigationMessage("");
    setIrrigationError("");

    try {
      const response = await fetch(`/api/irrigation/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete irrigation record");
      }

      setIrrigationMessage("Irrigation record deleted successfully!");
      await loadIrrigation();
    } catch (err) {
      setIrrigationError(err.message || "Could not delete irrigation record");
    }
  } 


  
  // Load inventory records from the database
  async function loadInventory() {
    setInventoryLoading(true);
    setInventoryError("");

    try {
      const response = await fetch("/api/inventory");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load inventory");
      }

      setInventoryItems(data.inventory || []);
    } catch (err) {
      setInventoryError(err.message || "Could not load inventory");
    } finally {
      setInventoryLoading(false);
    }
  }

  // Reset inventory form
  function resetInventoryForm() {
    setInventoryForm({
      farm_id: "",
      item_name: "",
      category: "Seeds",
      quantity: "",
      unit: "Kg",
      purchase_date: "",
      expiry_date: "",
      cost: "",
      supplier: "",
      notes: ""
    });

    setEditingInventory(null);
    setShowInventoryForm(false);
  }

  // Open inventory form for editing
  function openEditInventoryForm(item) {
    setInventoryForm({
      farm_id: String(item.farm_id),
      item_name: item.item_name,
      category: item.category,
      quantity: String(item.quantity),
      unit: item.unit,
      purchase_date: item.purchase_date || "",
      expiry_date: item.expiry_date || "",
      cost: String(item.cost ?? ""),
      supplier: item.supplier || "",
      notes: item.notes || ""
    });

    setEditingInventory(item);
    setShowInventoryForm(true);
    setInventoryMessage("");
    setInventoryError("");
  }

  // Save or update inventory item
  async function handleInventorySubmit(event) {
    event.preventDefault();
    setInventoryMessage("");
    setInventoryError("");

    const payload = {
      ...inventoryForm,
      farm_id: Number(inventoryForm.farm_id),
      quantity: Number(inventoryForm.quantity),
      cost: inventoryForm.cost === ""
        ? 0
        : Number(inventoryForm.cost)
    };

    const isEditing = Boolean(editingInventory);

    try {
      const response = await fetch(
        isEditing
          ? `/api/inventory/${editingInventory.id}`
          : "/api/inventory",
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
        throw new Error(data.message || "Unable to save inventory item");
      }

      setInventoryMessage(
        isEditing
          ? "Inventory item updated successfully!"
          : "Inventory item added successfully!"
      );

      resetInventoryForm();
      await loadInventory();
    } catch (err) {
      setInventoryError(err.message || "Something went wrong");
    }
  }

  // Delete inventory item
  async function deleteInventory(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this inventory item?"
    );

    if (!confirmed) return;

    setInventoryMessage("");
    setInventoryError("");

    try {
      const response = await fetch(`/api/inventory/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete inventory item");
      }

      setInventoryMessage("Inventory item deleted successfully!");
      await loadInventory();
    } catch (err) {
      setInventoryError(err.message || "Could not delete inventory item");
    }
  }

  
  // Load finance transactions from the database
  async function loadFinance() {
    setFinanceLoading(true);
    setFinanceError("");

    try {
      const response = await fetch("/api/finance");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load finance records");
      }

      setFinanceTransactions(data.transactions || []);
    } catch (err) {
      setFinanceError(err.message || "Could not load finance records");
    } finally {
      setFinanceLoading(false);
    }
  }

  // Load live weather data
async function loadWeather() {
  setWeatherLoading(true);
  setWeatherError("");

  try {
    const response = await fetch("/api/weather");
    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to load weather data");
    }

    setWeatherData(data);
  } catch (err) {
    setWeatherError(err.message || "Could not load weather data");
  } finally {
    setWeatherLoading(false);
  }
}
  
  // Reset finance form
  function resetFinanceForm() {
    setFinanceForm({
      farm_id: "",
      transaction_type: "Income",
      category: "Crop Sales",
      amount: "",
      transaction_date: "",
      payment_method: "Cash",
      description: ""
    });

    setEditingFinance(null);
    setShowFinanceForm(false);
  }

  // Open finance form for editing
  function openEditFinanceForm(record) {
    setFinanceForm({
      farm_id: String(record.farm_id),
      transaction_type: record.transaction_type,
      category: record.category,
      amount: String(record.amount),
      transaction_date: record.transaction_date,
      payment_method: record.payment_method || "Cash",
      description: record.description || ""
    });

    setEditingFinance(record);
    setShowFinanceForm(true);
    setFinanceMessage("");
    setFinanceError("");
  }

  // Add or update a finance transaction
  async function handleFinanceSubmit(event) {
    event.preventDefault();
    setFinanceMessage("");
    setFinanceError("");

    const payload = {
      ...financeForm,
      farm_id: Number(financeForm.farm_id),
      amount: Number(financeForm.amount)
    };

    const isEditing = Boolean(editingFinance);

    try {
      const response = await fetch(
        isEditing
          ? `/api/finance/${editingFinance.id}`
          : "/api/finance",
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
        throw new Error(data.message || "Unable to save transaction");
      }

      setFinanceMessage(
        isEditing
          ? "Transaction updated successfully!"
          : "Transaction added successfully!"
      );

      resetFinanceForm();
      await loadFinance();
    } catch (err) {
      setFinanceError(err.message || "Something went wrong");
    }
  }

  // Delete a finance transaction
  async function deleteFinance(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    setFinanceMessage("");
    setFinanceError("");

    try {
      const response = await fetch(`/api/finance/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete transaction");
      }

      setFinanceMessage("Transaction deleted successfully!");
      await loadFinance();
    } catch (err) {
      setFinanceError(err.message || "Could not delete transaction");
    }
  }

// Load live dashboard statistics from the Cloudflare D1 API
// Load live dashboard statistics
async function loadDashboardStats() {
  setDashboardLoading(true);
  setDashboardError("");

  try {
    const response = await fetch("/api/dashboard/stats");
    const data = await response.json();

    if (!response.ok || !data.success || !data.stats) {
      throw new Error(
        data.message || "Unable to load dashboard statistics"
      );
    }

    setDashboardStats({
      total_farmland: Number(data.stats.total_farmland || 0),
      active_crops: Number(data.stats.active_crops || 0),
      total_water: Number(data.stats.total_water || 0),
      total_expenses: Number(data.stats.total_expenses || 0)
    });
  } catch (err) {
    setDashboardError(
      err.message || "Could not load dashboard statistics"
    );
  } finally {
    setDashboardLoading(false);
  }
}

// Load live crop records
async function loadDashboardCrops() {
  try {
    const response = await fetch("/api/crops");
    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Unable to load crops"
      );
    }

    setDashboardCrops(data.crops || []);
  } catch (err) {
    console.error("Dashboard crops error:", err);
  }
} 
  
useEffect(() => {
  if (activeMenu === "My Farms") {
    loadFarms();
  }

  if (activeMenu === "Crop Management") {
    loadFarms();
    loadCrops();
  }

  if (activeMenu === "Irrigation") {
    loadFarms();
    loadCrops();
    loadIrrigation();
  }
  if (activeMenu === "Inventory") {
    loadFarms();
    loadInventory();
  }
  if (activeMenu === "Finance") {
  loadFarms();
  loadFinance();
  } 
  if (activeMenu === "Weather") {
  loadWeather();
} 
if (activeMenu === "Dashboard") {
  loadDashboardStats();
  loadDashboardCrops();
  loadWeather();
  loadIrrigation();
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
  <Dashboard
    stats={dashboardStats}
    loading={dashboardLoading}
    error={dashboardError}
    crops={dashboardCrops}
    irrigationRecords={irrigationRecords}
    irrigationLoading={irrigationLoading}
    irrigationError={irrigationError}
    weatherData={weatherData}
    weatherLoading={weatherLoading}
    weatherError={weatherError}
  />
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

       
        {activeMenu === "Crop Management" && (
          <section className="farms-page">
            <div className="farms-heading">
              <div>
                <h2>Crop Management 🌾</h2>
                <p>Register, monitor and manage crops across your farms.</p>
              </div>

              <button
                className="primary-button"
                onClick={() => {
                  setCropForm({
                    farm_id: farms[0] ? String(farms[0].id) : "",
                    crop_name: "",
                    variety: "",
                    planting_date: "",
                    expected_harvest_date: "",
                    area_acres: "",
                    status: "Growing",
                    notes: ""
                  });
                  setEditingCrop(null);
                  setShowCropForm(true);
                  setCropMessage("");
                  setCropError("");
                }}
              >
                + Add New Crop
              </button>
            </div>

            <div className="farm-summary">
              <div className="farm-summary-card">
                <span>🌾</span>
                <div>
                  <small>Total Registered Crops</small>
                  <h3>{crops.length}</h3>
                </div>
              </div>

              <div className="farm-summary-card">
                <span>📐</span>
                <div>
                  <small>Total Cultivated Area</small>
                  <h3>
                    {crops.reduce(
                      (total, crop) =>
                        total + Number(crop.area_acres || 0),
                      0
                    ).toLocaleString()} Acres
                  </h3>
                </div>
              </div>
            </div>

            {cropMessage && (
              <div className="success-message">{cropMessage}</div>
            )}

            {cropError && (
              <div className="error-message">{cropError}</div>
            )}

            {showCropForm && (
              <div className="panel farm-form-panel">
                <div className="panel-heading">
                  <div>
                    <h3>{editingCrop ? "Edit Crop" : "Register a New Crop"}</h3>
                    <p>Enter the crop information below.</p>
                  </div>

                  <button
                    className="close-button"
                    type="button"
                    onClick={resetCropForm}
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleCropSubmit}>
                  <div className="farm-form-grid">
                    <label>
                      Select Farm *
                      <select
                        value={cropForm.farm_id}
                        onChange={(e) =>
                          setCropForm({
                            ...cropForm,
                            farm_id: e.target.value
                          })
                        }
                        required
                      >
                        <option value="">Choose a registered farm</option>
                        {farms.map((farm) => (
                          <option key={farm.id} value={farm.id}>
                            {farm.name} — {farm.location}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      Crop Name *
                      <input
                        type="text"
                        value={cropForm.crop_name}
                        onChange={(e) =>
                          setCropForm({
                            ...cropForm,
                            crop_name: e.target.value
                          })
                        }
                        placeholder="Example: Rice"
                        required
                      />
                    </label>

                    <label>
                      Crop Variety
                      <input
                        type="text"
                        value={cropForm.variety}
                        onChange={(e) =>
                          setCropForm({
                            ...cropForm,
                            variety: e.target.value
                          })
                        }
                        placeholder="Example: BPT 5204"
                      />
                    </label>

                    <label>
                      Cultivated Area (Acres) *
                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        value={cropForm.area_acres}
                        onChange={(e) =>
                          setCropForm({
                            ...cropForm,
                            area_acres: e.target.value
                          })
                        }
                        placeholder="Enter cultivated area"
                        required
                      />
                    </label>

                    <label>
                      Planting Date
                      <input
                        type="date"
                        value={cropForm.planting_date}
                        onChange={(e) =>
                          setCropForm({
                            ...cropForm,
                            planting_date: e.target.value
                          })
                        }
                      />
                    </label>

                    <label>
                      Expected Harvest Date
                      <input
                        type="date"
                        value={cropForm.expected_harvest_date}
                        onChange={(e) =>
                          setCropForm({
                            ...cropForm,
                            expected_harvest_date: e.target.value
                          })
                        }
                      />
                    </label>

                    <label>
                      Crop Status
                      <select
                        value={cropForm.status}
                        onChange={(e) =>
                          setCropForm({
                            ...cropForm,
                            status: e.target.value
                          })
                        }
                      >
                        <option value="Planned">Planned</option>
                        <option value="Growing">Growing</option>
                        <option value="Harvested">Harvested</option>
                      </select>
                    </label>

                    <label>
                      Additional Notes
                      <input
                        type="text"
                        value={cropForm.notes}
                        onChange={(e) =>
                          setCropForm({
                            ...cropForm,
                            notes: e.target.value
                          })
                        }
                        placeholder="Optional crop notes"
                      />
                    </label>
                  </div>

                  <div className="form-actions">
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={resetCropForm}
                    >
                      Cancel
                    </button>

                    <button className="primary-button" type="submit">
                      {editingCrop ? "Save Changes" : "Add Crop"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="panel farms-table-panel">
              <div className="panel-heading">
                <div>
                  <h3>Registered Crops</h3>
                  <p>Crop records retrieved from your database.</p>
                </div>

                <button
                  className="text-button"
                  type="button"
                  onClick={loadCrops}
                >
                  ↻ Refresh
                </button>
              </div>

              {cropLoading ? (
                <p className="farm-status">Loading crop records...</p>
              ) : crops.length === 0 ? (
                <div className="empty-farms">
                  <span>🌱</span>
                  <h3>No crops registered yet</h3>
                  <p>Click Add New Crop to register your first crop.</p>
                </div>
              ) : (
                <div className="table-scroll">
                  <table className="farms-table">
                    <thead>
                      <tr>
                        <th>Crop</th>
                        <th>Farm</th>
                        <th>Variety</th>
                        <th>Area</th>
                        <th>Planting Date</th>
                        <th>Harvest Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {crops.map((crop) => (
                        <tr key={crop.id}>
                          <td><strong>{crop.crop_name}</strong></td>
                          <td>{crop.farm_name}</td>
                          <td>{crop.variety || "—"}</td>
                          <td>{crop.area_acres} Acres</td>
                          <td>{crop.planting_date || "—"}</td>
                          <td>{crop.expected_harvest_date || "—"}</td>
                          <td>{crop.status || "Growing"}</td>
                          <td>
                            <div className="table-actions">
                              <button
                                className="edit-button"
                                type="button"
                                onClick={() => openEditCropForm(crop)}
                              >
                                Edit
                              </button>

                              <button
                                className="delete-button"
                                type="button"
                                onClick={() => deleteCrop(crop.id)}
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

        
        {activeMenu === "Irrigation" && (
          <section className="farms-page">
            <div className="farms-heading">
              <div>
                <h2>Irrigation Management 💧</h2>
                <p>Plan, monitor and manage water usage across your farms.</p>
              </div>

              <button
                className="primary-button"
                onClick={() => {
                  setIrrigationForm({
                    farm_id: farms[0] ? String(farms[0].id) : "",
                    crop_id: "",
                    irrigation_method: "Drip",
                    water_quantity_litres: "",
                    irrigation_date: "",
                    duration_minutes: "",
                    status: "Scheduled",
                    notes: ""
                  });
                  setEditingIrrigation(null);
                  setShowIrrigationForm(true);
                  setIrrigationMessage("");
                  setIrrigationError("");
                }}
              >
                + Add Irrigation
              </button>
            </div>

            <div className="farm-summary">
              <div className="farm-summary-card">
                <span>💧</span>
                <div>
                  <small>Total Irrigation Records</small>
                  <h3>{irrigationRecords.length}</h3>
                </div>
              </div>

              <div className="farm-summary-card">
                <span>🚿</span>
                <div>
                  <small>Total Water Used</small>
                  <h3>
                    {irrigationRecords
                      .reduce(
                        (total, record) =>
                          total + Number(record.water_quantity_litres || 0),
                        0
                      )
                      .toLocaleString()} L
                  </h3>
                </div>
              </div>
            </div>

            {irrigationMessage && (
              <div className="success-message">{irrigationMessage}</div>
            )}

            {irrigationError && (
              <div className="error-message">{irrigationError}</div>
            )}

            {showIrrigationForm && (
              <div className="panel farm-form-panel">
                <div className="panel-heading">
                  <div>
                    <h3>
                      {editingIrrigation
                        ? "Edit Irrigation Record"
                        : "Add Irrigation Record"}
                    </h3>
                    <p>Enter the irrigation details below.</p>
                  </div>

                  <button
                    className="close-button"
                    type="button"
                    onClick={resetIrrigationForm}
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleIrrigationSubmit}>
                  <div className="farm-form-grid">
                    <label>
                      Select Farm *
                      <select
                        value={irrigationForm.farm_id}
                        onChange={(e) =>
                          setIrrigationForm({
                            ...irrigationForm,
                            farm_id: e.target.value,
                            crop_id: ""
                          })
                        }
                        required
                      >
                        <option value="">Choose a farm</option>
                        {farms.map((farm) => (
                          <option key={farm.id} value={farm.id}>
                            {farm.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      Select Crop *
                      <select
                        value={irrigationForm.crop_id}
                        onChange={(e) =>
                          setIrrigationForm({
                            ...irrigationForm,
                            crop_id: e.target.value
                          })
                        }
                        required
                      >
                        <option value="">Choose a crop</option>
                        {crops
                          .filter(
                            (crop) =>
                              String(crop.farm_id) === irrigationForm.farm_id
                          )
                          .map((crop) => (
                            <option key={crop.id} value={crop.id}>
                              {crop.crop_name}
                            </option>
                          ))}
                      </select>
                    </label>

                    <label>
                      Irrigation Method *
                      <select
                        value={irrigationForm.irrigation_method}
                        onChange={(e) =>
                          setIrrigationForm({
                            ...irrigationForm,
                            irrigation_method: e.target.value
                          })
                        }
                        required
                      >
                        <option value="Drip">Drip Irrigation</option>
                        <option value="Sprinkler">Sprinkler</option>
                        <option value="Flood">Flood Irrigation</option>
                      </select>
                    </label>

                    <label>
                      Water Quantity (Litres) *
                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        value={irrigationForm.water_quantity_litres}
                        onChange={(e) =>
                          setIrrigationForm({
                            ...irrigationForm,
                            water_quantity_litres: e.target.value
                          })
                        }
                        placeholder="Enter water quantity"
                        required
                      />
                    </label>

                    <label>
                      Irrigation Date *
                      <input
                        type="date"
                        value={irrigationForm.irrigation_date}
                        onChange={(e) =>
                          setIrrigationForm({
                            ...irrigationForm,
                            irrigation_date: e.target.value
                          })
                        }
                        required
                      />
                    </label>

                    <label>
                      Duration (Minutes)
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={irrigationForm.duration_minutes}
                        onChange={(e) =>
                          setIrrigationForm({
                            ...irrigationForm,
                            duration_minutes: e.target.value
                          })
                        }
                        placeholder="Optional duration"
                      />
                    </label>

                    <label>
                      Irrigation Status
                      <select
                        value={irrigationForm.status}
                        onChange={(e) =>
                          setIrrigationForm({
                            ...irrigationForm,
                            status: e.target.value
                          })
                        }
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </label>

                    <label>
                      Additional Notes
                      <input
                        type="text"
                        value={irrigationForm.notes}
                        onChange={(e) =>
                          setIrrigationForm({
                            ...irrigationForm,
                            notes: e.target.value
                          })
                        }
                        placeholder="Optional notes"
                      />
                    </label>
                  </div>

                  <div className="form-actions">
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={resetIrrigationForm}
                    >
                      Cancel
                    </button>

                    <button className="primary-button" type="submit">
                      {editingIrrigation ? "Save Changes" : "Add Record"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="panel farms-table-panel">
              <div className="panel-heading">
                <div>
                  <h3>Irrigation Records</h3>
                  <p>Records retrieved from your database.</p>
                </div>

                <button
                  className="text-button"
                  type="button"
                  onClick={loadIrrigation}
                >
                  ↻ Refresh
                </button>
              </div>

              {irrigationLoading ? (
                <p className="farm-status">Loading irrigation records...</p>
              ) : irrigationRecords.length === 0 ? (
                <div className="empty-farms">
                  <span>💧</span>
                  <h3>No irrigation records yet</h3>
                  <p>Click Add Irrigation to create your first record.</p>
                </div>
              ) : (
                <div className="table-scroll">
                  <table className="farms-table">
                    <thead>
                      <tr>
                        <th>Farm</th>
                        <th>Crop</th>
                        <th>Method</th>
                        <th>Water Used</th>
                        <th>Date</th>
                        <th>Duration</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {irrigationRecords.map((record) => (
                        <tr key={record.id}>
                          <td>{record.farm_name}</td>
                          <td>{record.crop_name}</td>
                          <td>{record.irrigation_method}</td>
                          <td>
                            {Number(
                              record.water_quantity_litres
                            ).toLocaleString()} L
                          </td>
                          <td>{record.irrigation_date}</td>
                          <td>
                            {record.duration_minutes
                              ? `${record.duration_minutes} min`
                              : "—"}
                          </td>
                          <td>{record.status}</td>
                          <td>
                            <div className="table-actions">
                              <button
                                className="edit-button"
                                type="button"
                                onClick={() =>
                                  openEditIrrigationForm(record)
                                }
                              >
                                Edit
                              </button>

                              <button
                                className="delete-button"
                                type="button"
                                onClick={() =>
                                  deleteIrrigation(record.id)
                                }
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

        
        {activeMenu === "Inventory" && (
          <section className="farms-page">
            <div className="farms-heading">
              <div>
                <h2>Inventory Management 📦</h2>
                <p>Track seeds, fertilizers, equipment and other farm supplies.</p>
              </div>

              <button
                className="primary-button"
                onClick={() => {
                  setInventoryForm({
                    farm_id: farms[0] ? String(farms[0].id) : "",
                    item_name: "",
                    category: "Seeds",
                    quantity: "",
                    unit: "Kg",
                    purchase_date: "",
                    expiry_date: "",
                    cost: "",
                    supplier: "",
                    notes: ""
                  });
                  setEditingInventory(null);
                  setShowInventoryForm(true);
                  setInventoryMessage("");
                  setInventoryError("");
                }}
              >
                + Add Inventory
              </button>
            </div>

            <div className="farm-summary">
              <div className="farm-summary-card">
                <span>📦</span>
                <div>
                  <small>Total Inventory Items</small>
                  <h3>{inventoryItems.length}</h3>
                </div>
              </div>

              <div className="farm-summary-card">
                <span>💰</span>
                <div>
                  <small>Total Recorded Cost</small>
                  <h3>
                    ₹{inventoryItems.reduce(
                      (total, item) => total + Number(item.cost || 0),
                      0
                    ).toLocaleString("en-IN")}
                  </h3>
                </div>
              </div>
            </div>

            {inventoryMessage && (
              <div className="success-message">{inventoryMessage}</div>
            )}

            {inventoryError && (
              <div className="error-message">{inventoryError}</div>
            )}

            {showInventoryForm && (
              <div className="panel farm-form-panel">
                <div className="panel-heading">
                  <div>
                    <h3>
                      {editingInventory ? "Edit Inventory Item" : "Add Inventory Item"}
                    </h3>
                    <p>Enter the inventory details below.</p>
                  </div>

                  <button
                    className="close-button"
                    type="button"
                    onClick={resetInventoryForm}
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleInventorySubmit}>
                  <div className="farm-form-grid">
                    <label>
                      Select Farm *
                      <select
                        value={inventoryForm.farm_id}
                        onChange={(e) =>
                          setInventoryForm({
                            ...inventoryForm,
                            farm_id: e.target.value
                          })
                        }
                        required
                      >
                        <option value="">Choose a farm</option>
                        {farms.map((farm) => (
                          <option key={farm.id} value={farm.id}>
                            {farm.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      Item Name *
                      <input
                        type="text"
                        value={inventoryForm.item_name}
                        onChange={(e) =>
                          setInventoryForm({
                            ...inventoryForm,
                            item_name: e.target.value
                          })
                        }
                        placeholder="e.g. Rice Seeds"
                        required
                      />
                    </label>

                    <label>
                      Category *
                      <select
                        value={inventoryForm.category}
                        onChange={(e) =>
                          setInventoryForm({
                            ...inventoryForm,
                            category: e.target.value
                          })
                        }
                      >
                        <option value="Seeds">Seeds</option>
                        <option value="Fertilizers">Fertilizers</option>
                        <option value="Pesticides">Pesticides</option>
                        <option value="Equipment">Equipment</option>
                        <option value="Other">Other</option>
                      </select>
                    </label>

                    <label>
                      Quantity *
                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        value={inventoryForm.quantity}
                        onChange={(e) =>
                          setInventoryForm({
                            ...inventoryForm,
                            quantity: e.target.value
                          })
                        }
                        placeholder="Enter quantity"
                        required
                      />
                    </label>

                    <label>
                      Unit *
                      <select
                        value={inventoryForm.unit}
                        onChange={(e) =>
                          setInventoryForm({
                            ...inventoryForm,
                            unit: e.target.value
                          })
                        }
                      >
                        <option value="Kg">Kg</option>
                        <option value="Litres">Litres</option>
                        <option value="Pieces">Pieces</option>
                        <option value="Bags">Bags</option>
                        <option value="Units">Units</option>
                      </select>
                    </label>

                    <label>
                      Purchase Date
                      <input
                        type="date"
                        value={inventoryForm.purchase_date}
                        onChange={(e) =>
                          setInventoryForm({
                            ...inventoryForm,
                            purchase_date: e.target.value
                          })
                        }
                      />
                    </label>

                    <label>
                      Expiry Date
                      <input
                        type="date"
                        value={inventoryForm.expiry_date}
                        onChange={(e) =>
                          setInventoryForm({
                            ...inventoryForm,
                            expiry_date: e.target.value
                          })
                        }
                      />
                    </label>

                    <label>
                      Cost (₹)
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={inventoryForm.cost}
                        onChange={(e) =>
                          setInventoryForm({
                            ...inventoryForm,
                            cost: e.target.value
                          })
                        }
                        placeholder="Enter cost"
                      />
                    </label>

                    <label>
                      Supplier
                      <input
                        type="text"
                        value={inventoryForm.supplier}
                        onChange={(e) =>
                          setInventoryForm({
                            ...inventoryForm,
                            supplier: e.target.value
                          })
                        }
                        placeholder="Supplier name"
                      />
                    </label>

                    <label>
                      Additional Notes
                      <input
                        type="text"
                        value={inventoryForm.notes}
                        onChange={(e) =>
                          setInventoryForm({
                            ...inventoryForm,
                            notes: e.target.value
                          })
                        }
                        placeholder="Optional notes"
                      />
                    </label>
                  </div>

                  <div className="form-actions">
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={resetInventoryForm}
                    >
                      Cancel
                    </button>

                    <button className="primary-button" type="submit">
                      {editingInventory ? "Save Changes" : "Add Item"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="panel farms-table-panel">
              <div className="panel-heading">
                <div>
                  <h3>Inventory Records</h3>
                  <p>Manage your farm supplies and stock.</p>
                </div>

                <button
                  className="text-button"
                  type="button"
                  onClick={loadInventory}
                >
                  ↻ Refresh
                </button>
              </div>

              {inventoryLoading ? (
                <p className="farm-status">Loading inventory...</p>
              ) : inventoryItems.length === 0 ? (
                <div className="empty-farms">
                  <span>📦</span>
                  <h3>No inventory items yet</h3>
                  <p>Click Add Inventory to register your first item.</p>
                </div>
              ) : (
                <div className="table-scroll">
                  <table className="farms-table">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Farm</th>
                        <th>Category</th>
                        <th>Quantity</th>
                        <th>Purchase Date</th>
                        <th>Expiry Date</th>
                        <th>Cost</th>
                        <th>Supplier</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {inventoryItems.map((item) => (
                        <tr key={item.id}>
                          <td><strong>{item.item_name}</strong></td>
                          <td>{item.farm_name}</td>
                          <td>{item.category}</td>
                          <td>{item.quantity} {item.unit}</td>
                          <td>{item.purchase_date || "—"}</td>
                          <td>{item.expiry_date || "—"}</td>
                          <td>₹{Number(item.cost || 0).toLocaleString("en-IN")}</td>
                          <td>{item.supplier || "—"}</td>
                          <td>
                            <div className="table-actions">
                              <button
                                className="edit-button"
                                type="button"
                                onClick={() => openEditInventoryForm(item)}
                              >
                                Edit
                              </button>

                              <button
                                className="delete-button"
                                type="button"
                                onClick={() => deleteInventory(item.id)}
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

        
        {activeMenu === "Finance" && (
          <section className="farms-page">

            <div className="farms-heading">
              <div>
                <h2>Finance Management 💰</h2>
                <p>Track farm income, expenses and financial performance.</p>
              </div>

              <button
                className="primary-button"
                onClick={() => {
                  setFinanceForm({
                    farm_id: farms[0] ? String(farms[0].id) : "",
                    transaction_type: "Income",
                    category: "Crop Sales",
                    amount: "",
                    transaction_date: "",
                    payment_method: "Cash",
                    description: ""
                  });
                  setEditingFinance(null);
                  setShowFinanceForm(true);
                  setFinanceMessage("");
                  setFinanceError("");
                }}
              >
                + Add Transaction
              </button>
            </div>

            {/* Financial Summary */}
            <div className="farm-summary">

              <div className="farm-summary-card">
                <span>📈</span>
                <div>
                  <small>Total Income</small>
                  <h3>
                    ₹{financeTransactions
                      .filter(item => item.transaction_type === "Income")
                      .reduce((total, item) => total + Number(item.amount || 0), 0)
                      .toLocaleString("en-IN")}
                  </h3>
                </div>
              </div>

              <div className="farm-summary-card">
                <span>📉</span>
                <div>
                  <small>Total Expenses</small>
                  <h3>
                    ₹{financeTransactions
                      .filter(item => item.transaction_type === "Expense")
                      .reduce((total, item) => total + Number(item.amount || 0), 0)
                      .toLocaleString("en-IN")}
                  </h3>
                </div>
              </div>

              <div className="farm-summary-card">
                <span>💵</span>
                <div>
                  <small>Net Balance</small>
                  <h3>
                    ₹{(
                      financeTransactions
                        .filter(item => item.transaction_type === "Income")
                        .reduce((total, item) => total + Number(item.amount || 0), 0)
                      -
                      financeTransactions
                        .filter(item => item.transaction_type === "Expense")
                        .reduce((total, item) => total + Number(item.amount || 0), 0)
                    ).toLocaleString("en-IN")}
                  </h3>
                </div>
              </div>

            </div>

            {financeMessage && (
              <div className="success-message">{financeMessage}</div>
            )}

            {financeError && (
              <div className="error-message">{financeError}</div>
            )}

            {/* Add / Edit Transaction Form */}
            {showFinanceForm && (
              <div className="panel farm-form-panel">

                <div className="panel-heading">
                  <div>
                    <h3>
                      {editingFinance ? "Edit Transaction" : "Add Financial Transaction"}
                    </h3>
                    <p>Enter your farm income or expense details.</p>
                  </div>

                  <button
                    className="close-button"
                    type="button"
                    onClick={resetFinanceForm}
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleFinanceSubmit}>

                  <div className="farm-form-grid">

                    <label>
                      Select Farm *
                      <select
                        value={financeForm.farm_id}
                        onChange={e => setFinanceForm({
                          ...financeForm,
                          farm_id: e.target.value
                        })}
                        required
                      >
                        <option value="">Choose a farm</option>
                        {farms.map(farm => (
                          <option key={farm.id} value={farm.id}>
                            {farm.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      Transaction Type *
                      <select
                        value={financeForm.transaction_type}
                        onChange={e => setFinanceForm({
                          ...financeForm,
                          transaction_type: e.target.value,
                          category: e.target.value === "Income"
                            ? "Crop Sales"
                            : "Seeds"
                        })}
                        required
                      >
                        <option value="Income">Income</option>
                        <option value="Expense">Expense</option>
                      </select>
                    </label>

                    <label>
                      Category *
                      <select
                        value={financeForm.category}
                        onChange={e => setFinanceForm({
                          ...financeForm,
                          category: e.target.value
                        })}
                        required
                      >
                        {financeForm.transaction_type === "Income" ? (
                          <>
                            <option value="Crop Sales">Crop Sales</option>
                            <option value="Subsidy">Government Subsidy</option>
                            <option value="Other Income">Other Income</option>
                          </>
                        ) : (
                          <>
                            <option value="Seeds">Seeds</option>
                            <option value="Fertilizers">Fertilizers</option>
                            <option value="Pesticides">Pesticides</option>
                            <option value="Labour">Labour</option>
                            <option value="Equipment">Equipment</option>
                            <option value="Irrigation">Irrigation</option>
                            <option value="Transport">Transport</option>
                            <option value="Other Expense">Other Expense</option>
                          </>
                        )}
                      </select>
                    </label>

                    <label>
                      Amount (₹) *
                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        value={financeForm.amount}
                        onChange={e => setFinanceForm({
                          ...financeForm,
                          amount: e.target.value
                        })}
                        placeholder="Enter amount"
                        required
                      />
                    </label>

                    <label>
                      Transaction Date *
                      <input
                        type="date"
                        value={financeForm.transaction_date}
                        onChange={e => setFinanceForm({
                          ...financeForm,
                          transaction_date: e.target.value
                        })}
                        required
                      />
                    </label>

                    <label>
                      Payment Method
                      <select
                        value={financeForm.payment_method}
                        onChange={e => setFinanceForm({
                          ...financeForm,
                          payment_method: e.target.value
                        })}
                      >
                        <option value="Cash">Cash</option>
                        <option value="UPI">UPI</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Other">Other</option>
                      </select>
                    </label>

                    <label>
                      Description
                      <input
                        type="text"
                        value={financeForm.description}
                        onChange={e => setFinanceForm({
                          ...financeForm,
                          description: e.target.value
                        })}
                        placeholder="Optional details"
                      />
                    </label>

                  </div>

                  <div className="form-actions">
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={resetFinanceForm}
                    >
                      Cancel
                    </button>

                    <button className="primary-button" type="submit">
                      {editingFinance ? "Save Changes" : "Add Transaction"}
                    </button>
                  </div>

                </form>
              </div>
            )}

            {/* Transaction History */}
            <div className="panel farms-table-panel">

              <div className="panel-heading">
                <div>
                  <h3>Financial Transactions</h3>
                  <p>View and manage all recorded farm transactions.</p>
                </div>

                <button
                  className="text-button"
                  type="button"
                  onClick={loadFinance}
                >
                  ↻ Refresh
                </button>
              </div>

              {financeLoading ? (
                <p className="farm-status">Loading financial records...</p>
              ) : financeTransactions.length === 0 ? (
                <div className="empty-farms">
                  <span>💰</span>
                  <h3>No financial records yet</h3>
                  <p>
                    Click Add Transaction to record your first income or expense.
                  </p>
                </div>
              ) : (

                <div className="table-scroll">
                  <table className="farms-table">

                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Farm</th>
                        <th>Type</th>
                        <th>Category</th>
                        <th>Amount</th>
                        <th>Payment</th>
                        <th>Description</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {financeTransactions.map(record => (
                        <tr key={record.id}>
                          <td>{record.transaction_date}</td>
                          <td>{record.farm_name}</td>
                          <td>{record.transaction_type}</td>
                          <td>{record.category}</td>
                          <td>
                            ₹{Number(record.amount).toLocaleString("en-IN")}
                          </td>
                          <td>{record.payment_method || "—"}</td>
                          <td>{record.description || "—"}</td>

                          <td>
                            <div className="table-actions">

                              <button
                                className="edit-button"
                                type="button"
                                onClick={() => openEditFinanceForm(record)}
                              >
                                Edit
                              </button>

                              <button
                                className="delete-button"
                                type="button"
                                onClick={() => deleteFinance(record.id)}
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

                {activeMenu === "Weather" && (
          <section className="farms-page">
            <div className="farms-heading">
              <div>
                <h2>Weather Dashboard 🌦️</h2>
                <p>Live weather updates for Nizamabad, Telangana.</p>
              </div>

              <button className="primary-button" onClick={loadWeather}>
                ↻ Refresh Weather
              </button>
            </div>

            {weatherLoading && (
              <p className="farm-status">Loading live weather...</p>
            )}

            {weatherError && (
              <div className="error-message">{weatherError}</div>
            )}

            {weatherData && !weatherLoading && (
              <>
                <div className="farm-summary">
                  <div className="farm-summary-card">
                    <span>🌡️</span>
                    <div>
                      <small>Temperature</small>
                      <h3>{weatherData.current.temperature_2m}°C</h3>
                    </div>
                  </div>

                  <div className="farm-summary-card">
                    <span>💧</span>
                    <div>
                      <small>Humidity</small>
                      <h3>{weatherData.current.relative_humidity_2m}%</h3>
                    </div>
                  </div>

                  <div className="farm-summary-card">
                    <span>🌡️</span>
                    <div>
                      <small>Feels Like</small>
                      <h3>{weatherData.current.apparent_temperature}°C</h3>
                    </div>
                  </div>

                  <div className="farm-summary-card">
                    <span>🌬️</span>
                    <div>
                      <small>Wind Speed</small>
                      <h3>{weatherData.current.wind_speed_10m} km/h</h3>
                    </div>
                  </div>

                  <div className="farm-summary-card">
                    <span>🌧️</span>
                    <div>
                      <small>Rainfall</small>
                      <h3>{weatherData.current.rain} mm</h3>
                    </div>
                  </div>
                </div>

                <div className="panel farms-table-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>7-Day Weather Forecast</h3>
                      <p>Daily temperature and rain probability</p>
                    </div>
                  </div>

                  <div className="table-scroll">
                    <table className="farms-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Maximum</th>
                          <th>Minimum</th>
                          <th>Rain Probability</th>
                        </tr>
                      </thead>

                      <tbody>
                        {weatherData.daily.time.map((date, index) => (
                          <tr key={date}>
                            <td>{date}</td>
                            <td>
                              {weatherData.daily.temperature_2m_max[index]}°C
                            </td>
                            <td>
                              {weatherData.daily.temperature_2m_min[index]}°C
                            </td>
                            <td>
                              {weatherData.daily.precipitation_probability_max[index]}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </section>
        )}
        
       {!["Dashboard", "My Farms", "Crop Management", "Irrigation", "Inventory", "Finance", "Weather"].includes(activeMenu) && (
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

function Dashboard({
  stats,
  loading,
  error,
  crops,
  irrigationRecords,
  irrigationLoading,
  irrigationError,
  weatherData,
  weatherLoading,
  weatherError
}) { 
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

      {error && <div className="error-message">{error}</div>}

<section className="stats-grid">

  <StatCard
    icon="🌳"
    title="Total Farmland"
    value={
      loading
        ? "Loading..."
        : `${stats.total_farmland.toLocaleString()} Acres`
    }
    note="From registered farms"
  />

  <StatCard
    icon="🌾"
    title="Active Crops"
    value={
      loading
        ? "Loading..."
        : stats.active_crops.toLocaleString()
    }
    note="Crops currently growing"
  />

  <StatCard
    icon="💧"
    title="Water Usage"
    value={
      loading
        ? "Loading..."
        : `${stats.total_water.toLocaleString()} L`
    }
    note="Recorded irrigation total"
  />

  <StatCard
    icon="💰"
    title="Total Expenses"
    value={
      loading
        ? "Loading..."
        : `₹${stats.total_expenses.toLocaleString("en-IN")}`
    }
    note="Recorded expense transactions"
  />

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
  {crops && crops.length > 0 ? (
    crops.map((crop) => (
      <Crop
        key={crop.id}
        name={crop.crop_name}
        area={`${Number(crop.area_acres || 0).toLocaleString()} Acres`}
        status={crop.status || "Unknown"}
        progress="—"
      />
    ))
  ) : (
    <p>No crops registered yet.</p>
   )}
</div>
</div>

        
<div className="panel weather-panel">
  <div className="panel-heading">
    <div>
      <h3>Weather Today</h3>
      <p>{weatherData?.location || "Farm weather overview"}</p>
    </div>
    <span>☀️</span>
  </div>

  {weatherLoading ? (
    <p>Loading weather...</p>
  ) : weatherError ? (
    <p className="error-message">{weatherError}</p>
  ) : weatherData?.current ? (
    <>
      <div className="weather-temperature">
        {weatherData.current.temperature_2m}°C
      </div>

      <p className="weather-description">
        Current farm conditions
      </p>

      <div className="weather-details">
        <div>
          <span>💧 Humidity</span>
          <strong>
            {weatherData.current.relative_humidity_2m}%
          </strong>
        </div>

        <div>
          <span>🌬 Wind</span>
          <strong>
            {weatherData.current.wind_speed_10m} km/h
          </strong>
        </div>

        <div>
          <span>🌧 Rain chance</span>
          <strong>
            {weatherData.daily?.precipitation_probability_max?.[0] ?? "—"}%
          </strong>
        </div>
      </div>
    </>
  ) : (
    <p>Weather data is currently unavailable.</p>
  )}
</div>

      </section>

      
<section className="panel activity-panel">
  <div className="panel-heading">
    <div>
      <h3>Recent Farm Activities</h3>
      <p>Latest recorded irrigation activities</p>
    </div>
  </div>

  {irrigationLoading ? (
    <p>Loading recent activities...</p>
  ) : irrigationError ? (
    <p className="error-message">{irrigationError}</p>
  ) : irrigationRecords && irrigationRecords.length > 0 ? (
    irrigationRecords.slice(0, 5).map((record) => (
      <div className="activity-row" key={record.id}>
        <span className="activity-icon">💧</span>
        <div>
          <strong>
            Irrigation completed — {record.crop_name || "Crop"}
          </strong>
          <small>
            {record.farm_name || "Farm"} ·{" "}
            {record.water_quantity_litres || 0} L
          </small>
        </div>
        <span className="activity-status">Recorded</span>
      </div>
    ))
  ) : (
    <p>No recent farm activities recorded yet.</p>
  )}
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
  const hasProgress =
    typeof progress === "string" && progress.endsWith("%");

  return (
    <div className="crop-row">
      <div className="crop-information">
        <strong>{name}</strong>
        <small>{area}</small>
      </div>

      <div className="crop-progress">
        {hasProgress ? (
          <>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: progress }}
              />
            </div>
            <small>{progress}</small>
          </>
        ) : (
          <small>Progress not available</small>
        )}
      </div>

      <span className="crop-status">{status}</span>
    </div>
  );
}

export default App; 
