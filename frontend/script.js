// ================== GLOBAL VARIABLES ==================
let cart = JSON.parse(localStorage.getItem("cart") || "[]");
let menuItems = [];
let userToken = localStorage.getItem("token") || null;

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}


// ================== MENU ==================
async function fetchCoffees() {
    // Replace with your backend endpoint
    const response = await fetch("http://localhost:3000/api/menu");
    menuItems = await response.json();
    
    const list = document.getElementById("coffee-list");
    list.innerHTML = "";

    menuItems.forEach(item => {
        const card = document.createElement("div");
        card.className = "bg-white rounded-2xl shadow p-5 flex flex-col";

        card.innerHTML = `
            <img src="${item.image || 'https://via.placeholder.com/300'}" class="rounded-xl mb-4 h-40 object-cover">
            <h4 class="font-bold text-lg">${item.name}</h4>
            <p class="text-gray-500 text-sm mb-2">${item.category}</p>
            <div class="flex justify-between items-center mt-auto">
                <span class="font-bold">$${item.price}</span>
               <button onclick="addToCartById('${item._id}')" class="bg-secondary px-3 py-1 rounded-lg text-white hover:bg-amber-600">Add</button>

            </div>
        `;
        list.appendChild(card);
    });
}

// ================== CART ==================
function addToCart(item) {
  const found = cart.find(c => c._id === item._id);
  if (found) found.qty++;
  else cart.push({ ...item, qty: 1 });

  saveCart();
  renderCart();
}
function addToCartById(id) {
  const item = menuItems.find(m => m._id === id);
  if (!item) return;
  addToCart(item);
}
function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  renderCart();
}

function renderCart() {
  const cartList = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");

  if (!cartList || !totalEl) return;

  cartList.innerHTML = "";

  let total = 0;

  cart.forEach((item, index) => {
    total += item.price * item.qty;

    const li = document.createElement("li");
    li.className = "flex justify-between items-center py-2 border-b";

    li.innerHTML = `
      <div>
        <p class="font-semibold">${item.name}</p>
        <p class="text-sm text-gray-500">$${item.price} x ${item.qty}</p>
      </div>
      <button class="text-red-500 font-bold" onclick="removeFromCart(${index})">×</button>
    `;

    cartList.appendChild(li);
  });

  totalEl.textContent = `$${total.toFixed(2)}`;

  saveCart();
}


async function checkout() {
  if (cart.length === 0) { alert("Cart is empty"); return; }

  const userToken = localStorage.getItem("token");
  if (!userToken) { alert("Please login first"); return; }

  const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  const delivery = JSON.parse(localStorage.getItem("delivery") || '{"address":"","lat":null,"lng":null}');
  const paymentMethod = localStorage.getItem("paymentMethod") || "cash";
  const comment = localStorage.getItem("comment") || "";

  const res = await fetch("http://localhost:3000/api/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + userToken
    },
    body: JSON.stringify({
      items: cart,
      totalPrice,
      delivery,
      paymentMethod,
      comment
    })
  });

  if (res.ok) {
    alert("Order placed!");
    cart = [];
    localStorage.removeItem("cart");
    renderCart();
    window.location = "order.html";
  } else {
    const err = await res.json().catch(()=>({}));
    alert(err.message || "Error placing order");
  }
}


// ================== ORDERS ==================
async function fetchOrders() {
    userToken = localStorage.getItem("token") || null;

    if(!userToken){ document.getElementById("orders-container").innerHTML="<p>Please login first</p>"; return; }
    const res = await fetch("http://localhost:3000/api/orders", {headers:{"Authorization":"Bearer "+userToken}});
    const orders = await res.json();
    const container = document.getElementById("orders-container");
    container.innerHTML = "";
    if(orders.length===0) container.innerHTML="<p class='text-gray-400'>No orders yet</p>";
    orders.forEach(o=>{
        container.innerHTML += `
        <div class="bg-white rounded-xl shadow p-4">
            <p class="font-semibold">Order #${o._id}</p>
            <p class="text-gray-500 text-sm">Status: ${o.status}</p>
            <ul class="mt-2 list-disc list-inside">
                ${o.items.map(i=>`<li>${i.name} x${i.qty} - $${(i.price*i.qty).toFixed(2)}</li>`).join("")}
            </ul>

            <button
  class="mt-3 text-red-600 font-semibold hover:underline"
  onclick="deleteOrder('${o._id}')">
  Delete order
</button>

        </div>`;
    });
}

