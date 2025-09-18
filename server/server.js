const express = require("express");
const app = express();
const cors = require("cors");
const morgan = require("morgan");
require("dotenv").config();

const routerData = require("./routes/routerData");
const authRoutes = require("./routes/authRoutes");
const officerRoutes = require("./routes/officerRoutes");
const errorHandler = require("./middleware/errorHandler");

app.use(cors({ origin: "http://localhost:5173" }));
app.use(morgan("dev"))
app.use(express.json());

app.use("/api", routerData);
app.use("/api/auth", authRoutes);
app.use("/api/officers", officerRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`✅ Server is running on port ${PORT}`);
});
