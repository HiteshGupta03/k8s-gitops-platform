CREATE DATABASE IF NOT EXISTS catalog_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_0900_ai_ci;

USE catalog_db;

-- =====================================
-- CATEGORIES TABLE
-- =====================================

CREATE TABLE IF NOT EXISTS categories (
    id INT UNSIGNED AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL,
    description VARCHAR(255),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY unique_category_name (name),
    UNIQUE KEY unique_category_slug (slug)
) ENGINE=InnoDB;

-- =====================================
-- CAKES TABLE
-- =====================================

CREATE TABLE IF NOT EXISTS cakes (
    id INT UNSIGNED AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    category_id INT UNSIGNED NOT NULL,
    base_price DECIMAL(10,2) NOT NULL,
    description TEXT,
    image VARCHAR(500),
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    INDEX idx_cakes_category (category_id),
    INDEX idx_cakes_name (name),

    CONSTRAINT fk_cakes_category
        FOREIGN KEY (category_id)
        REFERENCES categories(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT chk_cake_base_price
        CHECK (base_price >= 0)
) ENGINE=InnoDB;

-- =====================================
-- CAKE VARIANTS TABLE
-- =====================================

CREATE TABLE IF NOT EXISTS cake_variants (
    id INT UNSIGNED AUTO_INCREMENT,
    cake_id INT UNSIGNED NOT NULL,
    weight_grams SMALLINT UNSIGNED NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY unique_cake_weight (cake_id, weight_grams),

    CONSTRAINT fk_variants_cake
        FOREIGN KEY (cake_id)
        REFERENCES cakes(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT chk_variant_weight
        CHECK (weight_grams > 0),

    CONSTRAINT chk_variant_price
        CHECK (price >= 0)
) ENGINE=InnoDB;
