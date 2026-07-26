# 🍔 CampusConnect

> **Order food on campus in minutes** — South Africa's first all-in-one digital campus food platform.

---

## 🏗️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | HTML5 · CSS3 · Vanilla JS           |
| Backend    | Node.js 20 · Express 4              |
| Database   | PostgreSQL 16                       |
| Web Server | Nginx 1.25 (reverse proxy + static) |
| Container  | Docker · Docker Compose             |

---

## 🚀 Quick Start (Docker)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### 1 — Clone / unzip the project
```bash
cd campusconnect
```

### 2 — Configure environment variables
```bash
cp .env.example .env
```
Then edit `.env` and set a real `DB_PASSWORD` and `JWT_SECRET`. This file is gitignored and never committed — both Docker Compose and the backend read from it.

### 3 — Build and start all services
```bash
docker compose up --build
```

This will:
- Start PostgreSQL and auto-run migrations + seed data
- Build and start the Node.js API
- Start Nginx serving the frontend

### 4 — Open in browser
```
http://localhost
```

---

## 🔑 Default Credentials

| Role     | Email                           | Password    |
|----------|---------------------------------|-------------|
| Admin    | admin@campusconnect.co.za       | admin2024   |
| Customer | sipho@uni.ac.za                 | demo1234    |

---

## 📁 Project Structure

```
campusconnect/
├── docker-compose.yml          # Orchestrates all services
│
├── frontend/
│   └── index.html              # Full SPA — all CSS & JS inline
│
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── config/db.js            # Reads DB credentials from root .env
│   ├── config/
│   │   └── db.js               # PostgreSQL connection pool
│   └── src/
│       ├── server.js           # Express entry point
│       ├── middleware/
│       │   └── auth.js         # JWT authentication middleware
│       └── routes/
│           ├── auth.js         # POST /api/auth/register|login
│           ├── restaurants.js  # GET|POST|PUT|DELETE /api/restaurants
│           ├── menu.js         # GET|POST|PUT|DELETE /api/menu
│           ├── orders.js       # GET|POST /api/orders
│           ├── promos.js       # GET|POST|PUT|DELETE /api/promos
│           └── admin.js        # GET /api/admin/stats|users|settings
│
├── database/
│   ├── migrations/
│   │   └── 001_init.sql        # Creates all tables
│   └── seeds/
│       └── 001_seed.sql        # Inserts restaurants, menu, promos
│
└── nginx/
    └── default.conf            # Serves frontend + proxies /api/*
```

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint              | Description              |
|--------|-----------------------|--------------------------|
| POST   | /api/auth/register    | Register a new customer  |
| POST   | /api/auth/login       | Login (returns JWT)      |
| GET    | /api/auth/me          | Get current user profile |

### Restaurants
| Method | Endpoint              | Auth     | Description              |
|--------|-----------------------|----------|--------------------------|
| GET    | /api/restaurants      | —        | List all restaurants     |
| POST   | /api/restaurants      | Admin    | Add a restaurant         |
| PUT    | /api/restaurants/:id  | Admin    | Update a restaurant      |
| DELETE | /api/restaurants/:id  | Admin    | Remove a restaurant      |

### Menu
| Method | Endpoint              | Auth     | Description              |
|--------|-----------------------|----------|--------------------------|
| GET    | /api/menu             | —        | List all menu items      |
| POST   | /api/menu             | Admin    | Add a menu item          |
| PUT    | /api/menu/:id         | Admin    | Update a menu item       |
| DELETE | /api/menu/:id         | Admin    | Remove a menu item       |

### Orders
| Method | Endpoint              | Auth     | Description              |
|--------|-----------------------|----------|--------------------------|
| POST   | /api/orders           | Customer | Place an order           |
| GET    | /api/orders/my        | Customer | Get own orders           |
| GET    | /api/orders/all       | Admin    | Get all orders           |
| PUT    | /api/orders/:id/status| Admin    | Update order status      |

### Promos
| Method | Endpoint              | Auth     | Description              |
|--------|-----------------------|----------|--------------------------|
| POST   | /api/promos/validate  | Customer | Validate a promo code    |
| GET    | /api/promos           | Admin    | List all promo codes     |
| POST   | /api/promos           | Admin    | Create a promo code      |
| PUT    | /api/promos/:id       | Admin    | Update a promo code      |
| DELETE | /api/promos/:id       | Admin    | Delete a promo code      |

### Admin
| Method | Endpoint                   | Auth  | Description          |
|--------|----------------------------|-------|----------------------|
| GET    | /api/admin/stats           | Admin | Platform statistics  |
| GET    | /api/admin/users           | Admin | All users            |
| GET    | /api/admin/top-restaurants | Admin | Top by orders        |
| GET    | /api/admin/settings        | Admin | Get platform settings|
| PUT    | /api/admin/settings        | Admin | Update a setting     |

### Health
| Method | Endpoint     | Description               |
|--------|--------------|---------------------------|
| GET    | /api/health  | Server + DB health check  |

---

## 🛑 Useful Docker Commands

```bash
# Start in background
docker compose up -d

# View logs
docker compose logs -f

# Stop everything
docker compose down

# Reset database (⚠️ deletes all data)
docker compose down -v
docker compose up --build

# Access PostgreSQL shell
docker exec -it campusconnect_db psql -U campusconnect -d campusconnect

# Access API shell
docker exec -it campusconnect_api sh
```

---

## 🔒 Security

- JWT tokens (7-day expiry) stored in localStorage
- Passwords hashed with bcrypt (12 rounds)
- Rate limiting: 20 auth requests / 15 min · 200 API requests / min
- Helmet.js HTTP security headers
- Admin routes protected by role middleware
- PostgreSQL running in isolated Docker network

---

## 📱 Social Media

| Platform  | Handle                                              |
|-----------|-----------------------------------------------------|
| Facebook  | [Campus Connect](https://facebook.com/search/top?q=Campus%20Connect) |
| Instagram | [@gedeza_17](https://instagram.com/gedeza_17)       |
| TikTok    | [@gedeza_07](https://tiktok.com/@gedeza_07)         |

---

## 📞 Contact

**Email:** hello@campusconnect.co.za  
**Phone / WhatsApp:** +27 72 336 4757

---

*Built with ❤️ for South African students.*
