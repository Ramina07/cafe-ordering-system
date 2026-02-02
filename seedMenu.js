const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const mongoose = require("mongoose");

const menuSchema = new mongoose.Schema({
  name: String,
  price: Number,
  category: String,
  image: String,
});

const Menu = mongoose.model("Menu", menuSchema);

const menuData = [
  { 
    name: "Cappuccino", 
    price: 3.5, 
    category: "Coffee", 
    image: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80" 
  },
  
  { 
    name: "Espresso", 
    price: 2.2, 
    category: "Coffee", 
    image: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=600&q=80" 
  },
  
  
  { 
    name: "Mocha", 
    price: 4.5, 
    category: "Coffee", 
    image: "https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?auto=format&fit=crop&w=800&q=80"
  },
  { 
    name: "Matcha Latte", 
    price: 4.7, 
    category: "Tea", 
    image: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=600&q=80" 
  },
  { 
    name: "Black Tea", 
    price: 2.0, 
    category: "Tea", 
    image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80" 
  },
  { 
    name: "Croissant", 
    price: 3.0, 
    category: "Bakery", 
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80" 
  },
  { 
    name: "Chocolate Muffin", 
    price: 3.3, 
    category: "Bakery", 
    image: "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?auto=format&fit=crop&w=600&q=80" 
  },
  { 
    name: "Cheesecake", 
    price: 5.2, 
    category: "Dessert", 
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=80" 
  },
  { 
    name: "Latte", 
    price: 4.0, 
    category: "Coffee", 
    image: "images/latte.jpg"
  },
  { 
    name: "Americano", 
    price: 2.8, 
    category: "Coffee", 
    image: "https://images.unsplash.com/photo-1551033406-611cf9a28f67?auto=format&fit=crop&w=800&q=80" 
  },
  { 
    name: "Flat White", 
    price: 4.2, 
    category: "Coffee", 
    image: "https://images.unsplash.com/photo-1570968015861-ad41f4bc1ad0?auto=format&fit=crop&w=800&q=80"
  },
  { 
    name: "Tiramisu", 
    price: 5.9, 
    category: "Dessert", 
    image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80" 
  }
];
async function run() {
  console.log("MONGO_URI =", process.env.MONGO_URI ? "✅ exists" : "❌ missing");

  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ connected to mongo");

  const del = await Menu.deleteMany({});
  console.log("🗑️ deleted:", del.deletedCount);

  const inserted = await Menu.insertMany(menuData);
  console.log("✅ inserted:", inserted.length);

  await mongoose.disconnect();
  console.log("✅ done");
}

run().catch((e) => {
  console.error("❌ seed failed:", e);
  process.exit(1);
});
