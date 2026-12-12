
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Backend health check
    if (url.pathname === "/api/health") {
      return Response.json({
        success: true,
        message: "AgriTech backend is running!",
        application: "AgriTech Management System",
        version: "1.0.0"
      });
    }

    // Handle unknown API routes
    if (url.pathname.startsWith("/api/")) {
      return Response.json(
        {
          success: false,
          message: "API endpoint not found"
        },
        { status: 404 }
      );
    }

    // Serve the React frontend
    return env.ASSETS.fetch(request);
  }
};
