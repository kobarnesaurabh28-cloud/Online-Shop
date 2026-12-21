# ShopEase: Online Shopping & Order Management System

React, Node.js (Express), MySQL.

## Features
- Customer registration and login (bcrypt passwords, JWT), role-based admin access
- Product browsing and search, shopping cart, checkout, order tracking
- Demo payments: Cash on Delivery, UPI, Card (no real money or payment details)
- Admin: add, edit and remove products, manage stock, update order status

## Run it
Needs Node.js 20.19 or newer (22.12+ on version 22) and MySQL 8.

1. Database: `mysql -u root -p < database/schema.sql`
   (or open the file in MySQL Workbench and run it)
2. Backend:

       cd backend
       cp .env.example .env      # Windows: copy .env.example .env
       # edit .env: MySQL password, JWT_SECRET, admin password
       npm install
       npm run create-admin
       npm start

3. Frontend (second terminal):

       cd frontend
       npm install
       npm run dev

Open http://localhost:5173

## API
| Method | Path | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Public |
| GET | /api/products, /api/products/:id | Public |
| GET, POST | /api/cart | Customer |
| PUT, DELETE | /api/cart/:productId | Customer |
| GET, POST | /api/orders | Customer |
| GET | /api/orders/:id | Customer (own orders) |
| POST | /api/admin/products | Admin |
| PUT, DELETE | /api/admin/products/:id | Admin |
| GET | /api/admin/orders | Admin |
| PUT | /api/admin/orders/:id/status | Admin |

## Manual test checklist
- [ ] Register, log out, log in
- [ ] Add to cart, change quantity, remove
- [ ] Place an order with each payment method; stock goes down
- [ ] Order more than the stock: rejected
- [ ] Admin moves an order to Delivered; customer sees it
- [ ] Admin cancels an order; stock comes back
- [ ] Customer cannot open admin pages or another customer's order