// ================== INVENTORY ==================
async function fetchIngredients() {
    const res = await fetch("http://localhost:3000/api/ingredients", {headers:{Authorization:"Bearer "+userToken}});
    const ingredients = await res.json();
    const tbody = document.getElementById("ingredients-list");
    tbody.innerHTML="";
    ingredients.forEach(i=>{
        tbody.innerHTML+=`
        <tr class="border-b">
            <td class="py-2">${i.name}</td>
            <td class="py-2">${i.quantity}</td>
            <td class="py-2 text-right">
                <button onclick='updateIngredient("${i._id}",1)' class="bg-green-500 text-white px-2 rounded hover:bg-green-600">+</button>
                <button onclick='updateIngredient("${i._id}",-1)' class="bg-red-500 text-white px-2 rounded hover:bg-red-600">-</button>
            </td>
        </tr>`;
    });
}

async function updateIngredient(id,amount){
    const res = await fetch("http://localhost:3000/api/ingredients/"+id,{method:"PATCH",
        headers:{"Content-Type":"application/json","Authorization":"Bearer "+userToken},
        body:JSON.stringify({amount})
    });
    if(res.ok) fetchIngredients();
}

// ================== COFFEE DETAILS ==================
async function fetchCoffeeDetails() {
    const coffeeName = document.getElementById("coffee-name");
    const coffeeDesc = document.getElementById("coffee-description");
    // Load details from backend, placeholder for now
    coffeeName.textContent="Cappuccino";
    coffeeDesc.textContent="Espresso with steamed milk and foam";
}
function addIngredient(){ alert("Ingredient added (demo)"); }
function removeIngredient(){ alert("Ingredient removed (demo)"); }

// ================== AUTH ==================
function toggleAuth(mode){
    const username = document.getElementById("username");
    const btnLogin = document.getElementById("btn-login");
    const btnRegister = document.getElementById("btn-register");
    if(mode==="login"){ username.classList.add("hidden"); btnLogin.classList.add("border-b-2","border-amber-700"); btnRegister.classList.remove("border-b-2"); }
    else { username.classList.remove("hidden"); btnRegister.classList.add("border-b-2","border-amber-700"); btnLogin.classList.remove("border-b-2"); }
}

async function handleAuth(e) {
  e.preventDefault();

  const isRegister = !document.getElementById("username").classList.contains("hidden");
  const mode = isRegister ? "register" : "login";

  const data = {
    email: document.getElementById("email").value,
    password: document.getElementById("password").value
  };

  if (isRegister) {
    data.username = document.getElementById("username").value;
  }

  const res = await fetch(`http://localhost:3000/api/${mode}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  const result = await res.json();

  if (res.ok) {
    // 🔐 сохраняем И token, И userId
    localStorage.setItem("token", result.token);
    localStorage.setItem("userId", result.userId);

    alert(`${mode} successful!`);
    window.location = "index.html";
  } else {
    alert(result.message || "Error");
  }
}


async function deleteOrder(orderId) {
  if (!confirm("Delete this order?")) return;

  const token = localStorage.getItem("token");

  const res = await fetch(`http://localhost:3000/api/orders/${orderId}`, {
    method: "DELETE",
    headers: {
      "Authorization": "Bearer " + token
    }
  });

  if (res.ok) {
    alert("Order deleted");
    fetchOrders(); // перезагрузить список заказов
  } else {
    alert("Error deleting order");
  }
}


// ================== STATS ==================
async function loadStats(){
    const res = await fetch("http://localhost:3000/api/stats",{headers:{Authorization:"Bearer "+userToken}});
    const data = await res.json();
    document.getElementById("total-revenue").textContent = `$${data.totalRevenue.toFixed(2)}`;
    document.getElementById("total-orders").textContent = data.totalOrders;
    document.getElementById("avg-order").textContent = `$${data.avgOrder.toFixed(2)}`;
}
document.addEventListener("DOMContentLoaded", () => {
  console.log("✅ script loaded:", window.location.pathname);

  // MENU PAGE
  if (document.getElementById("coffee-list")) {
    console.log("✅ menu page detected -> fetching menu...");
    fetchCoffees();
  }

  // CART PAGE
  if (document.getElementById("cart-items")) {
    console.log("✅ cart page detected -> rendering cart...");
    renderCart();
  }

  // ORDERS PAGE
  if (document.getElementById("orders-container")) {
    console.log("✅ orders page detected -> fetching orders...");
    fetchOrders();
  }

  // INGREDIENTS PAGE
  if (document.getElementById("ingredients-list")) {
    console.log("✅ ingredients page detected -> fetching ingredients...");
    fetchIngredients();
  }

  // STATS PAGE
  if (document.getElementById("total-revenue")) {
    console.log("✅ stats page detected -> loading stats...");
    loadStats();
  }
});
