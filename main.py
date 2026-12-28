"""Isla Paluto Python API: talks to the XAMPP MySQL database for the PHP system."""
import json, os
import pymysql
from fastapi import Body, FastAPI, Header
from fastapi.responses import Response

app = FastAPI(title="Isla Paluto API")
API_KEY = os.getenv("API_KEY", "isla-dev-key")
AREAS = ["Dapa", "General Luna", "Del Carmen", "Pilar", "San Isidro",
         "San Benito", "Sta. Monica", "Burgos", "Socorro"]

def db():
    return pymysql.connect(
        host=os.getenv("DB_HOST", "localhost"), port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER", "root"), password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_NAME", "isla_paluto"), charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor)

def reply(data, status=200):
    # default=str keeps decimals and dates as text, like PHP did
    return Response(json.dumps(data, default=str), status, media_type="application/json")

def fail(message, status):
    return reply({"success": False, "message": message}, status)

def positive_int(value):
    text = str(value).strip()
    return int(text) if text.isdecimal() and int(text) > 0 else None

def query(sql, params=()):
    conn = db()
    try:
        with conn.cursor() as cur:
            cur.execute(sql, params)
            return list(cur.fetchall())
    finally:
        conn.close()

RATINGS = """LEFT JOIN (SELECT product_id, AVG(rating) AS rating_average, COUNT(*) AS rating_count
  FROM reviews WHERE product_id IS NOT NULL GROUP BY product_id) r ON r.product_id = p.id"""
COLUMNS = """p.id, p.chef_id, p.product_name, p.description, p.category, p.price, p.image, p.status,
  COALESCE(r.rating_average, 0) AS rating_average, COALESCE(r.rating_count, 0) AS rating_count"""

@app.get("/")
def health():
    query("SELECT 1")
    return {"status": "ok", "database": "connected"}

@app.get("/products")
def products():
    return reply({"success": True, "items": query(f"""
        SELECT {COLUMNS}, c.kitchen_name, c.specialty, c.area, c.profile_image,
               c.accepting_orders, u.name AS chef_name, u.status AS chef_status
        FROM products p
        JOIN users u ON u.id = p.chef_id AND u.role = 'chef'
        JOIN chefs c ON c.user_id = u.id {RATINGS}
        WHERE u.status = 'active' ORDER BY p.created_at DESC, p.id DESC""")})

@app.get("/chefs")
def chefs():
    rows = query("""SELECT u.id, u.name, c.kitchen_name, c.specialty, c.area, c.profile_image,
        c.accepting_orders FROM users u JOIN chefs c ON c.user_id = u.id
        WHERE u.role = 'chef' AND u.status = 'active' ORDER BY c.kitchen_name, u.name""")
    for row in rows:
        row["accepting_orders"] = bool(row["accepting_orders"])
    return reply({"success": True, "items": rows})

@app.get("/chef-menu")
def chef_menu(chef_id: str = ""):
    cid = positive_int(chef_id)
    if not cid:
        return fail("A valid Maglutuay is required.", 422)
    if not query("SELECT id FROM users WHERE id=%s AND role='chef' AND status='active'", (cid,)):
        return fail("That Maglutuay is not available.", 404)
    return reply({"success": True, "items": query(
        f"SELECT {COLUMNS} FROM products p {RATINGS} WHERE p.chef_id=%s "
        "ORDER BY p.created_at DESC, p.id DESC", (cid,))})

@app.get("/product-reviews")
def product_reviews(product_id: str = ""):
    pid = positive_int(product_id)
    if not pid:
        return fail("A valid dish is required.", 422)
    return reply({"success": True, "items": query(
        """SELECT r.id, r.rating, r.comment, r.created_at, u.name AS reviewer_name
           FROM reviews r JOIN users u ON u.id = r.customer_id
           WHERE r.product_id=%s ORDER BY r.created_at DESC, r.id DESC""", (pid,))})

