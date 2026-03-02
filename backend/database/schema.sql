-- =========================================================
-- Schéma SQL - Les Jardins de Tonny (MariaDB/MySQL)
-- =========================================================

CREATE DATABASE IF NOT EXISTS jardins_tonny
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE jardins_tonny;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS daily_stocks;
DROP TABLE IF EXISTS store_products;
DROP TABLE IF EXISTS password_resets;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS stores;
SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------
-- TABLE stores
-- ---------------------------------------------------------
CREATE TABLE stores (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  city VARCHAR(120) NOT NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  KEY idx_stores_active (active)
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- TABLE products
-- ---------------------------------------------------------
CREATE TABLE products (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  unit ENUM('kg','piece','bunch','tray') NOT NULL DEFAULT 'piece',
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  KEY idx_products_active (active)
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- TABLE users
-- ---------------------------------------------------------
CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('ADMIN','VENDEUR','MAGASIN') NOT NULL,
  store_id BIGINT UNSIGNED NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  UNIQUE KEY uq_users_email (email),
  KEY idx_users_store_id (store_id),
  KEY idx_users_active (active),

  CONSTRAINT fk_users_store
    FOREIGN KEY (store_id)
    REFERENCES stores(id)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- TABLE password_resets
-- ---------------------------------------------------------
CREATE TABLE password_resets (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  UNIQUE KEY uq_password_resets_token_hash (token_hash),
  KEY idx_password_resets_user_id (user_id),
  KEY idx_password_resets_expires_at (expires_at),

  CONSTRAINT fk_password_resets_user
    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- TABLE store_products
-- ---------------------------------------------------------
CREATE TABLE store_products (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  store_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  UNIQUE KEY uq_store_products_store_product (store_id, product_id),
  KEY idx_store_products_store_id (store_id),
  KEY idx_store_products_product_id (product_id),
  KEY idx_store_products_active (active),

  CONSTRAINT fk_store_products_store
    FOREIGN KEY (store_id)
    REFERENCES stores(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,

  CONSTRAINT fk_store_products_product
    FOREIGN KEY (product_id)
    REFERENCES products(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- TABLE daily_stocks
-- ---------------------------------------------------------
CREATE TABLE daily_stocks (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  store_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  date DATE NOT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  UNIQUE KEY uq_daily_stocks_store_product_date (store_id, product_id, date),
  KEY idx_daily_stocks_store_id (store_id),
  KEY idx_daily_stocks_product_id (product_id),
  KEY idx_daily_stocks_date (date),

  CONSTRAINT fk_daily_stocks_store
    FOREIGN KEY (store_id)
    REFERENCES stores(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,

  CONSTRAINT fk_daily_stocks_product
    FOREIGN KEY (product_id)
    REFERENCES products(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;
