CREATE DATABASE IF NOT EXISTS orders_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_0900_ai_ci;

USE orders_db;

-- =====================================
-- ORDERS TABLE
-- =====================================

CREATE TABLE IF NOT EXISTS orders (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,

    full_name VARCHAR(100) NOT NULL,
    mobile VARCHAR(15) NOT NULL,
    delivery_address TEXT NOT NULL,
    pincode VARCHAR(10) NOT NULL,

    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    INDEX idx_orders_user_id (user_id),
    INDEX idx_orders_status (status),
    INDEX idx_orders_created_at (created_at),

    CONSTRAINT chk_order_total
        CHECK (total_amount >= 0)

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;


-- =====================================
-- ORDER ITEMS TABLE
-- =====================================

CREATE TABLE IF NOT EXISTS order_items (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    order_id INT UNSIGNED NOT NULL,

    cake_id INT UNSIGNED NULL,
    cake_name VARCHAR(150) NOT NULL,
    weight VARCHAR(20) NOT NULL,

    price DECIMAL(10,2) NOT NULL,
    quantity INT UNSIGNED NOT NULL,

    PRIMARY KEY (id),

    INDEX idx_order_items_order_id (order_id),
    INDEX idx_order_items_cake_id (cake_id),

    CONSTRAINT fk_order_items_order
        FOREIGN KEY (order_id)
        REFERENCES orders(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT chk_order_item_price
        CHECK (price >= 0),

    CONSTRAINT chk_order_item_quantity
        CHECK (quantity > 0)

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;