@app.post("/orders")
def place_order(data: dict = Body(...), x_api_key: str = Header("")):
    # Only the PHP server knows the key, so a browser cannot fake customer_id
    if x_api_key != API_KEY:
        return fail("Not allowed.", 401)
    customer = positive_int(data.get("customer_id"))
    address = str(data.get("delivery_address") or "").strip()
    contact = str(data.get("contact_number") or "").strip()
    area = str(data.get("area") or "").strip()
    payment = data.get("payment_method") or "Cash on Delivery"
    selected = None
    if "product_ids" in data or "product_id" in data:
        raw = data["product_ids"] if "product_ids" in data else [data["product_id"]]
        if not isinstance(raw, list) or not raw:
            return fail("Choose at least one dish from your cart.", 400)
        selected = [positive_int(x) for x in raw]
        if None in selected or len(set(selected)) != len(selected):
            return fail("Choose valid dishes from your cart.", 400)
    if not customer or not address or len(address) > 500 or not contact or len(contact) > 30:
        return fail("Please complete the delivery address and contact number.", 400)
    if area not in AREAS:
        return fail("Choose a supported Siargao delivery area.", 400)
    if payment != "Cash on Delivery":
        return fail("Only Cash on Delivery is available right now.", 400)

    only, extra = "", []
    if selected:
        only = f" AND product_id IN ({','.join(['%s'] * len(selected))})"
        extra = selected
    conn = db()
    try:
        with conn.cursor() as cur:
            conn.begin()
            cur.execute(f"""SELECT c.product_id, c.quantity, p.chef_id, p.product_name, p.price
                FROM cart_items c
                JOIN products p ON p.id=c.product_id AND p.status='available'
                JOIN users u ON u.id=p.chef_id AND u.role='chef' AND u.status='active'
                JOIN chefs ch ON ch.user_id=u.id AND ch.accepting_orders=1
                WHERE c.customer_id=%s{only.replace('product_id', 'c.product_id')} FOR UPDATE""",
                [customer] + extra)
            items = list(cur.fetchall())
            cur.execute(f"SELECT COUNT(*) AS n FROM cart_items WHERE customer_id=%s{only}",
                        [customer] + extra)
            count = cur.fetchone()["n"]
            if not items or count != len(items) or (selected and count != len(selected)):
                conn.rollback()
                return fail("Some dishes are unavailable. Update your cart and try again.", 400)
            if any(not 1 <= i["quantity"] <= 50 for i in items):
                conn.rollback()
                return fail("A cart quantity is invalid. Update your cart and try again.", 400)
            groups, order_ids = {}, []
            for item in items:
                groups.setdefault(item["chef_id"], []).append(item)
            for chef_id, group in groups.items():
                total = sum(i["price"] * i["quantity"] for i in group)
                cur.execute("""INSERT INTO orders (customer_id,chef_id,total_amount,delivery_address,
                    delivery_area,contact_number,payment_method,payment_status)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,'unpaid')""",
                    (customer, chef_id, total, address, area, contact, payment))
                order_ids.append(cur.lastrowid)
                for i in group:
                    cur.execute("""INSERT INTO order_items (order_id,product_id,product_name,price,quantity)
                        VALUES (%s,%s,%s,%s,%s)""",
                        (order_ids[-1], i["product_id"], i["product_name"], i["price"], i["quantity"]))
            cur.execute("UPDATE customers SET phone=%s,area=%s,address=%s WHERE user_id=%s",
                        (contact, area, address, customer))
            cur.execute(f"DELETE FROM cart_items WHERE customer_id=%s{only}", [customer] + extra)
            conn.commit()
        return reply({"success": True, "order_ids": order_ids, "message": "Order successfully placed."})
    except pymysql.MySQLError:
        conn.rollback()
        return fail("The database could not save your order. Please try again.", 500)
    finally:
        conn.close()
