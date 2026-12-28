# Isla Paluto

(first of all sir we would like to say sorry because we can't submit a video cause it will show the file is high and i've done my best to make it short but still same we're very sorry we know that its our fault)


Customer Account:
email: arvinsalvador@gmail.com    password: arvin12345

Maglutuay:
email: roseldaganta@gmail.com    password: rosel12345
email:madelmetra@gmail.com    password: madel12345
## Run
1. XAMPP: start Apache and MySQL. Keep your existing `isla_paluto` database (or import `database/isla_paluto.sql` if you have none).
2. In phpMyAdmin, open the SQL tab and run `python_api/create_db_user.sql`.
3. Open Docker Desktop, then in this folder run: `docker compose up -d --build`
4. Check http://127.0.0.1:8000 (shows "database: connected") and http://127.0.0.1:8000/docs
5. Open the system through XAMPP as usual.

## Walkthrough: where FastAPI is connected
| Feature | PHP file | FastAPI endpoint (python_api/main.py) |
|---|---|---|
| Dishes, Maglutuay list, menus, reviews | api/products.php | GET /products, /chefs, /chef-menu, /product-reviews |
| Placing an order | customer/place_order.php | POST /orders |

The connection itself is in `config/api_client.php`.
Demo: run `docker compose stop` and reload the dish list (it fails), then `docker compose start`.

## Push to GitHub (create an empty PRIVATE repository first)
    git init
    git add .
    git commit -m "Isla Paluto with FastAPI backend"
    git branch -M main
    git remote add origin https://github.com/YOUR_USERNAME/isla-paluto.git
    git push -u origin main
