# Cafe Ordering System

This project is a full-stack web application for a cafe ordering system.  
It allows users to browse the menu, add items to a cart, place orders, and view order history.  
The application also includes basic admin functionality such as ingredient management and sales statistics.

---

## Project Purpose

The goal of this project is to demonstrate:
- Client–server interaction
- REST API design
- MongoDB database integration
- Basic authentication
- CRUD operations
- Full-stack application structure

This project was developed for educational purposes.

---

## Main Features

### User Features
- User registration and login
- View cafe menu with images
- Add items to cart
- Remove items from cart
- Place orders with delivery information
- View order history
- Delete orders

### Admin / Staff Features
- View ingredients list
- Increase or decrease ingredient quantity
- View statistics:
  - Total revenue
  - Total number of orders
  - Average order value

---

## Technologies Used

### Frontend
- HTML
- CSS (Tailwind CSS)
- JavaScript (Vanilla)
- Fetch API
- LocalStorage

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- dotenv
- CORS

---

## Project Structure

cafe-ordering-system/
├── backend/
│ ├── server.js
│ ├── seedMenu.js
│ ├── package.json
│ └── .env
│
├── frontend/
│ ├── index.html
│ ├── cart.html
│ ├── orders.html
│ ├── admin.html
│ ├── script.js
│ └── styles.css
│
└── README.md

yaml
Копировать код

---

## Setup Instructions

### 1. Install dependencies
```bash
cd backend
npm install
2. Configure environment variables
Create a .env file inside the backend folder:

env
Копировать код
MONGO_URI=your_mongodb_connection_string
PORT=3000
3. Seed menu data
bash
Копировать код
node seedMenu.js
This command inserts menu items with images into MongoDB.

4. Run the server
bash
Копировать код
node server.js
Server will start on:

arduino
Копировать код
http://localhost:3000
5. Open the application
Open a browser and go to:

arduino
Копировать код
http://localhost:3000
API Endpoints
Authentication
POST /api/register

POST /api/login

Menu
GET /api/menu

Orders
GET /api/orders

POST /api/orders

DELETE /api/orders/:id

Ingredients
GET /api/ingredients

PATCH /api/ingredients/:id

Statistics
GET /api/stats

Notes
Authentication uses a simplified token system (user ID).

Passwords are stored in plain text for educational purposes.

The project is not intended for production use.

Conclusion
This project demonstrates a complete full-stack workflow including frontend, backend, and database interaction.
It provides a clear example of how a real-world cafe ordering system can be implemented using modern web technologies.
