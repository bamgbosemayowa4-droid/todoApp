require("dotenv").config();

const { createApp } = require("./app");
const { connectToDatabase } = require("./config/db");
const logger = require("./config/logger");

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await connectToDatabase(process.env.MONGODB_URI);

    const app = createApp();
    app.listen(PORT, () => {
      logger.info(`Server listening on port ${PORT}`);
    });
  } catch (error) {
    logger.error("Failed to start server", { message: error.message });
    process.exit(1);
  }
}

startServer();
