CREATE DATABASE IF NOT EXISTS online_shop;
USE online_shop;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  role ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  category VARCHAR(80) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  image_url VARCHAR(500),
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE inventory (
  product_id INT PRIMARY KEY,
  stock_qty INT UNSIGNED NOT NULL DEFAULT 0,
  FOREIGN KEY (product_id) REFERENCES products(id)
);
CREATE TABLE cart_items (
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  PRIMARY KEY (user_id, product_id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  total DECIMAL(12,2) NOT NULL,
  status ENUM('PLACED','CONFIRMED','SHIPPED','DELIVERED','CANCELLED') NOT NULL DEFAULT 'PLACED',
  address VARCHAR(500) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);
CREATE TABLE payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL UNIQUE,
  method ENUM('COD','UPI','CARD') NOT NULL,
  status ENUM('PENDING','PAID','REFUNDED','CANCELLED') NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id)
);

INSERT INTO products (name, description, category, price) VALUES
 ('Wireless Mouse','2.4 GHz mouse with USB receiver','Electronics',599),
 ('Mechanical Keyboard','Backlit keyboard with blue switches','Electronics',2499),
 ('Cotton T-Shirt','Regular fit, 100% cotton','Fashion',399),
 ('Water Bottle','1 litre steel bottle','Home',449),
 ('Notebook Pack','Set of 5 ruled notebooks','Stationery',250);
INSERT INTO inventory (product_id, stock_qty) SELECT id, 25 FROM products;
