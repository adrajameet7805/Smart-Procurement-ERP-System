<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&height=200&section=header&text=Smart%20Procurement%20ERP&fontSize=42&animation=fadeIn" alt="Smart Procurement ERP Header">
</p>

<p align="center">
  <a href="#">
    <img src="https://readme-typing-svg.demolab.com/?font=Inter&weight=500&size=20&pause=1000&color=339933&center=true&vCenter=true&width=600&height=50&lines=Enterprise+Procurement,+Reimagined;Role-Based+Vendor+Network+Management;RFQ+%E2%86%92+Quotation+%E2%86%92+Approval+%E2%86%92+PO,+End+to+End" alt="Typing SVG">
  </a>
</p>

<p align="center">
  Created and maintained by **Meet Adraja**
</p>

<p align="center">
  <img src="https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square" alt="License: MIT">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white&style=flat-square" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-blue?logo=typescript&logoColor=white&style=flat-square" alt="TypeScript">
  <img src="https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white&style=flat-square" alt="Node.js & Express">
  <img src="https://img.shields.io/badge/Database-MySQL-4479A1?logo=mysql&logoColor=white&style=flat-square" alt="MySQL">
  <img src="https://img.shields.io/badge/ORM-Prisma-2D3748?logo=prisma&logoColor=white&style=flat-square" alt="Prisma">
  <img src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white&style=flat-square" alt="Vite">
</p>

<p align="center">
  <img src="https://img.shields.io/github/last-commit/adrajameet7805/Smart-Procurement-ERP-System?style=flat-square" alt="Last Commit">
  <img src="https://img.shields.io/github/issues/adrajameet7805/Smart-Procurement-ERP-System?style=flat-square" alt="Issues">
  <img src="https://img.shields.io/github/stars/adrajameet7805/Smart-Procurement-ERP-System?style=flat-square" alt="Stars">
  <img src="https://img.shields.io/github/forks/adrajameet7805/Smart-Procurement-ERP-System?style=flat-square" alt="Forks">
  <img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square" alt="PRs Welcome">
  <img src="https://img.shields.io/badge/Made%20by-Meet%20Adraja-blueviolet?style=flat-square" alt="Made by Meet Adraja">
</p>

