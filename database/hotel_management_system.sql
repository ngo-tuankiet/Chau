-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: localhost    Database: hotel_management_system
-- ------------------------------------------------------
-- Server version	8.4.5
CREATE DATABASE IF NOT EXISTS hotel_management_system
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE hotel_management_system;
/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `booking_groups`
--

DROP TABLE IF EXISTS `booking_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_groups` (
  `booking_group_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `total_price` decimal(12,2) NOT NULL DEFAULT '0.00',
  `payment_status` enum('pending','paid') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`booking_group_id`),
  KEY `booking_groups_user_id_fkey` (`user_id`),
  CONSTRAINT `booking_groups_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_groups`
--

LOCK TABLES `booking_groups` WRITE;
/*!40000 ALTER TABLE `booking_groups` DISABLE KEYS */;
/*!40000 ALTER TABLE `booking_groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_history`
--

DROP TABLE IF EXISTS `booking_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_history` (
  `history_id` int NOT NULL AUTO_INCREMENT,
  `booking_id` int NOT NULL,
  `old_status` enum('pending','confirmed','cancelled','completed') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `new_status` enum('pending','confirmed','cancelled','completed') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `changed_by` int DEFAULT NULL,
  `change_reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`history_id`),
  KEY `booking_history_booking_id_fkey` (`booking_id`),
  KEY `booking_history_changed_by_fkey` (`changed_by`),
  CONSTRAINT `booking_history_booking_id_fkey` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`booking_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `booking_history_changed_by_fkey` FOREIGN KEY (`changed_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_history`
--

LOCK TABLES `booking_history` WRITE;
/*!40000 ALTER TABLE `booking_history` DISABLE KEYS */;
INSERT INTO `booking_history` VALUES (7,8,NULL,'pending',10,'Khách hàng tạo booking','2025-12-01 21:53:22'),(8,8,'pending','confirmed',9,'Admin xác nhận đặt phòng','2025-12-01 21:53:22'),(9,9,NULL,'pending',11,'Khách hàng tạo booking','2025-12-01 21:53:22');
/*!40000 ALTER TABLE `booking_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_services`
--

DROP TABLE IF EXISTS `booking_services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_services` (
  `booking_service_id` int NOT NULL AUTO_INCREMENT,
  `booking_id` int NOT NULL,
  `service_id` int NOT NULL,
  `quantity` int NOT NULL DEFAULT '1',
  `price` decimal(10,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `note` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`booking_service_id`),
  KEY `booking_services_booking_id_fkey` (`booking_id`),
  KEY `booking_services_service_id_fkey` (`service_id`),
  CONSTRAINT `booking_services_booking_id_fkey` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`booking_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `booking_services_service_id_fkey` FOREIGN KEY (`service_id`) REFERENCES `services` (`service_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_services`
--

LOCK TABLES `booking_services` WRITE;
/*!40000 ALTER TABLE `booking_services` DISABLE KEYS */;
INSERT INTO `booking_services` VALUES (7,9,17,1,500000.00,'2025-12-01 21:53:22','2025-12-01 21:53:22',NULL),(8,9,18,2,700000.00,'2025-12-01 21:53:22','2025-12-01 21:53:22',NULL),(9,10,17,1,500000.00,'2025-12-01 21:53:22','2025-12-01 21:53:22',NULL),(10,11,19,1,100000.00,'2025-12-03 02:08:44','2025-12-03 02:08:44',NULL),(11,11,17,1,500000.00,'2025-12-03 02:08:44','2025-12-03 02:08:44',NULL),(12,12,17,1,500000.00,'2025-12-04 21:25:55','2025-12-04 21:25:55',NULL),(13,12,18,1,350000.00,'2025-12-04 21:25:55','2025-12-04 21:25:55',NULL),(14,13,17,1,500000.00,'2025-12-04 21:26:02','2025-12-04 21:26:02',NULL),(15,13,18,1,350000.00,'2025-12-04 21:26:02','2025-12-04 21:26:02',NULL),(16,14,17,1,500000.00,'2025-12-04 21:40:47','2025-12-04 21:40:47',NULL),(17,14,18,1,350000.00,'2025-12-04 21:40:47','2025-12-04 21:40:47',NULL),(18,15,17,1,500000.00,'2025-12-04 21:41:34','2025-12-04 21:41:34',NULL),(19,15,18,1,350000.00,'2025-12-04 21:41:34','2025-12-04 21:41:34',NULL),(20,16,19,1,100000.00,'2025-12-04 21:45:07','2025-12-04 21:45:07',NULL),(21,16,20,1,200000.00,'2025-12-04 21:45:08','2025-12-04 21:45:08',NULL),(22,11,23,1,450000.00,'2025-12-21 10:08:35','2025-12-21 10:08:35',NULL),(23,11,24,1,100000.00,'2025-12-21 10:09:31','2025-12-21 10:09:31',NULL),(24,17,17,1,500000.00,'2025-12-21 10:10:49','2025-12-21 10:10:49',NULL),(25,17,19,1,100000.00,'2025-12-21 10:10:49','2025-12-21 10:10:49',NULL),(26,18,17,1,500000.00,'2025-12-21 10:19:12','2025-12-21 10:19:12',NULL),(27,18,19,1,100000.00,'2025-12-21 10:19:12','2025-12-21 10:19:12',NULL);
/*!40000 ALTER TABLE `booking_services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `booking_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `room_id` int NOT NULL,
  `check_in_date` date NOT NULL,
  `check_out_date` date NOT NULL,
  `adults` int NOT NULL DEFAULT '1',
  `children` int NOT NULL DEFAULT '0',
  `total_price` decimal(10,2) NOT NULL,
  `booking_status` enum('pending','confirmed','cancelled','completed') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `guest_first_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `guest_last_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `guest_email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `guest_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `special_requests` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `promotion_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `hold_expired_at` datetime DEFAULT NULL,
  `booking_group_id` int DEFAULT NULL,
  `order_id` int DEFAULT NULL,
  PRIMARY KEY (`booking_id`),
  KEY `bookings_user_id_fkey` (`user_id`),
  KEY `bookings_room_id_fkey` (`room_id`),
  KEY `bookings_promotion_id_fkey` (`promotion_id`),
  KEY `bookings_booking_group_id_fkey` (`booking_group_id`),
  KEY `bookings_order_id_fkey` (`order_id`),
  CONSTRAINT `bookings_booking_group_id_fkey` FOREIGN KEY (`booking_group_id`) REFERENCES `booking_groups` (`booking_group_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `bookings_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `bookings_promotion_id_fkey` FOREIGN KEY (`promotion_id`) REFERENCES `promotions` (`promotion_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `bookings_room_id_fkey` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`room_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `bookings_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` VALUES (8,10,59,'2025-12-01','2025-12-03',2,0,1620000.00,'confirmed','Văn A','Nguyễn','nguyenvana@gmail.com','0912345678','Phòng tầng cao, view đẹp',NULL,'2025-12-01 21:53:22','2025-12-01 21:53:22',NULL,NULL,6),(9,11,69,'2025-12-15','2025-12-18',2,1,4500000.00,'pending','Thị B','Trần','tranthib@gmail.com','0923456789',NULL,NULL,'2025-12-01 21:53:22','2025-12-01 21:53:22',NULL,NULL,7),(10,NULL,77,'2025-12-20','2025-12-22',2,0,5000000.00,'pending','Văn C','Lê','levanc@gmail.com','0934567890','Tầng cao, yên tĩnh',NULL,'2025-12-01 21:53:22','2025-12-01 21:53:22','2025-12-02 05:13:22',NULL,NULL),(11,13,77,'2025-12-03','2025-12-04',1,0,3050000.00,'confirmed','Nguyễn','Dương','duong@gmail.com','0367805248',NULL,NULL,'2025-12-03 02:08:44','2025-12-21 10:09:31',NULL,NULL,8),(12,13,59,'2025-12-18','2025-12-19',1,0,800000.00,'pending','Nguyễn','Dương','duong@gmail.com','0367805248',NULL,NULL,'2025-12-04 21:25:55','2025-12-04 21:25:55',NULL,NULL,9),(13,13,59,'2025-12-18','2025-12-19',1,0,800000.00,'confirmed','Nguyễn','Dương','duong@gmail.com','0367805248',NULL,NULL,'2025-12-04 21:26:02','2025-12-17 03:44:48',NULL,NULL,10),(14,13,59,'2025-12-18','2025-12-19',1,0,800000.00,'pending','Nguyễn','Dương','duong@gmail.com','0367805248',NULL,NULL,'2025-12-04 21:40:47','2025-12-04 21:40:47',NULL,NULL,11),(15,13,59,'2025-12-18','2025-12-19',1,0,800000.00,'confirmed','Nguyễn','Dương','duong@gmail.com','0367805248',NULL,NULL,'2025-12-04 21:41:34','2025-12-17 03:44:40',NULL,NULL,12),(16,13,59,'2025-12-05','2025-12-06',1,0,800000.00,'confirmed','Nguyễn','Dương','duong@gmail.com','0367805248',NULL,NULL,'2025-12-04 21:45:07','2025-12-17 00:30:30',NULL,NULL,13),(17,15,59,'2025-12-22','2025-12-23',1,0,800000.00,'pending','Dương Hải','Nguyễn ','duong27@hotel.com','0367805247',NULL,NULL,'2025-12-21 10:10:49','2025-12-21 10:10:49',NULL,NULL,14),(18,15,59,'2025-12-22','2025-12-23',1,0,1400000.00,'pending','Dương Hải','Nguyễn ','duong27@hotel.com','0367805247',NULL,NULL,'2025-12-21 10:19:12','2025-12-21 10:19:12',NULL,NULL,15);
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `order_id` int NOT NULL AUTO_INCREMENT,
  `order_code` int NOT NULL,
  `status` enum('pending','confirmed','cancelled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `user_id` int NOT NULL,
  `payment_method` enum('cash','bank_transfer') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'cash',
  `payment_status` enum('pending','paid','failed','partial') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `expired_at` datetime(3) NOT NULL,
  PRIMARY KEY (`order_id`),
  UNIQUE KEY `orders_pk_2` (`order_code`),
  KEY `orders_user_id_fkey` (`user_id`),
  CONSTRAINT `orders_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (6,100001,'confirmed',1620000.00,10,'bank_transfer','paid','2025-12-01 21:53:22','2025-12-01 21:53:22','2025-12-01 03:00:00.000'),(7,100002,'pending',4500000.00,11,'cash','pending','2025-12-01 21:53:22','2025-12-01 21:53:22','2025-12-15 07:00:00.000'),(8,923553,'pending',3100000.00,13,'cash','pending','2025-12-03 02:08:44','2025-12-03 02:08:44','2025-12-03 09:18:43.553'),(9,755372,'pending',1650000.00,13,'bank_transfer','pending','2025-12-04 21:25:55','2025-12-04 21:25:55','2025-12-05 04:35:55.371'),(10,761640,'pending',1650000.00,13,'bank_transfer','pending','2025-12-04 21:26:02','2025-12-04 21:26:02','2025-12-05 04:36:01.640'),(11,646889,'pending',1650000.00,13,'bank_transfer','pending','2025-12-04 21:40:47','2025-12-04 21:40:47','2025-12-05 04:50:46.889'),(12,693748,'pending',1650000.00,13,'bank_transfer','pending','2025-12-04 21:41:34','2025-12-04 21:41:34','2025-12-05 04:51:33.748'),(13,907480,'pending',1100000.00,13,'bank_transfer','pending','2025-12-04 21:45:07','2025-12-04 21:45:08','2025-12-05 04:55:07.480'),(14,48625,'pending',1400000.00,15,'bank_transfer','pending','2025-12-21 10:10:49','2025-12-21 10:10:49','2025-12-21 17:20:48.623'),(15,552046,'pending',1400000.00,15,'bank_transfer','pending','2025-12-21 10:19:12','2025-12-21 10:19:12','2025-12-21 17:29:12.046');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment_transactions`
--

DROP TABLE IF EXISTS `payment_transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payment_transactions` (
  `transaction_id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `transaction_code` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `payment_method` enum('cash','bank_transfer') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `transaction_status` enum('pending','success','failed','refunded') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `payment_gateway` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gateway_response` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `paid_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`transaction_id`),
  UNIQUE KEY `payment_transactions_transaction_code_key` (`transaction_code`),
  KEY `payment_transactions_order_id_fkey` (`order_id`),
  CONSTRAINT `payment_transactions_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment_transactions`
--

LOCK TABLES `payment_transactions` WRITE;
/*!40000 ALTER TABLE `payment_transactions` DISABLE KEYS */;
INSERT INTO `payment_transactions` VALUES (5,6,'TXN20251101001',1620000.00,'bank_transfer','success','PayOS','{\"status\":\"success\",\"message\":\"Payment completed\"}','2025-10-31 20:30:00','2025-12-01 21:53:22'),(6,7,'TXN20251110001',4500000.00,'cash','pending',NULL,NULL,NULL,'2025-12-01 21:53:22');
/*!40000 ALTER TABLE `payment_transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `promotions`
--

DROP TABLE IF EXISTS `promotions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `promotions` (
  `promotion_id` int NOT NULL AUTO_INCREMENT,
  `promotion_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `promotion_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `promotion_type` enum('percentage','fixed_amount','free_service') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'percentage',
  `discount_value` decimal(10,2) NOT NULL,
  `start_date` datetime NOT NULL,
  `end_date` datetime NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`promotion_id`),
  UNIQUE KEY `promotion_code` (`promotion_code`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `promotions`
--

LOCK TABLES `promotions` WRITE;
/*!40000 ALTER TABLE `promotions` DISABLE KEYS */;
INSERT INTO `promotions` VALUES (9,'NEWCUSTOMER','Giảm giá khách hàng mới','Giảm 10% cho khách hàng đặt phòng lần đầu','percentage',10.00,'2025-01-01 00:00:00','2025-12-31 00:00:00',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(10,'SUMMER2025','Ưu đãi mùa hè','Giảm 500.000đ cho đơn hàng trên 3.000.000đ','fixed_amount',500000.00,'2025-06-01 00:00:00','2025-08-31 00:00:00',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(11,'VIP2025','Ưu đãi VIP','Giảm 15% cho khách hàng VIP','percentage',15.00,'2025-01-01 00:00:00','2025-12-31 00:00:00',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(12,'FREESPA','Tặng dịch vụ Spa','Tặng 1 buổi Spa khi đặt phòng Suite','free_service',350000.00,'2025-01-01 00:00:00','2025-12-31 00:00:00',1,'2025-12-01 21:53:22','2025-12-01 21:53:22');
/*!40000 ALTER TABLE `promotions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `room_hold`
--

DROP TABLE IF EXISTS `room_hold`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `room_hold` (
  `room_hold_id` int NOT NULL AUTO_INCREMENT,
  `room_id` int NOT NULL,
  `check_in_date` date NOT NULL,
  `check_out_date` date NOT NULL,
  `expired_at` datetime(6) NOT NULL,
  `hold_by_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`room_hold_id`),
  KEY `room_hold_room_id_fkey` (`room_id`),
  KEY `room_hold_hold_by_id_fkey` (`hold_by_id`),
  CONSTRAINT `room_hold_hold_by_id_fkey` FOREIGN KEY (`hold_by_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `room_hold_room_id_fkey` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`room_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `room_hold`
--

LOCK TABLES `room_hold` WRITE;
/*!40000 ALTER TABLE `room_hold` DISABLE KEYS */;
INSERT INTO `room_hold` VALUES (3,82,'2025-12-25','2025-12-28','2025-12-02 05:08:21.938000',10,'2025-12-01 21:53:22');
/*!40000 ALTER TABLE `room_hold` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `room_promotions`
--

DROP TABLE IF EXISTS `room_promotions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `room_promotions` (
  `room_promotion_id` int NOT NULL AUTO_INCREMENT,
  `room_type_id` int NOT NULL,
  `promotion_id` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`room_promotion_id`),
  UNIQUE KEY `room_promotions_room_type_id_promotion_id_key` (`room_type_id`,`promotion_id`),
  KEY `room_promotions_promotion_id_fkey` (`promotion_id`),
  CONSTRAINT `room_promotions_promotion_id_fkey` FOREIGN KEY (`promotion_id`) REFERENCES `promotions` (`promotion_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `room_promotions_room_type_id_fkey` FOREIGN KEY (`room_type_id`) REFERENCES `room_types` (`room_type_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `room_promotions`
--

LOCK TABLES `room_promotions` WRITE;
/*!40000 ALTER TABLE `room_promotions` DISABLE KEYS */;
INSERT INTO `room_promotions` VALUES (9,9,9,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(10,10,10,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(11,11,11,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(12,11,12,'2025-12-01 21:53:22','2025-12-01 21:53:22');
/*!40000 ALTER TABLE `room_promotions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `room_services`
--

DROP TABLE IF EXISTS `room_services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `room_services` (
  `room_service_id` int NOT NULL AUTO_INCREMENT,
  `room_type_id` int NOT NULL,
  `service_id` int NOT NULL,
  `is_included` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`room_service_id`),
  UNIQUE KEY `room_services_room_type_id_service_id_key` (`room_type_id`,`service_id`),
  KEY `room_services_service_id_fkey` (`service_id`),
  CONSTRAINT `room_services_room_type_id_fkey` FOREIGN KEY (`room_type_id`) REFERENCES `room_types` (`room_type_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `room_services_service_id_fkey` FOREIGN KEY (`service_id`) REFERENCES `services` (`service_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `room_services`
--

LOCK TABLES `room_services` WRITE;
/*!40000 ALTER TABLE `room_services` DISABLE KEYS */;
INSERT INTO `room_services` VALUES (17,9,15,1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(18,10,15,1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(19,10,16,1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(20,11,15,1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(21,11,16,1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(22,11,19,1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(23,12,15,1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(24,12,16,1,'2025-12-01 21:53:22','2025-12-01 21:53:22');
/*!40000 ALTER TABLE `room_services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `room_type_images`
--

DROP TABLE IF EXISTS `room_type_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `room_type_images` (
  `image_id` int NOT NULL AUTO_INCREMENT,
  `room_type_id` int NOT NULL,
  `image_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `image_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `image_size` int DEFAULT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT '0',
  `display_order` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`image_id`),
  KEY `room_type_images_room_type_id_fkey` (`room_type_id`),
  CONSTRAINT `room_type_images_room_type_id_fkey` FOREIGN KEY (`room_type_id`) REFERENCES `room_types` (`room_type_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `room_type_images`
--

LOCK TABLES `room_type_images` WRITE;
/*!40000 ALTER TABLE `room_type_images` DISABLE KEYS */;
INSERT INTO `room_type_images` VALUES (17,9,'https://images.unsplash.com/photo-1611892440504-42a792e24d32','standard-room-1.jpg',NULL,1,1,'2025-12-01 21:53:22'),(18,9,'https://images.unsplash.com/photo-1631049307264-da0ec9d70304','standard-room-2.jpg',NULL,0,2,'2025-12-01 21:53:22'),(19,10,'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b','deluxe-room-1.jpg',NULL,1,1,'2025-12-01 21:53:22'),(20,10,'https://images.unsplash.com/photo-1590490360182-c33d57733427','deluxe-room-2.jpg',NULL,0,2,'2025-12-01 21:53:22'),(21,11,'https://images.unsplash.com/photo-1566665797739-1674de7a421a','suite-room-1.jpg',NULL,1,1,'2025-12-01 21:53:22'),(22,11,'https://images.unsplash.com/photo-1578683010236-d716f9a3f461','suite-room-2.jpg',NULL,0,2,'2025-12-01 21:53:22'),(23,12,'https://images.unsplash.com/photo-1598928506311-c55ded91a20c','family-room-1.jpg',NULL,0,1,'2025-12-01 21:53:22'),(24,12,'https://images.unsplash.com/photo-1596436889106-be35e843f974','family-room-2.jpg',NULL,1,2,'2025-12-01 21:53:22'),(25,12,'/api/uploads/room-types/room-type-1765964726751-167721594.webp','family-suite-la-gi.webp',63336,0,3,'2025-12-17 02:45:27');
/*!40000 ALTER TABLE `room_type_images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `room_types`
--

DROP TABLE IF EXISTS `room_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `room_types` (
  `room_type_id` int NOT NULL AUTO_INCREMENT,
  `type_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `max_occupancy` int NOT NULL,
  `base_price` decimal(10,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `max_adult` int DEFAULT NULL,
  `max_children` int DEFAULT NULL,
  PRIMARY KEY (`room_type_id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `room_types`
--

LOCK TABLES `room_types` WRITE;
/*!40000 ALTER TABLE `room_types` DISABLE KEYS */;
INSERT INTO `room_types` VALUES (9,'Standard','Phòng tiêu chuẩn với đầy đủ tiện nghi cơ bản. Diện tích 25m², giường đôi, view thành phố.',2,800000.00,'2025-12-01 21:53:22','2025-12-01 21:53:22',1,2,1),(10,'Deluxe','Phòng cao cấp với không gian rộng rãi. Diện tích 35m², giường king size, ban công view biển.',3,1500000.00,'2025-12-01 21:53:22','2025-12-01 21:53:22',1,2,2),(11,'Suite','Phòng suite sang trọng với phòng khách riêng. Diện tích 50m², 2 phòng ngủ, view toàn cảnh.',4,2500000.00,'2025-12-01 21:53:22','2025-12-01 21:53:22',1,3,2),(12,'Family','Phòng gia đình rộng rãi cho 2 thế hệ. Diện tích 45m², 2 giường đôi, phòng khách nhỏ.',5,2000000.00,'2025-12-01 21:53:22','2025-12-01 21:53:22',1,4,3);
/*!40000 ALTER TABLE `room_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rooms`
--

DROP TABLE IF EXISTS `rooms`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `rooms` (
  `room_id` int NOT NULL AUTO_INCREMENT,
  `room_number` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `room_type_id` int NOT NULL,
  `floor` int NOT NULL,
  `status` enum('available','occupied','maintenance') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'available',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`room_id`),
  UNIQUE KEY `room_number` (`room_number`),
  KEY `rooms_room_type_id_fkey` (`room_type_id`),
  CONSTRAINT `rooms_room_type_id_fkey` FOREIGN KEY (`room_type_id`) REFERENCES `room_types` (`room_type_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=88 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rooms`
--

LOCK TABLES `rooms` WRITE;
/*!40000 ALTER TABLE `rooms` DISABLE KEYS */;
INSERT INTO `rooms` VALUES (59,'101',9,1,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(60,'102',9,1,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(61,'103',9,1,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(62,'104',9,1,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(63,'105',9,1,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(64,'106',9,1,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(65,'107',9,1,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(66,'108',9,1,'occupied',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(67,'109',9,1,'maintenance',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(68,'1010',9,1,'maintenance',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(69,'201',10,2,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(70,'202',10,2,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(71,'203',10,2,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(72,'204',10,2,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(73,'205',10,2,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(74,'206',10,2,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(75,'207',10,2,'occupied',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(76,'208',10,2,'occupied',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(77,'301',11,3,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(78,'302',11,3,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(79,'303',11,3,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(80,'304',11,3,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(81,'305',11,3,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(82,'401',12,4,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(83,'402',12,4,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(84,'403',12,4,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(85,'404',12,4,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(86,'405',12,4,'occupied',1,'2025-12-01 21:53:22','2025-12-01 21:53:22'),(87,'406',12,4,'available',1,'2025-12-01 21:53:22','2025-12-01 21:53:22');
/*!40000 ALTER TABLE `rooms` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `services`
--

DROP TABLE IF EXISTS `services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `services` (
  `service_id` int NOT NULL AUTO_INCREMENT,
  `service_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `price` decimal(10,2) NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `service_type` enum('room','additional') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`service_id`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `services`
--

LOCK TABLES `services` WRITE;
/*!40000 ALTER TABLE `services` DISABLE KEYS */;
INSERT INTO `services` VALUES (15,'WiFi miễn phí','Wifi tốc độ cao trong phòng',0.00,1,'room','2025-12-01 21:53:22','2025-12-01 21:53:22'),(16,'Bữa sáng buffet','Buffet sáng đa dạng món Á - Âu',150000.00,1,'room','2025-12-01 21:53:22','2025-12-01 21:53:22'),(17,'Đưa đón sân bay','Dịch vụ đưa đón sân bay 2 chiều',500000.00,1,'additional','2025-12-01 21:53:22','2025-12-01 21:53:22'),(18,'Spa & Massage','Dịch vụ massage thư giãn 60 phút',350000.00,1,'additional','2025-12-01 21:53:22','2025-12-01 21:53:22'),(19,'Giặt là','Dịch vụ giặt là cao cấp',100000.00,1,'additional','2025-12-01 21:53:22','2025-12-01 21:53:22'),(20,'Phòng gym','Sử dụng phòng gym với đầy đủ trang thiết bị hiện đại',200000.00,1,'additional','2025-12-01 21:53:22','2025-12-01 21:53:22'),(21,'Bể bơi','Sử dụng bể bơi ngoài trời view đẹp',150000.00,1,'additional','2025-12-01 21:53:22','2025-12-01 21:53:22'),(22,'Minibar cao cấp','Minibar với đồ uống và snack cao cấp',300000.00,1,'additional','2025-12-01 21:53:22','2025-12-01 21:53:22'),(23,'Bữa tối phục vụ tại phòng','Set bữa tối 3 món phục vụ tại phòng',450000.00,1,'additional','2025-12-01 21:53:22','2025-12-01 21:53:22'),(24,'Dọn vệ sinh','okeee',100000.00,1,'additional','2025-12-15 04:10:00','2025-12-15 04:10:00');
/*!40000 ALTER TABLE `services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_conditions`
--

DROP TABLE IF EXISTS `user_conditions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_conditions` (
  `condition_id` int NOT NULL AUTO_INCREMENT,
  `condition_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `min_bookings` int DEFAULT NULL,
  `min_total_spent` decimal(10,2) DEFAULT NULL,
  `user_type` enum('new','regular','vip') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`condition_id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_conditions`
--

LOCK TABLES `user_conditions` WRITE;
/*!40000 ALTER TABLE `user_conditions` DISABLE KEYS */;
INSERT INTO `user_conditions` VALUES (7,'Khách hàng mới','Áp dụng cho khách hàng đặt phòng lần đầu',0,0.00,'new','2025-12-01 21:53:22','2025-12-01 21:53:22'),(8,'Khách hàng thân thiết','Đã đặt từ 3 lần trở lên',3,5000000.00,'regular','2025-12-01 21:53:22','2025-12-01 21:53:22'),(9,'Khách hàng VIP','Đã đặt từ 10 lần và chi tiêu trên 20 triệu',10,20000000.00,'vip','2025-12-01 21:53:22','2025-12-01 21:53:22');
/*!40000 ALTER TABLE `user_conditions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_promotions`
--

DROP TABLE IF EXISTS `user_promotions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_promotions` (
  `user_promotion_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `promotion_id` int NOT NULL,
  `condition_id` int DEFAULT NULL,
  `is_used` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `used_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`user_promotion_id`),
  KEY `user_promotions_user_id_fkey` (`user_id`),
  KEY `user_promotions_promotion_id_fkey` (`promotion_id`),
  KEY `user_promotions_condition_id_fkey` (`condition_id`),
  CONSTRAINT `user_promotions_condition_id_fkey` FOREIGN KEY (`condition_id`) REFERENCES `user_conditions` (`condition_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `user_promotions_promotion_id_fkey` FOREIGN KEY (`promotion_id`) REFERENCES `promotions` (`promotion_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_promotions_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_promotions`
--

LOCK TABLES `user_promotions` WRITE;
/*!40000 ALTER TABLE `user_promotions` DISABLE KEYS */;
INSERT INTO `user_promotions` VALUES (7,10,9,7,1,'2025-12-01 21:53:22','2025-10-31 20:00:00'),(8,11,10,8,0,'2025-12-01 21:53:22',NULL),(9,11,11,8,0,'2025-12-01 21:53:22',NULL);
/*!40000 ALTER TABLE `user_promotions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `first_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone_number` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `date_of_birth` date DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `role` enum('admin','user','guest') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'user',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `phone_number` (`phone_number`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (9,'admin','$2b$10$B0Tb0vXLs5LM1ba2QJmRXuaB5XG19Ah/JmoJJWBcShxUJcsnXaTrq','admin@hotel.com','Admin','System','0901234567','Hà Nội, Việt Nam',NULL,1,'admin','2025-12-01 21:53:22','2025-12-01 21:53:22'),(10,'nguyenvana','$2b$10$B0Tb0vXLs5LM1ba2QJmRXuaB5XG19Ah/JmoJJWBcShxUJcsnXaTrq','nguyenvana@gmail.com','Văn A','Nguyễn','0912345678','Quận 1, TP.HCM','1990-05-15',1,'user','2025-12-01 21:53:22','2025-12-01 21:53:22'),(11,'tranthib','$2b$10$B0Tb0vXLs5LM1ba2QJmRXuaB5XG19Ah/JmoJJWBcShxUJcsnXaTrq','tranthib@gmail.com','Thị B','Trần','0923456789','Quận 3, TP.HCM','1995-08-20',1,'user','2025-12-01 21:53:22','2025-12-01 21:53:22'),(12,'guest_levanc',NULL,'levanc@gmail.com','Văn C','Lê','0934567890',NULL,NULL,1,'guest','2025-12-01 21:53:22','2025-12-01 21:53:22'),(13,'duong','$2b$10$pyDC2mG37l3OJDHCQ.5kZuCBQBf.XWSjxjIWKQUc5ozJCfNFl222S','duong@gmail.com','Nguyễn','Dương','0367805248',NULL,NULL,1,'user','2025-12-03 09:08:19','2025-12-03 09:08:19'),(15,'duong27','$2b$10$IowI65Gq5d4cWqDsGPKy6e7/VUibQxloinEdy/TJukjZ8hoi0F0rC','duong27@hotel.com','Dương Hải','Nguyễn ','0367805247',NULL,NULL,1,'guest','2025-12-15 10:41:31','2025-12-15 10:41:31');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-12-22  0:21:00
