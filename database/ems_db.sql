-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Mar 16, 2026 at 04:56 AM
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
-- Database: `ems_db`
--

DELIMITER $$
--
-- Procedures
--
CREATE DEFINER=`root`@`localhost` PROCEDURE `sp_adjust_thread_stock` (IN `p_thread_id` VARCHAR(20), IN `p_change_qty` INT, IN `p_reason` VARCHAR(200), IN `p_done_by` INT)   BEGIN
    -- Update thread stock
    UPDATE threads 
    SET cones_in_stock = cones_in_stock + p_change_qty
    WHERE id = p_thread_id;
    
    -- Log transaction
    INSERT INTO thread_transactions (thread_id, change_qty, reason, done_by)
    VALUES (p_thread_id, p_change_qty, p_reason, p_done_by);
END$$

CREATE DEFINER=`root`@`localhost` PROCEDURE `sp_complete_order` (IN `p_order_id` VARCHAR(30))   BEGIN
    UPDATE job_orders 
    SET status = 'Completed',
        completed_qty = target_qty
    WHERE id = p_order_id;
    
    -- Free up machine
    UPDATE machines 
    SET assigned_job = NULL,
        status = 'Idle'
    WHERE assigned_job = p_order_id;
END$$

DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `designs`
--

CREATE TABLE `designs` (
  `id` varchar(20) NOT NULL,
  `name` varchar(180) NOT NULL,
  `category` enum('Floral','Logo','Border','Geometric','Abstract','Text','Other') DEFAULT 'Other',
  `total_stitches` bigint(20) NOT NULL,
  `num_colors` int(11) NOT NULL DEFAULT 1,
  `thumb_emoji` varchar(10) DEFAULT '?',
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `designs`
--

INSERT INTO `designs` (`id`, `name`, `category`, `total_stitches`, `num_colors`, `thumb_emoji`, `created_at`, `updated_at`) VALUES
('DSN-001', 'Floral Pattern A', 'Floral', 15000, 5, '🌸', '2026-03-09 16:12:34', '2026-03-09 17:34:02'),
('DSN-002', 'Corporate Logo B', 'Logo', 8000, 3, '🏢', '2026-03-09 16:12:34', '2026-03-09 16:12:34'),
('DSN-003', 'Border Design C', 'Border', 12000, 4, '📐', '2026-03-09 16:12:34', '2026-03-09 16:12:34'),
('DSN-004', 'kali', 'Border', 56000, 46, '👰', '2026-03-13 10:24:27', '2026-03-13 10:24:27');

-- --------------------------------------------------------

--
-- Table structure for table `employees`
--

CREATE TABLE `employees` (
  `id` int(11) NOT NULL,
  `name` varchar(120) NOT NULL,
  `email` varchar(180) NOT NULL,
  `password_hash` varchar(256) NOT NULL,
  `role` enum('admin','supervisor','operator') NOT NULL DEFAULT 'operator',
  `shift` enum('Morning','Evening','Night') NOT NULL DEFAULT 'Morning',
  `phone` varchar(20) DEFAULT NULL,
  `status` enum('active','inactive') NOT NULL DEFAULT 'active',
  `joined_at` date NOT NULL DEFAULT curdate(),
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `employees`
--

INSERT INTO `employees` (`id`, `name`, `email`, `password_hash`, `role`, `shift`, `phone`, `status`, `joined_at`, `created_at`, `updated_at`) VALUES
(1, 'Administrator', 'admin@gmail.com', '$2y$10$hLbmNRpLlnEPK4zSI7/mY.OAkPNGWRg0qq985TZnft3TR7mG8Lmxe', 'admin', 'Morning', '9876543210', 'active', '2026-03-09', '2026-03-09 16:12:34', '2026-03-12 12:14:41'),
(2, 'Arjun Mehta', 'arjun@ems.in', '$2y$10$zcoKRP/AYzS77cex0amTeuGKdW5LN8fHklgqaEiXCHHODLxN5ud7i', 'operator', 'Morning', '9876543211', 'active', '2026-03-09', '2026-03-09 16:12:34', '2026-03-12 12:14:46'),
(3, 'Priya Shah', 'priya@ems.in', '$2a$12$rEY11nievtouNIsbDTqiWOhjnstLfqnXAxFzMQfBbj318ONa.Ae4a', 'supervisor', 'Evening', '9876543212', 'inactive', '2026-03-09', '2026-03-09 16:12:34', '2026-03-13 10:42:52'),
(4, 'Ravi Kumar', 'ravi@ems.in', '$2a$12$rEY11nievtouNIsbDTqiWOhjnstLfqnXAxFzMQfBbj318ONa.Ae4a', 'supervisor', 'Morning', '9876543213', 'active', '2026-03-09', '2026-03-09 16:12:34', '2026-03-13 10:42:43'),
(5, 'ram', 'ram@ems.in', '$2a$11$BPbYCMYfmJCojrqUHfgrheUEBIqJWEN1fa7AATA0RfM6wPnE8uh/a', 'operator', 'Evening', '1234564345', 'active', '2026-03-12', '2026-03-12 12:20:05', '2026-03-12 12:20:05'),
(6, 'ixit vaghasiya', 'ixit@ems.in', '$2a$11$rdZQ0eQN9GOiavd3hNSnb.RSDcxBydIm.i9bOxB8soNCumpiFciN2', 'operator', 'Night', '1234543234', 'inactive', '2026-03-12', '2026-03-12 12:20:51', '2026-03-15 08:30:40'),
(7, 'darshan', 'darshan@gmail.com', '$2a$11$8wjHXAQS101ISikRYE8EXOduggjFLZ/qknq.jxOZqKgktg4J6qai.', 'operator', 'Morning', '2343234323', 'active', '2026-03-13', '2026-03-13 10:35:51', '2026-03-13 10:35:51');

-- --------------------------------------------------------

--
-- Table structure for table `employee_machines`
--

CREATE TABLE `employee_machines` (
  `employee_id` int(11) NOT NULL,
  `machine_id` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `employee_machines`
--

INSERT INTO `employee_machines` (`employee_id`, `machine_id`) VALUES
(2, 'M001'),
(3, 'M002'),
(4, 'M003');

-- --------------------------------------------------------

--
-- Table structure for table `invoices`
--

CREATE TABLE `invoices` (
  `id` varchar(30) NOT NULL,
  `order_id` varchar(30) NOT NULL,
  `client_name` varchar(180) NOT NULL,
  `amount` decimal(14,2) NOT NULL,
  `status` enum('Unpaid','Paid','Overdue') DEFAULT 'Unpaid',
  `issued_at` date NOT NULL,
  `due_date` date NOT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `invoices`
--

INSERT INTO `invoices` (`id`, `order_id`, `client_name`, `amount`, `status`, `issued_at`, `due_date`, `created_at`) VALUES
('INV-0001', 'JOB-001', 'Zara India', 45000.00, 'Unpaid', '2026-03-01', '2026-03-31', '2026-03-09 16:12:34'),
('INV-0002', 'JOB-002', 'H&M Mumbai', 25000.00, 'Paid', '2026-02-15', '2026-03-15', '2026-03-09 16:12:34'),
('INV-0003', 'JOB-001', 'Zara India', 2160000.00, 'Unpaid', '2026-03-09', '2026-04-08', '2026-03-09 17:07:44'),
('INV-0004', 'JOB-001', 'Zara India', 2160000.00, 'Unpaid', '2026-03-09', '2026-04-08', '2026-03-09 17:09:15'),
('INV-0005', 'JOB-001', 'Zara India', 2160000.00, 'Paid', '2026-03-09', '2026-04-08', '2026-03-09 17:10:39'),
('INV-0006', 'JOB-001', 'Zara India', 2160000.00, 'Paid', '2026-03-09', '2026-04-08', '2026-03-09 17:13:49'),
('INV-0007', 'JOB-001', 'Zara India', 2160000.00, 'Paid', '2026-03-09', '2026-04-08', '2026-03-09 17:15:05'),
('INV-0015', 'JOB-0005', 'sfdfdv', 29520000.00, 'Unpaid', '2026-03-12', '2026-04-11', '2026-03-12 11:32:13'),
('INV-0016', 'JOB-0004', 'ycfcf', 369600.00, 'Paid', '2026-03-12', '2026-04-11', '2026-03-12 11:32:14');

-- --------------------------------------------------------

--
-- Table structure for table `job_orders`
--

CREATE TABLE `job_orders` (
  `id` varchar(30) NOT NULL,
  `client_name` varchar(180) NOT NULL,
  `design_id` varchar(20) NOT NULL,
  `machine_id` varchar(20) DEFAULT NULL,
  `target_qty` int(11) NOT NULL,
  `completed_qty` int(11) NOT NULL DEFAULT 0,
  `rate_per_1k` decimal(10,4) NOT NULL DEFAULT 1.0000,
  `status` enum('Pending','Sampling','In Production','Completed','Cancelled') DEFAULT 'Pending',
  `priority` enum('High','Medium','Low') DEFAULT 'Medium',
  `deadline` date DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `job_orders`
--

INSERT INTO `job_orders` (`id`, `client_name`, `design_id`, `machine_id`, `target_qty`, `completed_qty`, `rate_per_1k`, `status`, `priority`, `deadline`, `notes`, `created_at`, `updated_at`) VALUES
('JOB-0004', 'ycfcf', 'DSN-002', 'M001', 3345, 2200, 21.0000, 'Completed', 'Medium', '2026-12-31', '', '2026-03-10 10:31:56', '2026-03-12 11:31:51'),
('JOB-0005', 'sfdfdv', 'DSN-003', 'M004', 23434, 20000, 123.0000, 'Completed', 'High', '2026-03-12', '', '2026-03-11 17:28:45', '2026-03-12 11:31:39'),
('JOB-001', 'Zara India', 'DSN-001', 'M001', 300, 320, 500.0000, 'In Production', 'High', '2026-03-15', '', '2026-03-09 16:12:34', '2026-03-10 10:21:50'),
('JOB-002', 'H&M Mumbai', 'DSN-002', 'M002', 800, 800, 500.0000, 'Sampling', 'Medium', '2026-03-10', '', '2026-03-09 16:12:34', '2026-03-10 10:36:40'),
('JOB-003', 'Fabindia', 'DSN-003', 'M002', 300, 300, 20.0000, 'Sampling', 'Medium', '2026-03-20', 'huh\n', '2026-03-09 16:12:34', '2026-03-13 10:22:43');

-- --------------------------------------------------------

--
-- Table structure for table `machines`
--

CREATE TABLE `machines` (
  `id` varchar(20) NOT NULL,
  `name` varchar(120) NOT NULL,
  `brand` varchar(80) DEFAULT NULL,
  `head_count` int(11) NOT NULL DEFAULT 1,
  `status` enum('Running','Idle','Maintenance') NOT NULL DEFAULT 'Idle',
  `assigned_job` varchar(30) DEFAULT NULL,
  `rpm` int(11) DEFAULT 0,
  `stitch_today` bigint(20) DEFAULT 0,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `machines`
--

INSERT INTO `machines` (`id`, `name`, `brand`, `head_count`, `status`, `assigned_job`, `rpm`, `stitch_today`, `created_at`, `updated_at`) VALUES
('M001', 'Machine Alpha', 'Barudan', 20, 'Running', 'JOB-001', 850, 125000, '2026-03-10 10:21:55', '2026-03-10 10:21:55'),
('M002', 'Machine Beta', 'ZSK', 15, 'Maintenance', 'JOB-002', 720, 98000, '2026-03-10 10:39:03', '2026-03-10 10:39:03'),
('M003', 'Machine Gamma', 'Tajima', 12, 'Idle', 'JOB-001', 456, 45000, '2026-03-10 09:35:49', '2026-03-13 10:23:27'),
('M004', 'Machine Delta', 'Barudan', 20, 'Running', 'JOB-002', 345, 23, '2026-03-10 10:13:15', '2026-03-13 10:23:13'),
('M005', '23/400 sequence,coding,multi', 'Dolphine', 23, 'Running', 'JOB-002', 345, 1200, '2026-03-13 09:50:00', '2026-03-13 10:23:17');

-- --------------------------------------------------------

--
-- Table structure for table `production_logs`
--

CREATE TABLE `production_logs` (
  `id` int(11) NOT NULL,
  `machine_id` varchar(20) NOT NULL,
  `employee_id` int(11) NOT NULL,
  `shift` enum('Morning','Evening','Night') NOT NULL,
  `log_date` date NOT NULL,
  `start_stitch` bigint(20) NOT NULL DEFAULT 0,
  `end_stitch` bigint(20) NOT NULL,
  `notes` text DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `production_logs`
--

INSERT INTO `production_logs` (`id`, `machine_id`, `employee_id`, `shift`, `log_date`, `start_stitch`, `end_stitch`, `notes`, `created_at`) VALUES
(1, 'M001', 2, 'Morning', '2026-03-09', 0, 124000, 'Running smoothly', '2026-03-09 16:12:34'),
(2, 'M002', 3, 'Evening', '2026-03-09', 0, 98000, 'Completed batch', '2026-03-09 16:12:34'),
(3, 'M001', 2, 'Morning', '2026-03-08', 0, 115000, 'Good production day', '2026-03-09 16:12:34'),
(4, 'M002', 3, 'Evening', '2026-03-08', 0, 92000, 'Minor thread change', '2026-03-09 16:12:34'),
(7, 'M001', 2, 'Night', '2026-03-26', 0, 6778, '', '2026-03-11 16:42:50'),
(8, 'M003', 2, 'Evening', '2026-03-02', 0, 67, '', '2026-03-11 16:43:20'),
(9, 'M001', 2, 'Night', '2026-03-11', 0, 355, '', '2026-03-11 17:01:05'),
(10, 'M004', 5, 'Night', '2026-03-12', 0, 12, '', '2026-03-12 12:47:56'),
(11, 'M001', 2, 'Morning', '2026-03-12', 43, 44236, '2wd', '2026-03-12 12:52:22'),
(13, 'M002', 4, 'Morning', '2026-03-13', 23, 45445, 'machine out let', '2026-03-13 10:57:32');

-- --------------------------------------------------------

--
-- Table structure for table `threads`
--

CREATE TABLE `threads` (
  `id` varchar(20) NOT NULL,
  `color_code` varchar(40) NOT NULL,
  `color_name` varchar(100) NOT NULL,
  `brand` varchar(80) DEFAULT NULL,
  `cones_in_stock` int(11) NOT NULL DEFAULT 0,
  `min_stock` int(11) NOT NULL DEFAULT 5,
  `price_per_cone` decimal(10,2) NOT NULL DEFAULT 0.00,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `threads`
--

INSERT INTO `threads` (`id`, `color_code`, `color_name`, `brand`, `cones_in_stock`, `min_stock`, `price_per_cone`, `created_at`, `updated_at`) VALUES
('T002', 'RAL-5015', 'Sky Blue', 'Madeira', 30, 10, 150.00, '2026-03-09 16:12:34', '2026-03-09 16:12:34'),
('T003', 'RAL-1018', 'Zinc Yellow', 'Madeira', 18, 10, 150.00, '2026-03-09 16:12:34', '2026-03-09 16:44:54'),
('T004', 'RAL-9010', 'Pure White', 'Madeira', 20, 20, 140.00, '2026-03-09 16:12:34', '2026-03-13 12:18:03'),
('T005', 'RAL-9005', 'Jet Black', 'Madeira', 20, 20, 140.00, '2026-03-09 16:12:34', '2026-03-13 12:18:01'),
('T006', 'RAL-6018', 'Yellow Green', 'Madeira', 15, 10, 150.00, '2026-03-09 16:12:34', '2026-03-13 12:17:51'),
('T007', 'RAL-4006', 'Traffic Purple', 'Madeira', 18, 10, 155.00, '2026-03-09 16:12:34', '2026-03-09 16:12:34'),
('T008', 'RAL-2004', 'Pure Orange', 'Madeira', 12, 10, 150.00, '2026-03-09 16:12:34', '2026-03-09 17:50:05');

-- --------------------------------------------------------

--
-- Table structure for table `thread_transactions`
--

CREATE TABLE `thread_transactions` (
  `id` int(11) NOT NULL,
  `thread_id` varchar(20) NOT NULL,
  `change_qty` int(11) NOT NULL,
  `reason` varchar(200) DEFAULT NULL,
  `done_by` int(11) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_active_orders`
-- (See below for the actual view)
--
CREATE TABLE `v_active_orders` (
`id` varchar(30)
,`client_name` varchar(180)
,`design_name` varchar(180)
,`target_qty` int(11)
,`completed_qty` int(11)
,`status` enum('Pending','Sampling','In Production','Completed','Cancelled')
,`deadline` date
);

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_low_stock_threads`
-- (See below for the actual view)
--
CREATE TABLE `v_low_stock_threads` (
`id` varchar(20)
,`color_name` varchar(100)
,`brand` varchar(80)
,`cones_in_stock` int(11)
,`min_stock` int(11)
);

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_machine_utilization`
-- (See below for the actual view)
--
CREATE TABLE `v_machine_utilization` (
`id` varchar(20)
,`name` varchar(120)
,`status` enum('Running','Idle','Maintenance')
,`assigned_job` varchar(30)
,`assigned_employees` bigint(21)
);

-- --------------------------------------------------------

--
-- Structure for view `v_active_orders`
--
DROP TABLE IF EXISTS `v_active_orders`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_active_orders`  AS SELECT `jo`.`id` AS `id`, `jo`.`client_name` AS `client_name`, `d`.`name` AS `design_name`, `jo`.`target_qty` AS `target_qty`, `jo`.`completed_qty` AS `completed_qty`, `jo`.`status` AS `status`, `jo`.`deadline` AS `deadline` FROM (`job_orders` `jo` join `designs` `d` on(`jo`.`design_id` = `d`.`id`)) WHERE `jo`.`status` in ('Pending','Sampling','In Production') ;

-- --------------------------------------------------------

--
-- Structure for view `v_low_stock_threads`
--
DROP TABLE IF EXISTS `v_low_stock_threads`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_low_stock_threads`  AS SELECT `threads`.`id` AS `id`, `threads`.`color_name` AS `color_name`, `threads`.`brand` AS `brand`, `threads`.`cones_in_stock` AS `cones_in_stock`, `threads`.`min_stock` AS `min_stock` FROM `threads` WHERE `threads`.`cones_in_stock` <= `threads`.`min_stock` ;

-- --------------------------------------------------------

--
-- Structure for view `v_machine_utilization`
--
DROP TABLE IF EXISTS `v_machine_utilization`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_machine_utilization`  AS SELECT `m`.`id` AS `id`, `m`.`name` AS `name`, `m`.`status` AS `status`, `m`.`assigned_job` AS `assigned_job`, count(`em`.`employee_id`) AS `assigned_employees` FROM (`machines` `m` left join `employee_machines` `em` on(`m`.`id` = `em`.`machine_id`)) GROUP BY `m`.`id`, `m`.`name`, `m`.`status`, `m`.`assigned_job` ;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `designs`
--
ALTER TABLE `designs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_category` (`category`);

--
-- Indexes for table `employees`
--
ALTER TABLE `employees`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_email` (`email`),
  ADD KEY `idx_role` (`role`),
  ADD KEY `idx_status` (`status`);

--
-- Indexes for table `employee_machines`
--
ALTER TABLE `employee_machines`
  ADD PRIMARY KEY (`employee_id`,`machine_id`),
  ADD KEY `machine_id` (`machine_id`);

--
-- Indexes for table `invoices`
--
ALTER TABLE `invoices`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_client` (`client_name`);

--
-- Indexes for table `job_orders`
--
ALTER TABLE `job_orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `design_id` (`design_id`),
  ADD KEY `machine_id` (`machine_id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_client` (`client_name`),
  ADD KEY `idx_deadline` (`deadline`);

--
-- Indexes for table `machines`
--
ALTER TABLE `machines`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_status` (`status`);

--
-- Indexes for table `production_logs`
--
ALTER TABLE `production_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_date` (`log_date`),
  ADD KEY `idx_machine` (`machine_id`),
  ADD KEY `idx_employee` (`employee_id`);

--
-- Indexes for table `threads`
--
ALTER TABLE `threads`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_stock` (`cones_in_stock`);

--
-- Indexes for table `thread_transactions`
--
ALTER TABLE `thread_transactions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `done_by` (`done_by`),
  ADD KEY `idx_thread` (`thread_id`),
  ADD KEY `idx_date` (`created_at`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `employees`
--
ALTER TABLE `employees`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `production_logs`
--
ALTER TABLE `production_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `thread_transactions`
--
ALTER TABLE `thread_transactions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `employee_machines`
--
ALTER TABLE `employee_machines`
  ADD CONSTRAINT `employee_machines_ibfk_1` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `employee_machines_ibfk_2` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `invoices`
--
ALTER TABLE `invoices`
  ADD CONSTRAINT `invoices_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `job_orders` (`id`);

--
-- Constraints for table `job_orders`
--
ALTER TABLE `job_orders`
  ADD CONSTRAINT `job_orders_ibfk_1` FOREIGN KEY (`design_id`) REFERENCES `designs` (`id`),
  ADD CONSTRAINT `job_orders_ibfk_2` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `production_logs`
--
ALTER TABLE `production_logs`
  ADD CONSTRAINT `production_logs_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`),
  ADD CONSTRAINT `production_logs_ibfk_2` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`);

--
-- Constraints for table `thread_transactions`
--
ALTER TABLE `thread_transactions`
  ADD CONSTRAINT `thread_transactions_ibfk_1` FOREIGN KEY (`thread_id`) REFERENCES `threads` (`id`),
  ADD CONSTRAINT `thread_transactions_ibfk_2` FOREIGN KEY (`done_by`) REFERENCES `employees` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