<details>
<summary>📋 <b>Table of Contents</b></summary>

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Architecture Diagram](#%EF%B8%8F-architecture-diagram)
- [Screenshots / Demo](#-screenshots--demo)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Role-Based Access Matrix](#%EF%B8%8F-role-based-access-matrix)
- [Contributing](#-contributing)
- [License](#-license)

</details>

## 📖 Overview

Smart Procurement ERP System is a full-stack enterprise procurement platform covering vendor management, RFQ creation, quotation comparison, multi-level approvals, purchase orders, invoices, and document vaults. It solves the complex workflow of organizational purchasing by ensuring proper role-based delegation and data visibility.

The system is uniquely tailored around its **Vendor Network Classification** (Officer and Manager tiers), allowing hierarchical visibility. It guarantees that procurement flows—such as tier-aware vendor invitations and multi-level approvals—remain secure and strictly adhere to an organization's purchasing hierarchy. Four dedicated user roles (Admin, Manager, Procurement Officer, and Vendor) each receive customized dashboards tailored precisely to their authorized operations.

## ✨ Key Features

- 🔐 **Role-based access control** (Admin, Manager, Procurement Officer, Vendor)
- 🏢 **Vendor Network Classification** (Officer/Manager tiers, hierarchical visibility)
- 🏷️ **Industry classification** & multi-dimension vendor filtering
- 📋 **RFQ lifecycle management** with tier-aware vendor invitation
- 📊 **Quotation comparison engine**
- ✅ **Multi-level approval workflows**
- 🛒 **Purchase Orders & Invoice tracking**
- 🗄️ **Document vault**
- 📝 **Activity audit logs**
- 📈 **Real-time dashboards per role**

## 💻 Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| **Frontend** | React 19, TypeScript, Vite | Fast, typed, modern user interface |
| **UI / Styling** | Vanilla CSS, `lucide-react` | Crisp iconography and styling |
| **Exports** | `xlsx`, `jspdf` | Export data to Excel and PDF formats |
| **Backend** | Node.js, Express | Robust, scalable RESTful API architecture |
| **Database** | MySQL, Prisma ORM | Relational persistence and schema-driven querying |
| **Security** | JWT, `bcryptjs`, `helmet`, `express-rate-limit` | Authentication, password hashing, and API protection |
| **Utilities** | `morgan`, `dayjs` | Request logging and date manipulation |

## 🏗️ Architecture Diagram

```mermaid
graph TD;
    subgraph Frontend [Frontend - React/Vite]
        UI[User Interface]
        AuthUI[JWT Context]
        Dashboards[Role-Based Dashboards]
    end

    subgraph Backend [Backend - Express]
        Router[API Router]
        AuthMiddleware[JWT Middleware]
        Modules[Auth, Vendors, RFQs, Quotations, Approvals, POs, Invoices, Logs]
    end

    subgraph Database [MySQL DB]
        ORM[Prisma ORM]
        DB[(MySQL Storage)]
    end

    UI --> AuthUI
    AuthUI --> Dashboards
    Dashboards -->|REST API Calls| Router
    Router --> AuthMiddleware
    AuthMiddleware --> Modules
    Modules --> ORM
    ORM --> DB

    Admin([Admin]) -.-> UI
    Manager([Manager]) -.-> UI
    Officer([Procurement Officer]) -.-> UI
    Vendor([Vendor]) -.-> UI
```

## 📸 Screenshots / Demo

### Account Sign-In
![Account Sign-In](docs/screenshots/1263.png)

### Dashboard
![Dashboard](docs/screenshots/1264.png)

### Request For Quotations (RFQs)
![Request For Quotations (RFQs)](docs/screenshots/1265.png)

### Launch Request For Quotation (RFQ)
![Launch Request For Quotation (RFQ)](docs/screenshots/1266.png)

### Approval Center
![Approval Center](docs/screenshots/1267.png)

### Reports & Audit Trails
![Reports & Audit Trails](docs/screenshots/1268.png)

### Bids Comparison Engine (Select RFQ)
![Bids Comparison Engine (Select RFQ)](docs/screenshots/1269.png)

### Smart AI Procurement Recommendation (Singular Bidder)
![Smart AI Procurement Recommendation (Singular Bidder)](docs/screenshots/1270.png)

### Bids Comparison Detailed (Two Bidders)
![Bids Comparison Detailed (Two Bidders)](docs/screenshots/1271.png)

### Bids Comparison Weighted Analysis
![Bids Comparison Weighted Analysis](docs/screenshots/1272.png)

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MySQL (v8.0 or higher)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/adrajameet7805/Smart-Procurement-ERP-System.git
   cd Smart-Procurement-ERP-System
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install

   # Generate Prisma client and migrate database
   npx prisma generate
   npx prisma migrate dev

   # Seed initial data
   npm run db:seed

   # Start development server
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install

   # Start frontend Vite server
   npm run dev
   ```

### Environment Variables

You need to configure the following environment variables.

| Key | Description | Example |
| --- | --- | --- |
| `DATABASE_URL` | MySQL database connection URL | `mysql://user:password@localhost:3306/db_name` |
| `PORT` | The port the backend Express API runs on | `5000` |
| `JWT_SECRET` | Secret key used for signing JSON Web Tokens | `your_secret_key` |

## 📁 Project Structure

<details>
<summary>Click to expand folder tree</summary>

```text
/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       ├── modules/
│       │   ├── activity-logs/
│       │   ├── approvals/
│       │   ├── auth/
│       │   ├── dashboard/
│       │   ├── invoices/
│       │   ├── purchase-orders/
│       │   ├── quotations/
│       │   ├── rfqs/
│       │   └── vendors/
│       └── utils/
│           └── vendorAccess.ts
└── frontend/
    ├── public/
    └── src/
        ├── modules/
        │   ├── activity-logs/
        │   ├── approvals/
        │   ├── auth/
        │   ├── dashboard/
        │   ├── invoices/
        │   ├── purchase-orders/
        │   ├── quotations/
        │   ├── rfqs/
        │   └── vendors/
        └── utils/
            └── permissions.ts
```

</details>

## 🛡️ Role-Based Access Matrix

| Permission | Admin | Manager | Officer | Vendor |
| :--- | :---: | :---: | :---: | :---: |
| Manage Users | ✅ | ❌ | ❌ | ❌ |
| Manage Vendors | ✅ | ❌ | ✅ | ❌ |
| View Vendor Network | ✅ | ✅ | ✅ | ❌ |
| Manage RFQs | ✅ | ✅ | ✅ | ✅ |
| Compare Quotations | ✅ | ❌ | ✅ | ❌ |
| Manage Approvals | ✅ | ✅ | ✅ | ❌ |
| View Reports | ✅ | ✅ | ✅ | ❌ |

## 🤝 Contributing

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

*Note: Please see `CONTRIBUTING.md` (coming soon) for more details.*

## 📜 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&height=100&section=footer" alt="Footer">
</p>

<p align="center">
  Built with ❤️ by **Meet Adraja**<br/>
  <a href="https://github.com/adrajameet7805"><img src="https://img.shields.io/badge/GitHub-adrajameet7805-181717?logo=github&logoColor=white&style=flat-square" alt="GitHub Profile"></a>
  <a href="https://www.linkedin.com/in/meet-adraja-a20174284/"><img src="https://img.shields.io/badge/LinkedIn-Meet%20Adraja-0A66C2?logo=linkedin&logoColor=white&style=flat-square" alt="LinkedIn Profile"></a>
</p>
