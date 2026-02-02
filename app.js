const express = require("express");
const path = require("path");
const cors = require("cors");

const app = express();

// ====== Middleware ======
app.use(cors());
app.use(express.json());

// ====== API ======
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/coffees", require("./routes/coffeeRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/ingredients", require("./routes/ingredientRoutes"));
app.use("/api/stats", require("./routes/statsRoutes"));

// ====== Frontend ======
const frontendPath = path.join(__dirname, "../frontend");

// Статика: css, js, изображения
app.use(express.static(frontendPath));

// Любой GET к *.html отдаёт соответствующий файл
app.get("/*.html", (req, res) => {
  const fileName = path.basename(req.path);
  res.sendFile(path.join(frontendPath, fileName));
});

// Корень сайта `/` — отдаём index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

// Любой другой маршрут отдаёт index.html (для SPA)
app.get("*", (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

module.exports = app;
