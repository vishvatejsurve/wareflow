<div align="center">

# 📦 Wareflow

**Full-stack inventory management: products, stock movements and purchase orders in one place.**

![Java](https://img.shields.io/badge/Java-21-orange?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1-6DB33F?logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-database-4479A1?logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-black?logo=jsonwebtokens)

[Screenshots](#-screenshots) • [Features](#-features) • [Getting Started](#-getting-started) • [API](#-api-overview)

<img src="docs/screenshots/purchase-orders.png" alt="Purchase orders screen" width="900">

</div>

---

## 📸 Screenshots

*Screens are shown with demo data.*

| Products | Inventory |
|:---:|:---:|
| <img src="docs/screenshots/products.png" alt="Products" width="450"> | <img src="docs/screenshots/inventory.png" alt="Inventory" width="450"> |
| **Receiving a purchase order** | **Suppliers** |
| <img src="docs/screenshots/purchase-order-details.png" alt="Purchase order details" width="450"> | <img src="docs/screenshots/suppliers.png" alt="Suppliers" width="450"> |
| **Dashboard** | **Login** |
| <img src="docs/screenshots/dashboard.png" alt="Dashboard" width="450"> | <img src="docs/screenshots/login.png" alt="Login" width="450"> |

## ✨ Features

- **Products:** create, edit, delete and search, with SKU, price, stock and reorder level
- **Inventory:** stock in, stock out, adjustments and transaction history
- **Stock alerts:** In Stock, Low Stock and Out of Stock labels
- **Purchase orders:** create drafts, place them, and receive items partially or fully
- **Suppliers:** REST API for supplier records, plus a management screen
- **Security:** JWT authentication, BCrypt password hashing and role-based access
- **Reliability:** request validation, centralized exception handling and row locking during stock updates

## 🔄 Purchase Order Workflow

```mermaid
stateDiagram-v2
    direction LR
    [*] --> DRAFT: Create
    DRAFT --> PLACED: Place
    PLACED --> PARTIALLY_RECEIVED: Receive some
    PLACED --> RECEIVED: Receive all
    PARTIALLY_RECEIVED --> RECEIVED: Receive rest
    RECEIVED --> [*]
```

Receiving items updates product stock and records an inventory transaction.

## 🛠 Tech Stack

| Layer | Technologies |
|---|---|
| Backend | Java 21, Spring Boot, Spring Security, Spring Data JPA, MapStruct, Lombok |
| Frontend | React, React Router, Axios, Tailwind CSS, Lucide icons, Vite |
| Database | MySQL |
| Testing | JUnit, Mockito |

## 🚀 Getting Started

**Prerequisites:** Java 21, MySQL, Node.js and npm.

```bash
git clone https://github.com/vishvatejsurve/Wareflow.git
cd Wareflow
```

**1. Create the database**

```sql
CREATE DATABASE warehouse;
```

**2. Set environment variables** (the app connects as `root` on `localhost:3306` by default)

```bash
export DB_Password="your-mysql-password"
export JWT_SECRET="$(openssl rand -base64 32)"
```

**3. Run the backend** from the project root (port 8080)

```bash
sh mvnw spring-boot:run       # Windows: mvnw.cmd spring-boot:run
```

**4. Run the frontend** in a second terminal

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## 🔌 API Overview

All endpoints except `/api/auth/**` need an `Authorization: Bearer <token>` header. Tokens last one hour.

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login` |
| Products | `/api/products`, `/api/products/search` (name, `/sku`, `/supplier`, `/price`) |
| Suppliers | `/api/suppliers` |
| Inventory | `/api/inventory/in`, `/out`, `/adjust/{productId}`, `/history/{productId}` |
| Purchase Orders | `/api/purchase-orders`, `/{id}/place`, `/{id}/receive` |

## 👥 Roles

| Action | ADMIN | MANAGER | STAFF |
|---|:---:|:---:|:---:|
| View products, suppliers, orders | ✅ | ✅ | ✅ |
| Stock in / out, receive orders | ✅ | ✅ | ✅ |
| Create products, suppliers, orders | ✅ | ✅ | ❌ |
| Adjust stock, place orders | ✅ | ✅ | ❌ |
| Delete products and suppliers | ✅ | ❌ | ❌ |

New registrations get the STAFF role.

## 📁 Project Structure

```
Wareflow/
├── src/          # Spring Boot backend
├── frontend/     # React app
└── pom.xml
```

## 🗺 Roadmap

- Connect the Dashboard and Suppliers screens to live backend data
- Restrict product updates to ADMIN and MANAGER

## 👤 Author

**Vishvatej Surve** · [GitHub](https://github.com/vishvatejsurve)
