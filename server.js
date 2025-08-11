const app = require("./app");
const connectDB = require("./config/db.config");

const startServer = async () => {
  const PORT = process.env.PORT;

  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start the server", error);
  }
};

startServer();
