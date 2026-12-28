-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 17, 2026 at 01:18 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `isla_paluto`
--

-- --------------------------------------------------------

--
-- Table structure for table `cart_items`
--

CREATE TABLE `cart_items` (
  `customer_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `chat_messages`
--

CREATE TABLE `chat_messages` (
  `id` bigint(20) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `chef_id` int(11) NOT NULL,
  `sender_id` int(11) NOT NULL,
  `message` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `legacy_message_id` int(11) DEFAULT NULL,
  `legacy_kind` enum('customer','chef') DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `chefs`
--

CREATE TABLE `chefs` (
  `user_id` int(11) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `area` varchar(100) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `kitchen_name` varchar(150) DEFAULT NULL,
  `specialty` varchar(100) DEFAULT NULL,
  `profile_image` varchar(255) DEFAULT NULL,
  `daily_rate` decimal(10,2) NOT NULL DEFAULT 0.00,
  `accepting_orders` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `chefs`
--

INSERT INTO `chefs` (`user_id`, `phone`, `area`, `address`, `kitchen_name`, `specialty`, `profile_image`, `daily_rate`, `accepting_orders`) VALUES
(5, '', '', '', 'Rosel Daganta\'s Kitchen', 'Seafood & island favorites', NULL, 800.00, 1),
(6, '', '', '', 'Madel Metra\'s Kitchen', 'Seafood & island favorites', NULL, 900.00, 1),
(7, '', '', '', 'Arlene Abadiez\'s Kitchen', 'Seafood & island favorites', NULL, 600.00, 1);

-- --------------------------------------------------------

--
-- Table structure for table `customers`
--

CREATE TABLE `customers` (
  `user_id` int(11) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `area` varchar(100) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `profile_image` varchar(255) DEFAULT NULL,
  `order_updates` tinyint(1) NOT NULL DEFAULT 1,
  `chef_messages` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `customers`
--

INSERT INTO `customers` (`user_id`, `phone`, `area`, `address`, `profile_image`, `order_updates`, `chef_messages`) VALUES
(2, '09876543212', 'General Luna', 'San Jose, Del Carmen', NULL, 1, 1),
(3, NULL, NULL, NULL, NULL, 1, 1),
(4, '09876543212', 'Del Carmen', 'San Jose, Del Carmen', 'assets/uploads/d07ab98753c6f47f7024b136d1efd84c.webp', 1, 1);

-- --------------------------------------------------------

--
-- Table structure for table `maglutuay_bookings`
--

CREATE TABLE `maglutuay_bookings` (
  `id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `chef_id` int(11) NOT NULL,
  `booking_date` date NOT NULL,
  `daily_rate` decimal(10,2) NOT NULL,
  `celebration_details` varchar(500) NOT NULL,
  `status` enum('Pending','Confirmed','Cancelled') NOT NULL DEFAULT 'Pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `customer_hidden_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `maglutuay_bookings`
--

INSERT INTO `maglutuay_bookings` (`id`, `customer_id`, `chef_id`, `booking_date`, `daily_rate`, `celebration_details`, `status`, `created_at`, `customer_hidden_at`) VALUES
(1, 4, 7, '2026-12-18', 600.00, 'bithday', 'Pending', '2026-12-17 02:38:36', NULL),
(2, 4, 7, '2026-12-19', 600.00, 'For Birthday Celebration', 'Pending', '2026-12-17 02:39:39', NULL),
(3, 4, 6, '2026-12-20', 900.00, 'For Wedding', 'Pending', '2026-12-17 02:40:19', NULL),
(4, 4, 5, '2026-12-21', 800.00, 'For Fiesta', 'Pending', '2026-12-17 02:40:32', NULL),
(5, 3, 7, '2026-12-21', 600.00, 'For Bitrhday', 'Pending', '2026-12-17 02:41:36', NULL),
(6, 2, 7, '2026-12-25', 600.00, 'For Wedding', 'Pending', '2026-12-17 02:42:18', NULL),
(7, 4, 6, '2026-12-18', 900.00, 'Monthsary', 'Pending', '2026-12-17 03:58:47', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `messages`
--

CREATE TABLE `messages` (
  `id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `chef_id` int(11) NOT NULL,
  `message` text NOT NULL,
  `reply` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `chef_id` int(11) NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `delivery_address` text NOT NULL,
  `delivery_area` varchar(100) DEFAULT NULL,
  `contact_number` varchar(30) NOT NULL,
  `payment_method` varchar(50) NOT NULL DEFAULT 'Cash on Delivery',
  `payment_status` enum('unpaid','paid') NOT NULL DEFAULT 'unpaid',
  `paid_at` datetime DEFAULT NULL,
  `order_status` enum('Pending','Confirmed','Preparing','Ready','Completed','Cancelled') NOT NULL DEFAULT 'Pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `customer_hidden_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `customer_id`, `chef_id`, `total_amount`, `delivery_address`, `delivery_area`, `contact_number`, `payment_method`, `payment_status`, `paid_at`, `order_status`, `created_at`, `customer_hidden_at`) VALUES
(4, 2, 5, 115.00, 'San Jose, Del Carmen', 'General Luna', '09876543212', 'Cash on Delivery', 'unpaid', NULL, 'Pending', '2026-12-17 03:17:53', NULL),
(5, 4, 5, 100.00, 'San Jose, Del Carmen', 'Del Carmen', '09876543212', 'Cash on Delivery', 'unpaid', NULL, 'Pending', '2026-12-17 03:39:06', NULL),
(6, 4, 6, 80.00, 'San Jose, Del Carmen', 'Del Carmen', '09876543212', 'Cash on Delivery', 'unpaid', NULL, 'Pending', '2026-12-17 03:39:06', NULL),
(7, 4, 7, 120.00, 'San Jose, Del Carmen', 'Del Carmen', '09876543212', 'Cash on Delivery', 'unpaid', NULL, 'Pending', '2026-12-17 03:39:06', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) DEFAULT NULL,
  `product_name` varchar(150) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `quantity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `product_name`, `price`, `quantity`) VALUES
(2, 4, 2, 'Bibingka', 100.00, 1),
(3, 4, 3, 'Puto Cheese', 15.00, 1),
(4, 5, 2, 'Bibingka', 100.00, 1),
(5, 6, 9, 'Filipino Fruit Salad', 80.00, 1),
(6, 7, 4, 'Laing', 120.00, 1);

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `chef_id` int(11) NOT NULL,
  `product_name` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `category` varchar(100) DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  `status` enum('available','unavailable') NOT NULL DEFAULT 'available',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `chef_id`, `product_name`, `description`, `category`, `price`, `image`, `status`, `created_at`) VALUES
(1, 5, 'Kutsinta', 'Soft and chewy Filipino steamed rice cake topped with grated coconut', 'Kakanin', 5.00, 'assets/uploads/bd060b09b27115d25f4e7f9d9a169ccf.webp', 'available', '2026-12-17 03:04:10'),
(2, 5, 'Bibingka', 'Traditional Filipino rice cake make with rice flour, coconut milk, and salted egg.', 'Kakanin', 100.00, 'assets/uploads/578751388750ffa3ebad3e530b5d70dd.webp', 'available', '2026-12-17 03:05:54'),
(3, 5, 'Puto Cheese', 'Fluffy steamed rice cakes topped with melted cheese.', 'Kakanin', 15.00, 'assets/uploads/3797b23ef6d91f0cd77be18b73be6fd3.webp', 'available', '2026-12-17 03:08:32'),
(4, 7, 'Laing', 'Dried taro leaves cook in creamy coconut milk with spices.', 'Vegetables (Gulay)', 120.00, 'assets/uploads/a48651449834dbce96a7cc26cad7e553.webp', 'available', '2026-12-17 03:21:59'),
(5, 7, 'Pinakbet', 'Mixed fresh vegatables cooked with savory bagoong.', 'Vegetables (Gulay)', 100.00, 'assets/uploads/e68bf9101213c70b464ec2a74f638947.webp', 'available', '2026-12-17 03:23:55'),
(6, 7, 'Ginataang Kabasa at Sitaw', 'Fresh squash and string beans cooked in rich, creamy coconut milk.', 'Vegetables (Gulay)', 120.00, 'assets/uploads/c6bea5377ee51a86cb49f7c736378fcb.webp', 'available', '2026-12-17 03:25:56'),
(7, 6, 'Mango Graham Float', 'Layers of sweet ripe mangoes, graham crackers, and creamy condensed milk mixture, chilled to perfection', 'Desserts (Panghimagas)', 150.00, 'assets/uploads/a381e3c4895862e46f2ff17f54fa7895.webp', 'available', '2026-12-17 03:32:02'),
(8, 6, 'Buko Pandan Tapioca', 'Creamy coconut and pandan dessert with chewy tapioca pearls and creamy milk', 'Desserts (Panghimagas)', 75.00, 'assets/uploads/d08c99f64d74065deffd93a530ce7c9b.webp', 'available', '2026-12-17 03:35:14'),
(9, 6, 'Filipino Fruit Salad', 'A refreshing combination of mixed fruits, nata de coco, and sweet creamy dressing', 'Desserts (Panghimagas)', 80.00, 'assets/uploads/d8991b69a266b38ef73a6fbf0be2d51b.webp', 'available', '2026-12-17 03:37:28');

-- --------------------------------------------------------

--
-- Table structure for table `reviews`
--

CREATE TABLE `reviews` (
  `id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `chef_id` int(11) NOT NULL,
  `order_id` int(11) DEFAULT NULL,
  `product_id` int(11) DEFAULT NULL,
  `rating` int(11) NOT NULL,
  `comment` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('customer','chef','admin') NOT NULL DEFAULT 'customer',
  `status` enum('active','suspended') NOT NULL DEFAULT 'active',
  `last_login_at` datetime DEFAULT NULL,
  `policy_accepted_at` datetime DEFAULT NULL,
  `policy_version` varchar(32) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `status`, `last_login_at`, `policy_accepted_at`, `policy_version`, `created_at`) VALUES
(1, 'Admin', 'ryzarose@gmail.com', '$2y$10$paD6X0c4wryzHrHEirZYQOMr4FPYLezd3YX2WbWSLnaDduS55CgxK', 'admin', 'active', '2026-12-17 20:12:05', '2026-12-17 09:44:41', 'admin-2026-12-08', '2026-12-17 01:44:41'),
(2, 'Rose Moreno', 'rosemoreno@gmail.com', '$2y$10$EAi/jLA.lOW8IqVjvGr/S.RqkbHQyEpVZqQZtQVMfPjGZKSq3qkDy', 'customer', 'active', '2026-12-17 11:09:29', '2026-12-17 10:27:04', 'customer-2026-12-08', '2026-12-17 02:27:04'),
(3, 'Ryza Angob', 'ryzaangob@gmail.com', '$2y$10$UBifZqacyz1RfTrEetws0ubrYuHExkGMUDabSVObzU28BaXZ050Qq', 'customer', 'active', '2026-12-17 10:41:06', '2026-12-17 10:27:51', 'customer-2026-12-08', '2026-12-17 02:27:51'),
(4, 'Albert Padilla', 'albertpadilla@gmail.com', '$2y$10$ZCjh35teVJSlilVgwSMjlOgLol4n2951EJkUJxRh2x9B90yaYm9ne', 'customer', 'active', '2026-12-17 11:57:51', '2026-12-17 10:28:45', 'customer-2026-12-08', '2026-12-17 02:28:45'),
(5, 'Rosel Daganta', 'roseldaganta@gmail.com', '$2y$10$QoDvSY2ipQWERo4fX5JOqODs6Bphy13q7hsaDm8aCxiUrlwmg.PYy', 'chef', 'active', '2026-12-17 11:18:17', '2026-12-17 10:29:24', 'chef-2026-12-08', '2026-12-17 02:29:24'),
(6, 'Madel Metra', 'madelmetra@gmail.com', '$2y$10$FY49Pcc.XcrD00xuw5Xji.vV50Vw7IwcTz.OVuql9G3nhKuibA35K', 'chef', 'active', '2026-12-17 11:27:34', '2026-12-17 10:31:05', 'chef-2026-12-08', '2026-12-17 02:31:05'),
(7, 'Arlene Abadiez', 'arlenebadiez@gmail.com', '$2y$10$Enu8U2k/2ILLPU0JSSNYxeAhLnekvPH3ItASrOP7fw2/hMIWOel0O', 'chef', 'suspended', '2026-12-17 11:19:10', '2026-12-17 10:32:13', 'chef-2026-12-08', '2026-12-17 02:32:13');

-- --------------------------------------------------------

--
-- Table structure for table `user_activity`
--

CREATE TABLE `user_activity` (
  `id` bigint(20) NOT NULL,
  `user_id` int(11) NOT NULL,
  `activity_type` enum('signup','login','logout','profile_update') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_activity`
--

INSERT INTO `user_activity` (`id`, `user_id`, `activity_type`, `created_at`) VALUES
(1, 1, 'login', '2026-12-17 01:45:56'),
(2, 1, 'login', '2026-12-17 01:56:59'),
(3, 1, 'logout', '2026-12-17 02:17:16'),
(4, 2, 'signup', '2026-12-17 02:27:04'),
(5, 2, 'login', '2026-12-17 02:27:04'),
(6, 2, 'logout', '2026-12-17 02:27:09'),
(7, 3, 'signup', '2026-12-17 02:27:51'),
(8, 3, 'login', '2026-12-17 02:27:51'),
(9, 3, 'logout', '2026-12-17 02:27:54'),
(10, 4, 'signup', '2026-12-17 02:28:45'),
(11, 4, 'login', '2026-12-17 02:28:45'),
(12, 4, 'logout', '2026-12-17 02:28:48'),
(13, 5, 'signup', '2026-12-17 02:29:24'),
(14, 5, 'login', '2026-12-17 02:29:24'),
(15, 5, 'profile_update', '2026-12-17 02:29:57'),
(16, 5, 'logout', '2026-12-17 02:30:00'),
(17, 6, 'signup', '2026-12-17 02:31:05'),
(18, 6, 'login', '2026-12-17 02:31:05'),
(19, 6, 'profile_update', '2026-12-17 02:31:30'),
(20, 6, 'logout', '2026-12-17 02:31:32'),
(21, 7, 'signup', '2026-12-17 02:32:13'),
(22, 7, 'login', '2026-12-17 02:32:13'),
(23, 7, 'profile_update', '2026-12-17 02:32:32'),
(24, 7, 'logout', '2026-12-17 02:32:35'),
(25, 5, 'login', '2026-12-17 02:35:45'),
(26, 5, 'logout', '2026-12-17 02:35:59'),
(27, 4, 'login', '2026-12-17 02:36:08'),
(28, 4, 'login', '2026-12-17 02:38:59'),
(29, 4, 'logout', '2026-12-17 02:40:59'),
(30, 3, 'login', '2026-12-17 02:41:06'),
(31, 3, 'logout', '2026-12-17 02:41:45'),
(32, 2, 'login', '2026-12-17 02:41:55'),
(33, 2, 'logout', '2026-12-17 02:42:21'),
(34, 7, 'login', '2026-12-17 02:43:15'),
(35, 7, 'logout', '2026-12-17 02:43:46'),
(36, 1, 'login', '2026-12-17 02:44:25'),
(37, 1, 'logout', '2026-12-17 02:45:12'),
(38, 5, 'login', '2026-12-17 02:45:44'),
(39, 5, 'logout', '2026-12-17 02:46:13'),
(40, 5, 'login', '2026-12-17 02:55:47'),
(41, 5, 'logout', '2026-12-17 03:08:40'),
(42, 2, 'login', '2026-12-17 03:08:51'),
(43, 2, 'login', '2026-12-17 03:09:29'),
(44, 2, 'logout', '2026-12-17 03:18:07'),
(45, 5, 'login', '2026-12-17 03:18:17'),
(46, 5, 'logout', '2026-12-17 03:18:31'),
(47, 7, 'login', '2026-12-17 03:19:11'),
(48, 7, 'logout', '2026-12-17 03:27:00'),
(49, 6, 'login', '2026-12-17 03:27:34'),
(50, 6, 'logout', '2026-12-17 03:37:34'),
(51, 4, 'login', '2026-12-17 03:37:44'),
(52, 4, 'profile_update', '2026-12-17 03:40:38'),
(53, 1, 'login', '2026-12-17 03:50:15'),
(54, 1, 'logout', '2026-12-17 03:56:23'),
(55, 4, 'login', '2026-12-17 03:57:27'),
(56, 4, 'login', '2026-12-17 03:57:51'),
(57, 4, 'logout', '2026-12-17 03:59:29'),
(58, 1, 'login', '2026-12-17 03:59:37'),
(59, 1, 'login', '2026-12-17 11:56:43'),
(60, 1, 'login', '2026-12-17 12:12:05');

-- --------------------------------------------------------

--
-- Table structure for table `user_feedback`
--

CREATE TABLE `user_feedback` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `message` text NOT NULL,
  `status` enum('new','reviewed') NOT NULL DEFAULT 'new',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `cart_items`
--
ALTER TABLE `cart_items`
  ADD PRIMARY KEY (`customer_id`,`product_id`),
  ADD KEY `fk_cart_product` (`product_id`);

--
-- Indexes for table `chat_messages`
--
ALTER TABLE `chat_messages`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_chat_messages_legacy` (`legacy_message_id`,`legacy_kind`),
  ADD KEY `idx_chat_messages_conversation` (`customer_id`,`chef_id`,`created_at`,`id`),
  ADD KEY `fk_chat_messages_chef` (`chef_id`),
  ADD KEY `fk_chat_messages_sender` (`sender_id`);

--
-- Indexes for table `chefs`
--
ALTER TABLE `chefs`
  ADD PRIMARY KEY (`user_id`);

--
-- Indexes for table `customers`
--
ALTER TABLE `customers`
  ADD PRIMARY KEY (`user_id`);

--
-- Indexes for table `maglutuay_bookings`
--
ALTER TABLE `maglutuay_bookings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_maglutuay_bookings_date` (`chef_id`,`booking_date`,`status`),
  ADD KEY `idx_maglutuay_bookings_customer` (`customer_id`,`created_at`);

--
-- Indexes for table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_messages_customer_created` (`customer_id`,`created_at`),
  ADD KEY `idx_messages_chef_created` (`chef_id`,`created_at`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_orders_customer_created` (`customer_id`,`created_at`),
  ADD KEY `idx_orders_chef_created` (`chef_id`,`created_at`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_order_items_order` (`order_id`),
  ADD KEY `fk_order_items_product` (`product_id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_products_chef_created` (`chef_id`,`created_at`);

--
-- Indexes for table `reviews`
--
ALTER TABLE `reviews`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_reviews_order_product` (`order_id`,`product_id`),
  ADD KEY `idx_reviews_customer_created` (`customer_id`,`created_at`),
  ADD KEY `idx_reviews_chef_created` (`chef_id`,`created_at`),
  ADD KEY `idx_reviews_product_created` (`product_id`,`created_at`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `user_activity`
--
ALTER TABLE `user_activity`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_activity_user_created` (`user_id`,`created_at`);

--
-- Indexes for table `user_feedback`
--
ALTER TABLE `user_feedback`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_feedback_status_created` (`status`,`created_at`),
  ADD KEY `fk_user_feedback_user` (`user_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `chat_messages`
--
ALTER TABLE `chat_messages`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `maglutuay_bookings`
--
ALTER TABLE `maglutuay_bookings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `reviews`
--
ALTER TABLE `reviews`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `user_activity`
--
ALTER TABLE `user_activity`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=61;

--
-- AUTO_INCREMENT for table `user_feedback`
--
ALTER TABLE `user_feedback`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `cart_items`
--
ALTER TABLE `cart_items`
  ADD CONSTRAINT `fk_cart_customer` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_cart_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `chat_messages`
--
ALTER TABLE `chat_messages`
  ADD CONSTRAINT `fk_chat_messages_chef` FOREIGN KEY (`chef_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_chat_messages_customer` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_chat_messages_sender` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `chefs`
--
ALTER TABLE `chefs`
  ADD CONSTRAINT `fk_chefs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `customers`
--
ALTER TABLE `customers`
  ADD CONSTRAINT `fk_customers_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `maglutuay_bookings`
--
ALTER TABLE `maglutuay_bookings`
  ADD CONSTRAINT `fk_maglutuay_bookings_chef` FOREIGN KEY (`chef_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_maglutuay_bookings_customer` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `messages`
--
ALTER TABLE `messages`
  ADD CONSTRAINT `fk_messages_chef` FOREIGN KEY (`chef_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_messages_customer` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `fk_orders_chef` FOREIGN KEY (`chef_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_orders_customer` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_order_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `fk_products_chef` FOREIGN KEY (`chef_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `reviews`
--
ALTER TABLE `reviews`
  ADD CONSTRAINT `fk_reviews_chef` FOREIGN KEY (`chef_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_reviews_customer` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `user_activity`
--
ALTER TABLE `user_activity`
  ADD CONSTRAINT `fk_user_activity_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_feedback`
--
ALTER TABLE `user_feedback`
  ADD CONSTRAINT `fk_user_feedback_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
