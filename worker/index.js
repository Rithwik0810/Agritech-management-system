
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
