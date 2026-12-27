
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    const json = (data, status = 200) =>
      Response.json(data, { status });

    // Backend health check
    if (path === "/api/health" && method === "GET") {
      return json({
        success: true,
        message: "AgriTech backend is running!",
        database: "Connected through D1 binding"
      });
    }

    // List all farms
    if (path === "/api/farms" && method === "GET") {
      const result = await env.DB.prepare(
        "SELECT * FROM farms ORDER BY id DESC"
      ).all();

      return json({
        success: true,
        farms: result.results
      });
    }

    // Create a farm
    if (path === "/api/farms" && method === "POST") {
      let body;

      try {
        body = await request.json();
      } catch {
        return json({ success: false, message: "Invalid JSON" }, 400);
      }

      const { name, location, area_acres, soil_type } = body;

      if (
        typeof name !== "string" || !name.trim() ||
        typeof location !== "string" || !location.trim() ||
        area_acres === undefined ||
        !Number.isFinite(Number(area_acres)) ||
        Number(area_acres) <= 0
      ) {
        return json({
          success: false,
          message: "Valid name, location and positive farm area are required"
        }, 400);
      }

      const result = await env.DB.prepare(
        `INSERT INTO farms (name, location, area_acres, soil_type)
         VALUES (?, ?, ?, ?)`
      ).bind(
        name.trim(),
        location.trim(),
        Number(area_acres),
        typeof soil_type === "string" ? soil_type.trim() : null
      ).run();

      return json({
        success: true,
        message: "Farm created successfully",
        id: result.meta.last_row_id
      }, 201);
    }

    // Find, update or delete a farm by ID
    const match = path.match(/^\/api\/farms\/(\d+)$/);

    if (match) {
      const id = Number(match[1]);

      if (method === "GET") {
        const farm = await env.DB.prepare(
          "SELECT * FROM farms WHERE id = ?"
        ).bind(id).first();

        if (!farm) {
          return json({ success: false, message: "Farm not found" }, 404);
        }

        return json({ success: true, farm });
      }

      if (method === "PUT") {
        let body;

        try {
          body = await request.json();
        } catch {
          return json({ success: false, message: "Invalid JSON" }, 400);
        }

        const { name, location, area_acres, soil_type } = body;

        if (
          typeof name !== "string" || !name.trim() ||
          typeof location !== "string" || !location.trim() ||
          area_acres === undefined ||
          !Number.isFinite(Number(area_acres)) ||
          Number(area_acres) <= 0
        ) {
          return json({
            success: false,
            message: "Valid name, location and positive farm area are required"
          }, 400);
        }

        const result = await env.DB.prepare(
          `UPDATE farms
           SET name = ?, location = ?, area_acres = ?, soil_type = ?
           WHERE id = ?`
        ).bind(
          name.trim(),
          location.trim(),
          Number(area_acres),
          typeof soil_type === "string" ? soil_type.trim() : null,
          id
        ).run();

        if (result.meta.changes === 0) {
          return json({ success: false, message: "Farm not found" }, 404);
        }

        return json({ success: true, message: "Farm updated successfully" });
      }

      if (method === "DELETE") {
        const result = await env.DB.prepare(
          "DELETE FROM farms WHERE id = ?"
        ).bind(id).run();

        if (result.meta.changes === 0) {
          return json({ success: false, message: "Farm not found" }, 404);
        }

        return json({ success: true, message: "Farm deleted successfully" });
      }
    }

    
    // ==================================
    // CROP MANAGEMENT API
    // ==================================

    // List all crops
    if (path === "/api/crops" && method === "GET") {
      const result = await env.DB.prepare(`
        SELECT crops.*, farms.name AS farm_name
        FROM crops
        JOIN farms ON crops.farm_id = farms.id
        ORDER BY crops.id DESC
      `).all();

      return json({
        success: true,
        crops: result.results
      });
    }

    // Create a crop
    if (path === "/api/crops" && method === "POST") {
      let body;

      try {
        body = await request.json();
      } catch {
        return json({ success: false, message: "Invalid JSON" }, 400);
      }

      const {
        farm_id,
        crop_name,
        variety,
        planting_date,
        expected_harvest_date,
        area_acres,
        status,
        notes
      } = body;

      if (
        !Number.isInteger(Number(farm_id)) ||
        Number(farm_id) <= 0 ||
        typeof crop_name !== "string" ||
        !crop_name.trim() ||
        !Number.isFinite(Number(area_acres)) ||
        Number(area_acres) <= 0
      ) {
        return json({
          success: false,
          message: "Valid farm, crop name and positive area are required"
        }, 400);
      }

      const farm = await env.DB.prepare(
        "SELECT id FROM farms WHERE id = ?"
      ).bind(Number(farm_id)).first();

      if (!farm) {
        return json({
          success: false,
          message: "Selected farm does not exist"
        }, 400);
      }

      const result = await env.DB.prepare(`
        INSERT INTO crops (
          farm_id, crop_name, variety, planting_date,
          expected_harvest_date, area_acres, status, notes
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        Number(farm_id),
        crop_name.trim(),
        variety || null,
        planting_date || null,
        expected_harvest_date || null,
        Number(area_acres),
        status || "Growing",
        notes || null
      ).run();

      return json({
        success: true,
        message: "Crop created successfully",
        id: result.meta.last_row_id
      }, 201);
    }

    // Find, update or delete a crop by ID
    const cropMatch = path.match(/^\/api\/crops\/(\d+)$/);

    if (cropMatch) {
      const id = Number(cropMatch[1]);

      if (method === "GET") {
        const crop = await env.DB.prepare(`
          SELECT crops.*, farms.name AS farm_name
          FROM crops
          JOIN farms ON crops.farm_id = farms.id
          WHERE crops.id = ?
        `).bind(id).first();

        if (!crop) {
          return json({ success: false, message: "Crop not found" }, 404);
        }

        return json({ success: true, crop });
      }

      if (method === "PUT") {
        let body;

        try {
          body = await request.json();
        } catch {
          return json({ success: false, message: "Invalid JSON" }, 400);
        }

        const {
          farm_id,
          crop_name,
          variety,
          planting_date,
          expected_harvest_date,
          area_acres,
          status,
          notes
        } = body;

        if (
          !Number.isInteger(Number(farm_id)) ||
          Number(farm_id) <= 0 ||
          typeof crop_name !== "string" ||
          !crop_name.trim() ||
          !Number.isFinite(Number(area_acres)) ||
          Number(area_acres) <= 0
        ) {
          return json({
            success: false,
            message: "Valid farm, crop name and positive area are required"
          }, 400);
        }

        const result = await env.DB.prepare(`
          UPDATE crops
          SET farm_id = ?, crop_name = ?, variety = ?,
              planting_date = ?, expected_harvest_date = ?,
              area_acres = ?, status = ?, notes = ?
          WHERE id = ?
        `).bind(
          Number(farm_id),
          crop_name.trim(),
          variety || null,
          planting_date || null,
          expected_harvest_date || null,
          Number(area_acres),
          status || "Growing",
          notes || null,
          id
        ).run();

        if (result.meta.changes === 0) {
          return json({ success: false, message: "Crop not found" }, 404);
        }

        return json({
          success: true,
          message: "Crop updated successfully"
        });
      }

      if (method === "DELETE") {
        const result = await env.DB.prepare(
          "DELETE FROM crops WHERE id = ?"
        ).bind(id).run();

        if (result.meta.changes === 0) {
          return json({ success: false, message: "Crop not found" }, 404);
        }

        return json({
          success: true,
          message: "Crop deleted successfully"
        });
      }
    }

    
    // ==================================
    // IRRIGATION MANAGEMENT API
    // ==================================

    // List all irrigation records
    if (path === "/api/irrigation" && method === "GET") {
      const result = await env.DB.prepare(`
        SELECT irrigation.*,
               farms.name AS farm_name,
               crops.crop_name AS crop_name
        FROM irrigation
        JOIN farms ON irrigation.farm_id = farms.id
        JOIN crops ON irrigation.crop_id = crops.id
        ORDER BY irrigation.id DESC
      `).all();

      return json({
        success: true,
        irrigation: result.results
      });
    }

    // Create an irrigation record
    if (path === "/api/irrigation" && method === "POST") {
      let body;

      try {
        body = await request.json();
      } catch {
        return json({ success: false, message: "Invalid JSON" }, 400);
      }

      const {
        farm_id,
        crop_id,
        irrigation_method,
        water_quantity_litres,
        irrigation_date,
        duration_minutes,
        status,
        notes
      } = body;

      if (
        !Number.isInteger(Number(farm_id)) ||
        Number(farm_id) <= 0 ||
        !Number.isInteger(Number(crop_id)) ||
        Number(crop_id) <= 0 ||
        typeof irrigation_method !== "string" ||
        !irrigation_method.trim() ||
        !Number.isFinite(Number(water_quantity_litres)) ||
        Number(water_quantity_litres) <= 0 ||
        typeof irrigation_date !== "string" ||
        !irrigation_date.trim() ||
        (duration_minutes !== "" &&
          duration_minutes != null &&
          (!Number.isFinite(Number(duration_minutes)) ||
           Number(duration_minutes) <= 0))
      ) {
        return json({
          success: false,
          message: "Please provide valid farm, crop, method, water quantity and date"
        }, 400);
      }

      const crop = await env.DB.prepare(
        "SELECT id FROM crops WHERE id = ? AND farm_id = ?"
      ).bind(Number(crop_id), Number(farm_id)).first();

      if (!crop) {
        return json({
          success: false,
          message: "Selected crop does not belong to the selected farm"
        }, 400);
      }

      const result = await env.DB.prepare(`
        INSERT INTO irrigation (
          farm_id, crop_id, irrigation_method,
          water_quantity_litres, irrigation_date,
          duration_minutes, status, notes
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        Number(farm_id),
        Number(crop_id),
        irrigation_method.trim(),
        Number(water_quantity_litres),
        irrigation_date,
        duration_minutes ? Number(duration_minutes) : null,
        status || "Scheduled",
        notes || null
      ).run();

      return json({
        success: true,
        message: "Irrigation record created successfully",
        id: result.meta.last_row_id
      }, 201);
    }

    // Find, update or delete an irrigation record
    const irrigationMatch = path.match(/^\/api\/irrigation\/(\d+)$/);

    if (irrigationMatch) {
      const id = Number(irrigationMatch[1]);

      if (method === "GET") {
        const record = await env.DB.prepare(`
          SELECT irrigation.*,
                 farms.name AS farm_name,
                 crops.crop_name AS crop_name
          FROM irrigation
          JOIN farms ON irrigation.farm_id = farms.id
          JOIN crops ON irrigation.crop_id = crops.id
          WHERE irrigation.id = ?
        `).bind(id).first();

        if (!record) {
          return json({
            success: false,
            message: "Irrigation record not found"
          }, 404);
        }

        return json({ success: true, record });
      }

      if (method === "PUT") {
        let body;

        try {
          body = await request.json();
        } catch {
          return json({ success: false, message: "Invalid JSON" }, 400);
        }

        const {
          farm_id,
          crop_id,
          irrigation_method,
          water_quantity_litres,
          irrigation_date,
          duration_minutes,
          status,
          notes
        } = body;

        if (
          !Number.isInteger(Number(farm_id)) ||
          Number(farm_id) <= 0 ||
          !Number.isInteger(Number(crop_id)) ||
          Number(crop_id) <= 0 ||
          typeof irrigation_method !== "string" ||
          !irrigation_method.trim() ||
          !Number.isFinite(Number(water_quantity_litres)) ||
          Number(water_quantity_litres) <= 0 ||
          typeof irrigation_date !== "string" ||
          !irrigation_date.trim() ||
          (duration_minutes !== "" &&
            duration_minutes != null &&
            (!Number.isFinite(Number(duration_minutes)) ||
             Number(duration_minutes) <= 0))
        ) {
          return json({
            success: false,
            message: "Please provide valid irrigation details"
          }, 400);
        }

        const crop = await env.DB.prepare(
          "SELECT id FROM crops WHERE id = ? AND farm_id = ?"
        ).bind(Number(crop_id), Number(farm_id)).first();

        if (!crop) {
          return json({
            success: false,
            message: "Selected crop does not belong to the selected farm"
          }, 400);
        }

        const result = await env.DB.prepare(`
          UPDATE irrigation
          SET farm_id = ?,
              crop_id = ?,
              irrigation_method = ?,
              water_quantity_litres = ?,
              irrigation_date = ?,
              duration_minutes = ?,
              status = ?,
              notes = ?
          WHERE id = ?
        `).bind(
          Number(farm_id),
          Number(crop_id),
          irrigation_method.trim(),
          Number(water_quantity_litres),
          irrigation_date,
          duration_minutes ? Number(duration_minutes) : null,
          status || "Scheduled",
          notes || null,
          id
        ).run();

        if (result.meta.changes === 0) {
          return json({
            success: false,
            message: "Irrigation record not found"
          }, 404);
        }

        return json({
          success: true,
          message: "Irrigation record updated successfully"
        });
      }

      if (method === "DELETE") {
        const result = await env.DB.prepare(
          "DELETE FROM irrigation WHERE id = ?"
        ).bind(id).run();

        if (result.meta.changes === 0) {
          return json({
            success: false,
            message: "Irrigation record not found"
          }, 404);
        }

        return json({
          success: true,
          message: "Irrigation record deleted successfully"
        });
      }
    }


    
    // ==================================
    // INVENTORY MANAGEMENT API
    // ==================================

    // List all inventory records
    if (path === "/api/inventory" && method === "GET") {
      const result = await env.DB.prepare(`
        SELECT inventory.*, farms.name AS farm_name
        FROM inventory
        JOIN farms ON inventory.farm_id = farms.id
        ORDER BY inventory.id DESC
      `).all();

      return json({
        success: true,
        inventory: result.results
      });
    }

    // Create an inventory record
    if (path === "/api/inventory" && method === "POST") {
      let body;

      try {
        body = await request.json();
      } catch {
        return json({ success: false, message: "Invalid JSON" }, 400);
      }

      const {
        farm_id, item_name, category, quantity, unit,
        purchase_date, expiry_date, cost, supplier, notes
      } = body;

      if (
        !Number.isInteger(Number(farm_id)) ||
        Number(farm_id) <= 0 ||
        typeof item_name !== "string" || !item_name.trim() ||
        typeof category !== "string" || !category.trim() ||
        !Number.isFinite(Number(quantity)) ||
        Number(quantity) <= 0 ||
        typeof unit !== "string" || !unit.trim() ||
        (cost !== "" && cost != null &&
          (!Number.isFinite(Number(cost)) || Number(cost) < 0))
      ) {
        return json({
          success: false,
          message: "Valid farm, item, category, quantity and unit are required"
        }, 400);
      }

      const farm = await env.DB.prepare(
        "SELECT id FROM farms WHERE id = ?"
      ).bind(Number(farm_id)).first();

      if (!farm) {
        return json({
          success: false,
          message: "Selected farm does not exist"
        }, 400);
      }

      const result = await env.DB.prepare(`
        INSERT INTO inventory (
          farm_id, item_name, category, quantity, unit,
          purchase_date, expiry_date, cost, supplier, notes
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        Number(farm_id),
        item_name.trim(),
        category.trim(),
        Number(quantity),
        unit.trim(),
        purchase_date || null,
        expiry_date || null,
        cost === "" || cost == null ? 0 : Number(cost),
        supplier || null,
        notes || null
      ).run();

      return json({
        success: true,
        message: "Inventory item created successfully",
        id: result.meta.last_row_id
      }, 201);
    }

    // Find, update or delete an inventory item
    const inventoryMatch = path.match(/^\/api\/inventory\/(\d+)$/);

    if (inventoryMatch) {
      const id = Number(inventoryMatch[1]);

      if (method === "GET") {
        const item = await env.DB.prepare(`
          SELECT inventory.*, farms.name AS farm_name
          FROM inventory
          JOIN farms ON inventory.farm_id = farms.id
          WHERE inventory.id = ?
        `).bind(id).first();

        if (!item) {
          return json({
            success: false,
            message: "Inventory item not found"
          }, 404);
        }

        return json({ success: true, item });
      }

      if (method === "PUT") {
        let body;

        try {
          body = await request.json();
        } catch {
          return json({ success: false, message: "Invalid JSON" }, 400);
        }

        const {
          farm_id, item_name, category, quantity, unit,
          purchase_date, expiry_date, cost, supplier, notes
        } = body;

        if (
          !Number.isInteger(Number(farm_id)) ||
          Number(farm_id) <= 0 ||
          typeof item_name !== "string" || !item_name.trim() ||
          typeof category !== "string" || !category.trim() ||
          !Number.isFinite(Number(quantity)) ||
          Number(quantity) <= 0 ||
          typeof unit !== "string" || !unit.trim() ||
          (cost !== "" && cost != null &&
            (!Number.isFinite(Number(cost)) || Number(cost) < 0))
        ) {
          return json({
            success: false,
            message: "Please provide valid inventory details"
          }, 400);
        }

        const farm = await env.DB.prepare(
          "SELECT id FROM farms WHERE id = ?"
        ).bind(Number(farm_id)).first();

        if (!farm) {
          return json({
            success: false,
            message: "Selected farm does not exist"
          }, 400);
        }

        const result = await env.DB.prepare(`
          UPDATE inventory
          SET farm_id = ?, item_name = ?, category = ?,
              quantity = ?, unit = ?, purchase_date = ?,
              expiry_date = ?, cost = ?, supplier = ?, notes = ?
          WHERE id = ?
        `).bind(
          Number(farm_id),
          item_name.trim(),
          category.trim(),
          Number(quantity),
          unit.trim(),
          purchase_date || null,
          expiry_date || null,
          cost === "" || cost == null ? 0 : Number(cost),
          supplier || null,
          notes || null,
          id
        ).run();

        if (result.meta.changes === 0) {
          return json({
            success: false,
            message: "Inventory item not found"
          }, 404);
        }

        return json({
          success: true,
          message: "Inventory item updated successfully"
        });
      }

      if (method === "DELETE") {
        const result = await env.DB.prepare(
          "DELETE FROM inventory WHERE id = ?"
        ).bind(id).run();

        if (result.meta.changes === 0) {
          return json({
            success: false,
            message: "Inventory item not found"
          }, 404);
        }

        return json({
          success: true,
          message: "Inventory item deleted successfully"
        });
      }
    }


    
    // Finance Management API

    if (path === "/api/finance" && method === "GET") {
      const result = await env.DB.prepare(`
        SELECT finance.*, farms.name AS farm_name
        FROM finance
        JOIN farms ON finance.farm_id = farms.id
        ORDER BY finance.transaction_date DESC, finance.id DESC
      `).all();

      return json({
        success: true,
        transactions: result.results
      });
    }

    if (path === "/api/finance" && method === "POST") {
      let body;

      try {
        body = await request.json();
      } catch {
        return json({ success: false, message: "Invalid JSON" }, 400);
      }

      const {
        farm_id, transaction_type, category,
        amount, transaction_date, payment_method, description
      } = body;

      if (
        !Number.isInteger(Number(farm_id)) ||
        Number(farm_id) <= 0 ||
        !["Income", "Expense"].includes(transaction_type) ||
        typeof category !== "string" || !category.trim() ||
        !Number.isFinite(Number(amount)) || Number(amount) <= 0 ||
        typeof transaction_date !== "string" || !transaction_date.trim()
      ) {
        return json({
          success: false,
          message: "Please provide valid transaction details"
        }, 400);
      }

      const farm = await env.DB.prepare(
        "SELECT id FROM farms WHERE id = ?"
      ).bind(Number(farm_id)).first();

      if (!farm) {
        return json({
          success: false,
          message: "Selected farm does not exist"
        }, 400);
      }

      const result = await env.DB.prepare(`
        INSERT INTO finance (
          farm_id, transaction_type, category,
          amount, transaction_date, payment_method, description
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
        Number(farm_id),
        transaction_type,
        category.trim(),
        Number(amount),
        transaction_date,
        payment_method || null,
        description || null
      ).run();

      return json({
        success: true,
        message: "Finance transaction created successfully",
        id: result.meta.last_row_id
      }, 201);
    }

    // Find, update or delete a finance transaction
    const financeMatch = path.match(/^\/api\/finance\/(\d+)$/);

    if (financeMatch) {
      const id = Number(financeMatch[1]);

      if (method === "GET") {
        const transaction = await env.DB.prepare(`
          SELECT finance.*, farms.name AS farm_name
          FROM finance
          JOIN farms ON finance.farm_id = farms.id
          WHERE finance.id = ?
        `).bind(id).first();

        if (!transaction) {
          return json({
            success: false,
            message: "Transaction not found"
          }, 404);
        }

        return json({
          success: true,
          transaction
        });
      }

      if (method === "PUT") {
        let body;

        try {
          body = await request.json();
        } catch {
          return json({ success: false, message: "Invalid JSON" }, 400);
        }

        const {
          farm_id, transaction_type, category,
          amount, transaction_date, payment_method, description
        } = body;

        if (
          !Number.isInteger(Number(farm_id)) ||
          Number(farm_id) <= 0 ||
          !["Income", "Expense"].includes(transaction_type) ||
          typeof category !== "string" || !category.trim() ||
          !Number.isFinite(Number(amount)) || Number(amount) <= 0 ||
          typeof transaction_date !== "string" || !transaction_date.trim()
        ) {
          return json({
            success: false,
            message: "Please provide valid transaction details"
          }, 400);
        }

        const farm = await env.DB.prepare(
          "SELECT id FROM farms WHERE id = ?"
        ).bind(Number(farm_id)).first();

        if (!farm) {
          return json({
            success: false,
            message: "Selected farm does not exist"
          }, 400);
        }

        const result = await env.DB.prepare(`
          UPDATE finance
          SET farm_id = ?, transaction_type = ?, category = ?,
              amount = ?, transaction_date = ?,
              payment_method = ?, description = ?
          WHERE id = ?
        `).bind(
          Number(farm_id),
          transaction_type,
          category.trim(),
          Number(amount),
          transaction_date,
          payment_method || null,
          description || null,
          id
        ).run();

        if (result.meta.changes === 0) {
          return json({
            success: false,
            message: "Transaction not found"
          }, 404);
        }

        return json({
          success: true,
          message: "Finance transaction updated successfully"
        });
      }

      if (method === "DELETE") {
        const result = await env.DB.prepare(
          "DELETE FROM finance WHERE id = ?"
        ).bind(id).run();

        if (result.meta.changes === 0) {
          return json({
            success: false,
            message: "Transaction not found"
          }, 404);
        }

        return json({
          success: true,
          message: "Finance transaction deleted successfully"
        });
      }
    }

 // Weather API
if (path === "/api/weather" && method === "GET") {
  try {
    const latitude = 18.6725;
    const longitude = 78.0941;

    const weatherUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=7`;

    const response = await fetch(weatherUrl);
    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { success: false, message: "Unable to fetch weather data" },
        { status: 502 }
      );
    }

    return Response.json({
      success: true,
      location: "Nizamabad, Telangana",
      current: data.current,
      daily: data.daily
    });
  } catch (error) {
    return Response.json(
      { success: false, message: "Weather service unavailable" },
      { status: 500 }
    );
  }
}

    
// ==================================
// DASHBOARD STATISTICS API
// ==================================

if (path === "/api/dashboard/stats" && method === "GET") {
  const [farms, crops, irrigation, finance] = await Promise.all([
    env.DB.prepare(`
      SELECT COALESCE(SUM(area_acres), 0) AS total_farmland
      FROM farms
    `).first(),

    env.DB.prepare(`
      SELECT COUNT(*) AS active_crops
      FROM crops
      WHERE LOWER(status) = 'growing'
    `).first(),

    env.DB.prepare(`
      SELECT COALESCE(SUM(water_quantity_litres), 0) AS total_water
      FROM irrigation
    `).first(),

    env.DB.prepare(`
      SELECT COALESCE(SUM(amount), 0) AS total_expenses
      FROM finance
      WHERE transaction_type = 'Expense'
    `).first()
  ]);

  return json({
    success: true,
    stats: {
      total_farmland: Number(farms.total_farmland),
      active_crops: Number(crops.active_crops),
      total_water: Number(irrigation.total_water),
      total_expenses: Number(finance.total_expenses)
    }
  });
}

    
    // Unknown API routes
    if (path.startsWith("/api/")) {
      return json({
        success: false,
        message: "API endpoint not found"
      }, 404);
    }

    // Serve the React website
    return env.ASSETS.fetch(request);
  }
};
