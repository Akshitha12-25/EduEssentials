require("dotenv").config();

const { connectDB } = require("./config/db");
const { app } = require("./app");

const port = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB();
    app.listen(port, () => {
      // eslint-disable-next-line no-console
      console.log(`API listening on http://localhost:${port}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

start();

