-- Macche Dubati — MySQL 8 Database Schema
-- Strictly One-Off (1 of 1) Hand-Stitched Recycled Saree Blankets

CREATE DATABASE IF NOT EXISTS macche_dubati
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE macche_dubati;

CREATE TABLE IF NOT EXISTS artisans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  initials VARCHAR(8) NOT NULL,
  years_craft INT NOT NULL DEFAULT 5,
  specialty VARCHAR(180) NOT NULL,
  quote TEXT NOT NULL,
  village_ward VARCHAR(120) NOT NULL,
  pieces_stitched INT NOT NULL DEFAULT 0,
  avatar_bg VARCHAR(16) NOT NULL DEFAULT '#B85032',
  avatar_accent VARCHAR(16) NOT NULL DEFAULT '#1E2F4D',
  photo_url VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(80) PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,
  name VARCHAR(180) NOT NULL,
  category ENUM('double', 'single', 'throw') NOT NULL,
  category_label VARCHAR(60) NOT NULL,
  price_inr INT NOT NULL,
  sarees_recycled INT NOT NULL DEFAULT 4,
  dimensions VARCHAR(120) NOT NULL,
  weight VARCHAR(160) NOT NULL,
  artisan_id INT NULL,
  artisan_name VARCHAR(120) NOT NULL,
  palette_name VARCHAR(120) NOT NULL,
  story TEXT NOT NULL,
  artisan_note TEXT NOT NULL,
  care TEXT NOT NULL,
  image_url VARCHAR(500) NULL,
  theme_json JSON NOT NULL,
  status ENUM('available', 'reserved', 'sold') NOT NULL DEFAULT 'available',
  reserved_until DATETIME NULL,
  reserved_order_number VARCHAR(40) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_products_status_cat (status, category),
  CONSTRAINT fk_products_artisan FOREIGN KEY (artisan_id) REFERENCES artisans(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(180) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(160) NOT NULL,
  phone VARCHAR(30) NULL,
  default_address VARCHAR(400) NULL,
  default_city VARCHAR(120) NULL,
  default_state VARCHAR(120) NULL,
  default_pincode VARCHAR(16) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS registration_otps (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(180) NOT NULL UNIQUE,
  full_name VARCHAR(160) NOT NULL,
  phone VARCHAR(30) NULL,
  password_hash VARCHAR(255) NOT NULL,
  otp_hash VARCHAR(128) NOT NULL,
  attempts INT NOT NULL DEFAULT 0,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(40) NOT NULL UNIQUE,
  customer_id INT NULL,
  customer_name VARCHAR(160) NOT NULL,
  customer_email VARCHAR(180) NOT NULL,
  customer_phone VARCHAR(30) NOT NULL,
  shipping_address VARCHAR(400) NOT NULL,
  city VARCHAR(120) NOT NULL,
  state VARCHAR(120) NOT NULL,
  pincode VARCHAR(16) NOT NULL,
  subtotal_inr INT NOT NULL,
  total_sarees_rescued INT NOT NULL,
  status ENUM('pending_payment', 'paid', 'shipped', 'delivered', 'cancelled', 'expired') NOT NULL DEFAULT 'pending_payment',
  razorpay_order_id VARCHAR(120) NULL,
  razorpay_payment_id VARCHAR(120) NULL,
  razorpay_signature VARCHAR(255) NULL,
  courier_name VARCHAR(120) NULL,
  tracking_number VARCHAR(120) NULL,
  tracking_url VARCHAR(500) NULL,
  shipped_at DATETIME NULL,
  delivered_at DATETIME NULL,
  reserved_until DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_orders_rzp_order (razorpay_order_id),
  INDEX idx_orders_status (status),
  INDEX idx_orders_customer_email (customer_email),
  CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id VARCHAR(80) NOT NULL,
  product_code VARCHAR(32) NOT NULL,
  product_name VARCHAR(180) NOT NULL,
  price_inr INT NOT NULL,
  sarees_recycled INT NOT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(180) NOT NULL UNIQUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS admin_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(180) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
