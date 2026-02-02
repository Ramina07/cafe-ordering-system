require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();

// ====== MIDDLEWARE ======
app.use(cors());
app.use(express.json());

// ====== CONNECT TO MONGO ======
async function connectDB() {
  try {
    if (!process.env.MONGO_URI) {
      console.error("MONGO_URI is missing in .env");
      process.exit(1);
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  }
}
connectDB();

// ====== HELPERS ======
function getUserId(req) {
  const auth = req.headers.authorization || "";
  if (auth.startsWith("Bearer ")) return auth.slice(7).trim(); // token = userId
  if (req.headers.userid) return String(req.headers.userid);
  return "user123";
}

// ====== SCHEMAS ======
const menuSchema = new mongoose.Schema({
  name: String,
  price: Number,
  category: String,
  image: String,
});

const orderSchema = new mongoose.Schema({
  userId: String,

  items: [
    {
      _id: String,
      name: String,
      price: Number,
      qty: Number,
    },
  ],

  totalPrice: { type: Number, default: 0 },

  delivery: {
    address: { type: String, default: "" },
    lat: { type: Number, default: null },
    lng: { type: Number, default: null },
  },

  paymentMethod: { type: String, default: "cash" }, // cash | card
  comment: { type: String, default: "" },

  status: { type: String, default: "Pending" },
  createdAt: { type: Date, default: Date.now },
});

const ingredientSchema = new mongoose.Schema({
  name: String,
  quantity: Number,
});

const userSchema = new mongoose.Schema({
  username: String,
  email: String,
  password: String, // plaintext для учебного проекта
});

// ====== MODELS ======
const Menu = mongoose.model("Menu", menuSchema);
const Order = mongoose.model("Order", orderSchema);
const Ingredient = mongoose.model("Ingredient", ingredientSchema);
const User = mongoose.model("User", userSchema);

// ====== API ROUTES ======

// -------- Menu --------
app.get("/api/menu", async (req, res) => {
  try {
    const menu = await Menu.find();
    res.json(menu);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch menu" });
  }
});

// -------- Orders --------
app.get("/api/orders", async (req, res) => {
  try {
    const userId = getUserId(req);
    const orders = await Order.find({ userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch orders" });
  }
});

app.post("/api/orders", async (req, res) => {
  try {
    const userId = getUserId(req);

    const items = Array.isArray(req.body.items) ? req.body.items : [];
    const totalPrice =
      typeof req.body.totalPrice === "number"
        ? req.body.totalPrice
        : items.reduce(
            (sum, i) =>
              sum + (Number(i.price) || 0) * (Number(i.qty) || 0),
            0
          );

    const newOrder = new Order({
      userId,
      items,
      totalPrice,
      delivery: req.body.delivery || { address: "", lat: null, lng: null },
      paymentMethod: req.body.paymentMethod || "cash",
      comment: req.body.comment || "",
      status: "Pending",
    });

    await newOrder.save();
    res.status(201).json(newOrder);
  } catch (err) {
    res.status(400).json({ message: "Failed to create order" });
  }
});

// delete order (только свой заказ)
app.delete("/api/orders/:id", async (req, res) => {
  try {
    const userId = getUserId(req);
    const orderId = req.params.id;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (String(order.userId) !== String(userId)) {
      return res.status(403).json({ message: "You can delete only your orders" });
    }

    await Order.findByIdAndDelete(orderId);
    res.json({ message: "Order deleted" });
  } catch (err) {
    res.status(400).json({ message: "Failed to delete order" });
  }
});

// -------- Ingredients --------
app.get("/api/ingredients", async (req, res) => {
  try {
    const ingredients = await Ingredient.find();
    res.json(ingredients);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch ingredients" });
  }
});

app.patch("/api/ingredients/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;

    const ingredient = await Ingredient.findById(id);
    if (!ingredient) return res.status(404).json({ message: "Not found" });

    const add = Number(amount) || 0;
    ingredient.quantity = (Number(ingredient.quantity) || 0) + add;

    // чтобы не уходило в минус (логично)
    if (ingredient.quantity < 0) ingredient.quantity = 0;

    await ingredient.save();
    res.json(ingredient);
  } catch (err) {
    res.status(400).json({ message: "Failed to update ingredient" });
  }
});

// -------- Auth --------
app.post("/api/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already used" });

    const user = new User({ username, email, password });
    await user.save();

    res.status(201).json({
      token: String(user._id),
      userId: String(user._id),
      username: user.username,
    });
  } catch (err) {
    res.status(400).json({ message: "Failed to register" });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, password });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    res.json({
      token: String(user._id),
      userId: String(user._id),
      username: user.username,
    });
  } catch (err) {
    res.status(500).json({ message: "Login failed" });
  }
});

// -------- Stats --------
app.get("/api/stats", async (req, res) => {
  try {
    const orders = await Order.find();

    // если есть totalPrice — используем его, иначе считаем по items
    const totalRevenue = orders.reduce((sum, o) => {
      if (typeof o.totalPrice === "number") return sum + o.totalPrice;
      const itemsSum = (o.items || []).reduce(
        (s, i) => s + (Number(i.price) || 0) * (Number(i.qty) || 0),
        0
      );
      return sum + itemsSum;
    }, 0);

    const totalOrders = orders.length;
    const avgOrder = totalOrders ? totalRevenue / totalOrders : 0;

    res.json({ totalRevenue, totalOrders, avgOrder });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch stats" });
  }
});

// ====== FRONTEND STATIC ======
const frontendPath = path.join(__dirname, "../frontend");
app.use(express.static(frontendPath));

// корень
app.get("/", (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

// отдаём html файлы напрямую
app.get("/:htmlFile", (req, res, next) => {
  const htmlFile = req.params.htmlFile;
  if (htmlFile.endsWith(".html")) {
    return res.sendFile(path.join(frontendPath, htmlFile));
  }
  next();
});

// fallback
app.get(/^\/.*$/, (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

// ====== START SERVER ======
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
