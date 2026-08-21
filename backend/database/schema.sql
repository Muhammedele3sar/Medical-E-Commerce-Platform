-- ============================================================
-- IQRAA Medical E-Commerce Platform — MySQL 8 Database Schema
-- Version: 1.0.0 | Charset: utf8mb4 | Engine: InnoDB
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = 'STRICT_TRANS_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,ERROR_FOR_DIVISION_BY_ZERO';

CREATE DATABASE IF NOT EXISTS `iqraa_medical`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `iqraa_medical`;

-- ============================================================
-- ROLES & PERMISSIONS (RBAC)
-- ============================================================

CREATE TABLE IF NOT EXISTS `roles` (
    `id`          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    `name`        VARCHAR(100)    NOT NULL,
    `slug`        VARCHAR(100)    NOT NULL,
    `description` TEXT            DEFAULT NULL,
    `is_system`   TINYINT(1)      NOT NULL DEFAULT 0,
    `created_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_roles_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `permissions` (
    `id`          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    `name`        VARCHAR(200)    NOT NULL,
    `slug`        VARCHAR(200)    NOT NULL,
    `group_name`  VARCHAR(100)    NOT NULL,
    `description` TEXT            DEFAULT NULL,
    `created_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_permissions_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `role_permissions` (
    `role_id`       INT UNSIGNED NOT NULL,
    `permission_id` INT UNSIGNED NOT NULL,
    `created_at`    TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`role_id`, `permission_id`),
    CONSTRAINT `fk_rp_role` FOREIGN KEY (`role_id`)
        REFERENCES `roles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_rp_permission` FOREIGN KEY (`permission_id`)
        REFERENCES `permissions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- USERS
-- ============================================================

CREATE TABLE IF NOT EXISTS `users` (
    `id`                  BIGINT UNSIGNED  NOT NULL AUTO_INCREMENT,
    `name`                VARCHAR(200)     NOT NULL,
    `email`               VARCHAR(320)     NOT NULL,
    `phone`               VARCHAR(30)      DEFAULT NULL,
    `password_hash`       VARCHAR(255)     NOT NULL,
    `role_id`             INT UNSIGNED     NOT NULL,
    `avatar_url`          VARCHAR(500)     DEFAULT NULL,
    `is_verified`         TINYINT(1)       NOT NULL DEFAULT 0,
    `email_verify_token`  VARCHAR(100)     DEFAULT NULL,
    `reset_token`         VARCHAR(100)     DEFAULT NULL,
    `reset_token_expires` DATETIME         DEFAULT NULL,
    `loyalty_points`      INT UNSIGNED     NOT NULL DEFAULT 0,
    `status`              ENUM('active','suspended','pending') NOT NULL DEFAULT 'active',
    `last_login_at`       DATETIME         DEFAULT NULL,
    `created_at`          TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`          TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_users_email` (`email`),
    KEY `idx_users_role_id` (`role_id`),
    KEY `idx_users_status` (`status`),
    KEY `idx_users_created_at` (`created_at`),
    CONSTRAINT `fk_users_role` FOREIGN KEY (`role_id`)
        REFERENCES `roles`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `refresh_tokens` (
    `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id`    BIGINT UNSIGNED NOT NULL,
    `token_hash` VARCHAR(255)    NOT NULL,
    `expires_at` DATETIME        NOT NULL,
    `created_at` TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_rt_token` (`token_hash`),
    KEY `idx_rt_user` (`user_id`),
    CONSTRAINT `fk_rt_user` FOREIGN KEY (`user_id`)
        REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- ORGANIZATIONS (B2B)
-- ============================================================

CREATE TABLE IF NOT EXISTS `organizations` (
    `id`                   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name`                 VARCHAR(300)    NOT NULL,
    `slug`                 VARCHAR(300)    NOT NULL,
    `tax_number`           VARCHAR(50)     DEFAULT NULL,
    `commercial_register`  VARCHAR(50)     DEFAULT NULL,
    `medical_license_no`   VARCHAR(100)    DEFAULT NULL,
    `contact_email`        VARCHAR(320)    NOT NULL,
    `contact_phone`        VARCHAR(30)     DEFAULT NULL,
    `address`              TEXT            DEFAULT NULL,
    `logo_url`             VARCHAR(500)    DEFAULT NULL,
    `status`               ENUM('pending','verified','suspended') NOT NULL DEFAULT 'pending',
    `credit_limit`         DECIMAL(15,2)   NOT NULL DEFAULT 0.00,
    `used_credit`          DECIMAL(15,2)   NOT NULL DEFAULT 0.00,
    `notes`                TEXT            DEFAULT NULL,
    `created_at`           TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`           TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_org_slug` (`slug`),
    KEY `idx_org_status` (`status`),
    KEY `idx_org_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `organization_roles` (
    `id`              INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `organization_id` BIGINT UNSIGNED NOT NULL,
    `name`            VARCHAR(100) NOT NULL,
    `slug`            VARCHAR(100) NOT NULL,
    `permissions`     JSON         NOT NULL,
    `created_at`      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_org_role` (`organization_id`, `slug`),
    CONSTRAINT `fk_org_roles_org` FOREIGN KEY (`organization_id`)
        REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `organization_users` (
    `id`              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `organization_id` BIGINT UNSIGNED NOT NULL,
    `user_id`         BIGINT UNSIGNED NOT NULL,
    `org_role`        ENUM('admin','purchaser','approver','member') NOT NULL DEFAULT 'member',
    `status`          ENUM('active','pending','inactive') NOT NULL DEFAULT 'pending',
    `invited_by`      BIGINT UNSIGNED DEFAULT NULL,
    `joined_at`       DATETIME        DEFAULT NULL,
    `created_at`      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_org_user` (`organization_id`, `user_id`),
    KEY `idx_ou_user_id` (`user_id`),
    KEY `idx_ou_status` (`status`),
    CONSTRAINT `fk_ou_org` FOREIGN KEY (`organization_id`)
        REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_ou_user` FOREIGN KEY (`user_id`)
        REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- CATEGORIES
-- ============================================================

CREATE TABLE IF NOT EXISTS `categories` (
    `id`          BIGINT UNSIGNED  NOT NULL AUTO_INCREMENT,
    `parent_id`   BIGINT UNSIGNED  DEFAULT NULL,
    `name`        VARCHAR(300)     NOT NULL,
    `slug`        VARCHAR(300)     NOT NULL,
    `description` TEXT             DEFAULT NULL,
    `icon`        VARCHAR(100)     DEFAULT NULL,
    `image_url`   VARCHAR(500)     DEFAULT NULL,
    `sort_order`  INT              NOT NULL DEFAULT 0,
    `is_active`   TINYINT(1)       NOT NULL DEFAULT 1,
    `created_at`  TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`  TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_cat_slug` (`slug`),
    KEY `idx_cat_parent` (`parent_id`),
    KEY `idx_cat_active` (`is_active`),
    CONSTRAINT `fk_cat_parent` FOREIGN KEY (`parent_id`)
        REFERENCES `categories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- PRODUCTS
-- ============================================================

CREATE TABLE IF NOT EXISTS `products` (
    `id`                      BIGINT UNSIGNED  NOT NULL AUTO_INCREMENT,
    `category_id`             BIGINT UNSIGNED  NOT NULL,
    `sku`                     VARCHAR(100)     NOT NULL,
    `name`                    VARCHAR(500)     NOT NULL,
    `subtitle`                VARCHAR(500)     DEFAULT NULL,
    `slug`                    VARCHAR(500)     NOT NULL,
    `description`             LONGTEXT         DEFAULT NULL,
    `specifications`          JSON             DEFAULT NULL,
    `price`                   DECIMAL(12,2)    NOT NULL,
    `old_price`               DECIMAL(12,2)    DEFAULT NULL,
    `discount_percentage`     TINYINT UNSIGNED DEFAULT NULL,
    `min_order_quantity`      INT UNSIGNED     NOT NULL DEFAULT 1,
    `max_order_quantity`      INT UNSIGNED     DEFAULT NULL,
    `is_featured`             TINYINT(1)       NOT NULL DEFAULT 0,
    `is_new`                  TINYINT(1)       NOT NULL DEFAULT 0,
    `is_b2b_only`             TINYINT(1)       NOT NULL DEFAULT 0,
    `requires_prescription`   TINYINT(1)       NOT NULL DEFAULT 0,
    `medical_certifications`  JSON             DEFAULT NULL,
    `rating`                  DECIMAL(3,2)     NOT NULL DEFAULT 0.00,
    `review_count`            INT UNSIGNED     NOT NULL DEFAULT 0,
    `status`                  ENUM('active','inactive','draft') NOT NULL DEFAULT 'active',
    `created_at`              TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`              TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_product_sku` (`sku`),
    UNIQUE KEY `uq_product_slug` (`slug`),
    KEY `idx_product_category` (`category_id`),
    KEY `idx_product_status` (`status`),
    KEY `idx_product_featured` (`is_featured`),
    KEY `idx_product_b2b` (`is_b2b_only`),
    KEY `idx_product_price` (`price`),
    KEY `idx_product_created` (`created_at`),
    FULLTEXT KEY `ft_product_search` (`name`, `sku`, `description`),
    CONSTRAINT `fk_product_category` FOREIGN KEY (`category_id`)
        REFERENCES `categories`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `product_images` (
    `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `product_id` BIGINT UNSIGNED NOT NULL,
    `url`        VARCHAR(500)    NOT NULL,
    `alt_text`   VARCHAR(300)    DEFAULT NULL,
    `sort_order` INT             NOT NULL DEFAULT 0,
    `is_primary` TINYINT(1)      NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_pi_product` (`product_id`),
    CONSTRAINT `fk_pi_product` FOREIGN KEY (`product_id`)
        REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `product_variants` (
    `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `product_id` BIGINT UNSIGNED NOT NULL,
    `sku`        VARCHAR(100)    NOT NULL,
    `name`       VARCHAR(300)    NOT NULL,
    `price`      DECIMAL(12,2)   NOT NULL,
    `old_price`  DECIMAL(12,2)   DEFAULT NULL,
    `attributes` JSON            DEFAULT NULL,
    `is_active`  TINYINT(1)      NOT NULL DEFAULT 1,
    `created_at` TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_variant_sku` (`sku`),
    KEY `idx_pv_product` (`product_id`),
    CONSTRAINT `fk_pv_product` FOREIGN KEY (`product_id`)
        REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- INVENTORY
-- ============================================================

CREATE TABLE IF NOT EXISTS `inventory` (
    `id`                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `product_id`        BIGINT UNSIGNED NOT NULL,
    `variant_id`        BIGINT UNSIGNED DEFAULT NULL,
    `quantity`          INT             NOT NULL DEFAULT 0,
    `reserved_quantity` INT             NOT NULL DEFAULT 0,
    `updated_at`        TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_inv_product_variant` (`product_id`, `variant_id`),
    KEY `idx_inv_quantity` (`quantity`),
    CONSTRAINT `fk_inv_product` FOREIGN KEY (`product_id`)
        REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_inv_variant` FOREIGN KEY (`variant_id`)
        REFERENCES `product_variants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `inventory_transactions` (
    `id`              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `product_id`      BIGINT UNSIGNED NOT NULL,
    `variant_id`      BIGINT UNSIGNED DEFAULT NULL,
    `user_id`         BIGINT UNSIGNED DEFAULT NULL,
    `order_id`        BIGINT UNSIGNED DEFAULT NULL,
    `quantity_change` INT             NOT NULL,
    `quantity_after`  INT             NOT NULL,
    `type`            ENUM('sale','restock','adjustment','return','reservation','reservation_release') NOT NULL,
    `reason`          VARCHAR(500)    DEFAULT NULL,
    `created_at`      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_it_product` (`product_id`),
    KEY `idx_it_user` (`user_id`),
    KEY `idx_it_order` (`order_id`),
    KEY `idx_it_type` (`type`),
    KEY `idx_it_created` (`created_at`),
    CONSTRAINT `fk_it_product` FOREIGN KEY (`product_id`)
        REFERENCES `products`(`id`) ON UPDATE CASCADE,
    CONSTRAINT `fk_it_user` FOREIGN KEY (`user_id`)
        REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- ADDRESSES
-- ============================================================

CREATE TABLE IF NOT EXISTS `addresses` (
    `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id`        BIGINT UNSIGNED DEFAULT NULL,
    `org_id`         BIGINT UNSIGNED DEFAULT NULL,
    `title`          VARCHAR(200)    NOT NULL,
    `recipient_name` VARCHAR(200)    NOT NULL,
    `phone`          VARCHAR(30)     NOT NULL,
    `city`           VARCHAR(100)    NOT NULL,
    `area`           VARCHAR(100)    DEFAULT NULL,
    `street`         VARCHAR(300)    DEFAULT NULL,
    `building`       VARCHAR(200)    DEFAULT NULL,
    `floor`          VARCHAR(50)     DEFAULT NULL,
    `apartment`      VARCHAR(50)     DEFAULT NULL,
    `postal_code`    VARCHAR(20)     DEFAULT NULL,
    `country`        VARCHAR(100)    NOT NULL DEFAULT 'Saudi Arabia',
    `notes`          TEXT            DEFAULT NULL,
    `is_default`     TINYINT(1)      NOT NULL DEFAULT 0,
    `created_at`     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_addr_user` (`user_id`),
    KEY `idx_addr_org` (`org_id`),
    CONSTRAINT `fk_addr_user` FOREIGN KEY (`user_id`)
        REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_addr_org` FOREIGN KEY (`org_id`)
        REFERENCES `organizations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- COUPONS
-- ============================================================

CREATE TABLE IF NOT EXISTS `coupons` (
    `id`              BIGINT UNSIGNED  NOT NULL AUTO_INCREMENT,
    `code`            VARCHAR(50)      NOT NULL,
    `description`     VARCHAR(500)     DEFAULT NULL,
    `discount_type`   ENUM('percentage','fixed') NOT NULL,
    `discount_value`  DECIMAL(10,2)    NOT NULL,
    `min_spend`       DECIMAL(12,2)    DEFAULT NULL,
    `max_discount`    DECIMAL(12,2)    DEFAULT NULL,
    `usage_limit`     INT UNSIGNED     DEFAULT NULL,
    `usage_per_user`  INT UNSIGNED     DEFAULT NULL,
    `times_used`      INT UNSIGNED     NOT NULL DEFAULT 0,
    `is_b2b_only`     TINYINT(1)       NOT NULL DEFAULT 0,
    `is_active`       TINYINT(1)       NOT NULL DEFAULT 1,
    `valid_from`      DATETIME         DEFAULT NULL,
    `valid_until`     DATETIME         DEFAULT NULL,
    `created_at`      TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`      TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_coupon_code` (`code`),
    KEY `idx_coupon_active` (`is_active`),
    KEY `idx_coupon_valid_until` (`valid_until`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `coupon_usage` (
    `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `coupon_id`  BIGINT UNSIGNED NOT NULL,
    `user_id`    BIGINT UNSIGNED DEFAULT NULL,
    `order_id`   BIGINT UNSIGNED DEFAULT NULL,
    `created_at` TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_cu_coupon` (`coupon_id`),
    KEY `idx_cu_user` (`user_id`),
    CONSTRAINT `fk_cu_coupon` FOREIGN KEY (`coupon_id`)
        REFERENCES `coupons`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_cu_user` FOREIGN KEY (`user_id`)
        REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- SHIPPING METHODS
-- ============================================================

CREATE TABLE IF NOT EXISTS `shipping_methods` (
    `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name`           VARCHAR(300)    NOT NULL,
    `description`    TEXT            DEFAULT NULL,
    `price`          DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
    `estimated_days` VARCHAR(100)    DEFAULT NULL,
    `provider`       VARCHAR(100)    DEFAULT 'local',
    `is_active`      TINYINT(1)      NOT NULL DEFAULT 1,
    `sort_order`     INT             NOT NULL DEFAULT 0,
    `created_at`     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_sm_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- CARTS
-- ============================================================

CREATE TABLE IF NOT EXISTS `carts` (
    `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id`    BIGINT UNSIGNED DEFAULT NULL,
    `session_id` VARCHAR(128)    DEFAULT NULL,
    `created_at` TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_cart_user` (`user_id`),
    KEY `idx_cart_session` (`session_id`),
    CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`)
        REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cart_items` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `cart_id`     BIGINT UNSIGNED NOT NULL,
    `product_id`  BIGINT UNSIGNED NOT NULL,
    `variant_id`  BIGINT UNSIGNED DEFAULT NULL,
    `quantity`    INT UNSIGNED    NOT NULL DEFAULT 1,
    `unit_price`  DECIMAL(12,2)   NOT NULL,
    `created_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_ci_cart_product_variant` (`cart_id`, `product_id`, `variant_id`),
    KEY `idx_ci_product` (`product_id`),
    CONSTRAINT `fk_ci_cart` FOREIGN KEY (`cart_id`)
        REFERENCES `carts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_ci_product` FOREIGN KEY (`product_id`)
        REFERENCES `products`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- ORDERS
-- ============================================================

CREATE TABLE IF NOT EXISTS `orders` (
    `id`                  BIGINT UNSIGNED  NOT NULL AUTO_INCREMENT,
    `order_number`        VARCHAR(50)      NOT NULL,
    `user_id`             BIGINT UNSIGNED  DEFAULT NULL,
    `organization_id`     BIGINT UNSIGNED  DEFAULT NULL,
    `guest_email`         VARCHAR(320)     DEFAULT NULL,
    `guest_phone`         VARCHAR(30)      DEFAULT NULL,
    `customer_name`       VARCHAR(200)     NOT NULL,
    `customer_email`      VARCHAR(320)     NOT NULL,
    `customer_phone`      VARCHAR(30)      DEFAULT NULL,
    `address_id`          BIGINT UNSIGNED  DEFAULT NULL,
    `shipping_method_id`  BIGINT UNSIGNED  DEFAULT NULL,
    `coupon_id`           BIGINT UNSIGNED  DEFAULT NULL,
    `coupon_code`         VARCHAR(50)      DEFAULT NULL,
    `payment_method`      ENUM('cod','credit_card','bank_transfer','org_credit') NOT NULL DEFAULT 'cod',
    `payment_status`      ENUM('pending','paid','failed','refunded') NOT NULL DEFAULT 'pending',
    `status`              ENUM('pending','confirmed','processing','shipped','delivered','cancelled','returned') NOT NULL DEFAULT 'pending',
    `subtotal`            DECIMAL(15,2)    NOT NULL DEFAULT 0.00,
    `discount`            DECIMAL(15,2)    NOT NULL DEFAULT 0.00,
    `shipping_fee`        DECIMAL(10,2)    NOT NULL DEFAULT 0.00,
    `tax`                 DECIMAL(15,2)    NOT NULL DEFAULT 0.00,
    `total`               DECIMAL(15,2)    NOT NULL DEFAULT 0.00,
    `tax_rate`            DECIMAL(5,4)     NOT NULL DEFAULT 0.1500,
    `loyalty_earned`      INT UNSIGNED     NOT NULL DEFAULT 0,
    `loyalty_redeemed`    INT UNSIGNED     NOT NULL DEFAULT 0,
    `tracking_number`     VARCHAR(100)     DEFAULT NULL,
    `estimated_delivery`  DATE             DEFAULT NULL,
    `notes`               TEXT             DEFAULT NULL,
    `idempotency_key`     VARCHAR(100)     DEFAULT NULL,
    `created_at`          TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`          TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_order_number` (`order_number`),
    UNIQUE KEY `uq_order_idempotency` (`idempotency_key`),
    KEY `idx_order_user` (`user_id`),
    KEY `idx_order_org` (`organization_id`),
    KEY `idx_order_status` (`status`),
    KEY `idx_order_payment_status` (`payment_status`),
    KEY `idx_order_created` (`created_at`),
    CONSTRAINT `fk_order_user` FOREIGN KEY (`user_id`)
        REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT `fk_order_org` FOREIGN KEY (`organization_id`)
        REFERENCES `organizations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT `fk_order_shipping` FOREIGN KEY (`shipping_method_id`)
        REFERENCES `shipping_methods`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `order_items` (
    `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_id`       BIGINT UNSIGNED NOT NULL,
    `product_id`     BIGINT UNSIGNED DEFAULT NULL,
    `variant_id`     BIGINT UNSIGNED DEFAULT NULL,
    `product_name`   VARCHAR(500)    NOT NULL,
    `product_sku`    VARCHAR(100)    NOT NULL,
    `product_image`  VARCHAR(500)    DEFAULT NULL,
    `quantity`       INT UNSIGNED    NOT NULL,
    `unit_price`     DECIMAL(12,2)   NOT NULL,
    `total_price`    DECIMAL(15,2)   NOT NULL,
    `created_at`     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_oi_order` (`order_id`),
    KEY `idx_oi_product` (`product_id`),
    CONSTRAINT `fk_oi_order` FOREIGN KEY (`order_id`)
        REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_oi_product` FOREIGN KEY (`product_id`)
        REFERENCES `products`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `order_status_history` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_id`    BIGINT UNSIGNED NOT NULL,
    `user_id`     BIGINT UNSIGNED DEFAULT NULL,
    `status`      ENUM('pending','confirmed','processing','shipped','delivered','cancelled','returned') NOT NULL,
    `note`        TEXT            DEFAULT NULL,
    `created_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_osh_order` (`order_id`),
    CONSTRAINT `fk_osh_order` FOREIGN KEY (`order_id`)
        REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- PAYMENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS `payments` (
    `id`                 BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_id`           BIGINT UNSIGNED NOT NULL,
    `provider`           VARCHAR(50)     NOT NULL DEFAULT 'cod',
    `provider_ref`       VARCHAR(200)    DEFAULT NULL,
    `method`             ENUM('cod','credit_card','bank_transfer','org_credit') NOT NULL,
    `amount`             DECIMAL(15,2)   NOT NULL,
    `currency`           CHAR(3)         NOT NULL DEFAULT 'SAR',
    `status`             ENUM('pending','completed','failed','refunded') NOT NULL DEFAULT 'pending',
    `gateway_response`   JSON            DEFAULT NULL,
    `paid_at`            DATETIME        DEFAULT NULL,
    `created_at`         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_pay_order` (`order_id`),
    KEY `idx_pay_status` (`status`),
    CONSTRAINT `fk_pay_order` FOREIGN KEY (`order_id`)
        REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- INVOICES
-- ============================================================

CREATE TABLE IF NOT EXISTS `invoices` (
    `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_id`       BIGINT UNSIGNED NOT NULL,
    `invoice_number` VARCHAR(50)     NOT NULL,
    `issue_date`     DATE            NOT NULL,
    `due_date`       DATE            DEFAULT NULL,
    `subtotal`       DECIMAL(15,2)   NOT NULL,
    `discount`       DECIMAL(15,2)   NOT NULL DEFAULT 0.00,
    `tax_amount`     DECIMAL(15,2)   NOT NULL DEFAULT 0.00,
    `shipping_fee`   DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
    `total_amount`   DECIMAL(15,2)   NOT NULL,
    `status`         ENUM('paid','unpaid','overdue','void') NOT NULL DEFAULT 'unpaid',
    `notes`          TEXT            DEFAULT NULL,
    `created_at`     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_invoice_number` (`invoice_number`),
    UNIQUE KEY `uq_invoice_order` (`order_id`),
    KEY `idx_inv_status` (`status`),
    KEY `idx_inv_issue_date` (`issue_date`),
    CONSTRAINT `fk_inv_order` FOREIGN KEY (`order_id`)
        REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- SHIPMENTS & TRACKING
-- ============================================================

CREATE TABLE IF NOT EXISTS `shipments` (
    `id`               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_id`         BIGINT UNSIGNED NOT NULL,
    `shipping_method_id` BIGINT UNSIGNED DEFAULT NULL,
    `tracking_number`  VARCHAR(100)    DEFAULT NULL,
    `provider`         VARCHAR(100)    DEFAULT 'local',
    `status`           ENUM('pending','picked_up','in_transit','out_for_delivery','delivered','failed','returned') NOT NULL DEFAULT 'pending',
    `estimated_delivery` DATE          DEFAULT NULL,
    `actual_delivery`  DATETIME        DEFAULT NULL,
    `created_at`       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_shipment_order` (`order_id`),
    KEY `idx_ship_tracking` (`tracking_number`),
    CONSTRAINT `fk_ship_order` FOREIGN KEY (`order_id`)
        REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `shipment_tracking` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `shipment_id` BIGINT UNSIGNED NOT NULL,
    `status`      VARCHAR(100)    NOT NULL,
    `location`    VARCHAR(300)    DEFAULT NULL,
    `description` TEXT            DEFAULT NULL,
    `occurred_at` DATETIME        NOT NULL,
    `created_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_st_shipment` (`shipment_id`),
    CONSTRAINT `fk_st_shipment` FOREIGN KEY (`shipment_id`)
        REFERENCES `shipments`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- LOYALTY
-- ============================================================

CREATE TABLE IF NOT EXISTS `loyalty_accounts` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id`     BIGINT UNSIGNED NOT NULL,
    `points`      INT UNSIGNED    NOT NULL DEFAULT 0,
    `lifetime_earned` INT UNSIGNED NOT NULL DEFAULT 0,
    `lifetime_redeemed` INT UNSIGNED NOT NULL DEFAULT 0,
    `updated_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_la_user` (`user_id`),
    CONSTRAINT `fk_la_user` FOREIGN KEY (`user_id`)
        REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `loyalty_transactions` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id`     BIGINT UNSIGNED NOT NULL,
    `order_id`    BIGINT UNSIGNED DEFAULT NULL,
    `type`        ENUM('earn','redeem','adjustment','expire') NOT NULL,
    `points`      INT             NOT NULL,
    `description` VARCHAR(500)    DEFAULT NULL,
    `balance_after` INT           NOT NULL,
    `created_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_lt_user` (`user_id`),
    KEY `idx_lt_order` (`order_id`),
    KEY `idx_lt_created` (`created_at`),
    CONSTRAINT `fk_lt_user` FOREIGN KEY (`user_id`)
        REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- NOTIFICATIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS `notifications` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id`     BIGINT UNSIGNED DEFAULT NULL,
    `type`        VARCHAR(100)    NOT NULL,
    `channel`     ENUM('app','email','whatsapp','sms','push') NOT NULL DEFAULT 'app',
    `title`       VARCHAR(300)    NOT NULL,
    `message`     TEXT            NOT NULL,
    `data`        JSON            DEFAULT NULL,
    `is_read`     TINYINT(1)      NOT NULL DEFAULT 0,
    `read_at`     DATETIME        DEFAULT NULL,
    `sent_at`     DATETIME        DEFAULT NULL,
    `created_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_notif_user` (`user_id`),
    KEY `idx_notif_read` (`is_read`),
    KEY `idx_notif_created` (`created_at`),
    CONSTRAINT `fk_notif_user` FOREIGN KEY (`user_id`)
        REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- AUDIT LOGS
-- ============================================================

CREATE TABLE IF NOT EXISTS `audit_logs` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id`     BIGINT UNSIGNED DEFAULT NULL,
    `action`      VARCHAR(200)    NOT NULL,
    `entity`      VARCHAR(100)    DEFAULT NULL,
    `entity_id`   VARCHAR(100)    DEFAULT NULL,
    `old_values`  JSON            DEFAULT NULL,
    `new_values`  JSON            DEFAULT NULL,
    `ip_address`  VARCHAR(45)     DEFAULT NULL,
    `user_agent`  VARCHAR(500)    DEFAULT NULL,
    `created_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_al_user` (`user_id`),
    KEY `idx_al_entity` (`entity`, `entity_id`),
    KEY `idx_al_action` (`action`),
    KEY `idx_al_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- SETTINGS
-- ============================================================

CREATE TABLE IF NOT EXISTS `settings` (
    `id`          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `key`         VARCHAR(100) NOT NULL,
    `value`       TEXT         NOT NULL,
    `type`        ENUM('string','integer','float','boolean','json') NOT NULL DEFAULT 'string',
    `description` VARCHAR(500) DEFAULT NULL,
    `updated_at`  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_setting_key` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
