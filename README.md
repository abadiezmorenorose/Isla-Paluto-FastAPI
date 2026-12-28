# Isla Paluto

A web-based local food marketplace and Maglutuay booking system for Siargao Island.
Front end: HTML, CSS, JavaScript and PHP. Database: MySQL/MariaDB (XAMPP). API: Python FastAPI in Docker.

## Requirements
- XAMPP (Apache, PHP 8, MySQL/MariaDB)
- Docker Desktop
- Git
- A web browser, and internet for the first Docker build

Python packages are installed inside Docker from `python_api/requirements.txt`.

## Installation
1. Get the project into XAMPP:

       cd C:\xampp\htdocs
       git clone https://github.com/abadiezmorenorose/Isla-Paluto-FastAPI
       cd Isla_Paluto

2. Start **Apache** and **MySQL** in the XAMPP Control Panel.
3. In phpMyAdmin (http://localhost/phpmyadmin), create a database named `isla_paluto`, then import `database/isla_paluto.sql` into it.
4. In the phpMyAdmin **SQL** tab, run the contents of `python_api/create_db_user.sql`.
5. Create your environment file:

       copy .env.example .env

## Environment variables
| Variable | Default | Purpose |
|---|---|---|
| DB_HOST | host.docker.internal | XAMPP database, as seen from Docker |
| DB_PORT | 3306 | Database port |
| DB_NAME | isla_paluto | Database name |
| DB_USER | isla_api | Database account for the API |
| DB_PASSWORD | isla_pass | Must match `create_db_user.sql` |
| API_KEY | isla-dev-key | Shared key between PHP and the API |

`.env` is read by Docker only. PHP uses the default `API_KEY`, so if you change it, also set `API_KEY` for Apache. These values are for local demos only.

## Startup
1. Open Docker Desktop.
2. In the project folder, run:

       docker compose up -d --build
       docker compose ps

3. Check http://127.0.0.1:8000 shows `"database":"connected"`.
4. Open the system at http://localhost/Isla_Paluto

To stop the API, run `docker compose stop`.

## Test accounts
These are sample accounts from `database/isla_paluto.sql`. The password for all of them is `password123`.

| Role | Email |
|---|---|
| Admin | admin@example.com | 
| Customer | user2@example.com |
| Maglutuay | user5@example.com |

The admin signs in at http://localhost/Isla_Paluto/admin-sign-in.php

## Ports
| Service | Port |
|---|---|
| Apache (PHP system) | 80 |
| MySQL (XAMPP) | 3306 |
| FastAPI (Docker) | 8000 |

## API
Interactive documentation: http://127.0.0.1:8000/docs

| Feature | PHP file | Endpoint |
|---|---|---|
| Dishes, Maglutuay, menus, reviews | api/products.php | GET /products, /chefs, /chef-menu, /product-reviews |
| Placing an order | customer/place_order.php | POST /orders |

PHP connects to FastAPI in `config/api_client.php`. Other features (login, cart, booking, messaging, admin) still access the database directly through PHP.

## Troubleshooting
| Problem | Fix |
|---|---|
| "The Python API is not running" | Open Docker Desktop, then run `docker compose up -d` |
| "Access denied" or "Host is not allowed" | Run `create_db_user.sql` again, then `docker compose restart` |
| "Can't connect to MySQL server" | Start MySQL in XAMPP. If it uses another port, set `DB_PORT` in `.env`, then run `docker compose up -d` |
| Error 176 from Aria during GRANT | Back up the database, then run `REPAIR TABLE mysql.db; FLUSH PRIVILEGES;` |
| Port 8000 already in use | Change the port in `docker-compose.yml` and in `config/api_client.php` |
| Docker build fails | Check your internet connection, then run `docker compose up -d --build` |
| Other API errors | Run `docker compose logs api` |
