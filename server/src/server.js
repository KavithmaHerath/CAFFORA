import dotenv from "dotenv";
import app from "./app.js";

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;

const server = app.listen(PORT, () => {
  console.log("------------------------------------");
  console.log("       BREWHUB BACKEND SERVER");
  console.log("------------------------------------");
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
  console.log(`API: http://localhost:${PORT}/api`);
  console.log("------------------------------------");
});

// Handle unexpected server errors.
server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use.`);
  } else {
    console.error("Server error:", error);
  }

  process.exit(1);
});

// Close the server gracefully.
function shutdown() {
  console.log("\nShutting down BrewHub server...");

  server.close(() => {
    console.log("Server stopped.");
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);