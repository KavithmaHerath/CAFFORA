# ☕ CAFFORA – Smart Coffee Shop Management Platform

<p align="center">
  <img src="./Caffora_home.png" alt="CAFFORA" width="100%">
</p>

## 📌 Overview

CAFFORA is a web-based coffee shop management system developed to simplify and manage daily coffee shop operations. It provides a centralized platform for managing products, customers, orders, staff, and inventory.

The system offers role-based access to support different responsibilities within the coffee shop.

## ✨ Core Features

- **User Management:** Registration, login, and user account management.
- **Product Management:** Manage coffee products and categories.
- **Order Management:** Handle customer orders and order details.
- **Inventory Management:** Track products and available stock.
- **Staff Management:** Manage coffee shop employees.
- **Role-Based Access:** Separate dashboards and permissions for different user roles.

## 🛠️ Technologies

- **Frontend:** React
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Authentication:** JSON Web Token (JWT)
- **Tools:** Git and GitHub

## 👥 User Roles

| Role          | Main Functions                                       |
| ------------- | ---------------------------------------------------- |
| Administrator | Manage users, products, staff, and system operations |
| Cashier       | Handle customer orders and sales                     |
| Barista       | Manage and process drink orders                      |
| Customer      | Browse products and place orders                     |

## 📂 Project Structure

```text
CAFFORA/
│
├── client/
│   ├── public/
│   ├── src/
│   └── package.json
│
├── server/
│   ├── src/
│   ├── .env.example
│   └── package.json
│
├── database/
│
├── Caffora.png
├── .gitignore
└── README.md
```

## ⚙️ Installation & Execution

**1. Clone the repository**

```bash
git clone YOUR_REPOSITORY_URL
```

**2. Navigate to the project directory**

```bash
cd CAFFORA
```

**3. Install frontend dependencies**

```bash
cd client
npm install
```

**4. Install backend dependencies**

```bash
cd ../server
npm install
```

**5. Configure environment variables**

Create a `.env` file inside the `server` directory using `.env.example` as a reference.

Configure the required database and application settings.

**6. Run the application**

Start the backend:

```bash
cd server
npm run dev
```

Start the frontend in a separate terminal:

```bash
cd client
npm run dev
```

## 👩‍💻 Author

**Kavithma Herath**

CAFFORA – Smart Coffee Shop Management Platform
