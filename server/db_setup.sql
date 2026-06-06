-- DB Setup Script for Biriyom'z Residency
-- You can run this script directly inside phpMyAdmin, MySQL Workbench, or mysql-cli.

CREATE DATABASE IF NOT EXISTS `hotel_manager`;
USE `hotel_manager`;

-- Table structure for bookings
CREATE TABLE IF NOT EXISTS `bookings` (
  `id` VARCHAR(50) NOT NULL,
  `guestName` VARCHAR(100) NOT NULL,
  `numGuests` INT NOT NULL,
  `primaryMobile` VARCHAR(20) NOT NULL,
  `secondaryMobile` VARCHAR(20) DEFAULT NULL,
  `roomNumber` VARCHAR(10) NOT NULL,
  `isPartialDay` TINYINT(1) NOT NULL DEFAULT '0',
  `startDate` VARCHAR(20) DEFAULT NULL,
  `endDate` VARCHAR(20) DEFAULT NULL,
  `partialDate` VARCHAR(20) DEFAULT NULL,
  `checkInTime` VARCHAR(10) NOT NULL,
  `checkOutTime` VARCHAR(10) NOT NULL,
  `bookingMode` VARCHAR(50) NOT NULL,
  `roomType` VARCHAR(50) NOT NULL,
  `comments` TEXT DEFAULT NULL,
  `amountPaid` DECIMAL(10,2) NOT NULL,
  `checkInLogged` VARCHAR(50) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Optional: Insert seed data to get started if database is blank
INSERT INTO `bookings` (
  `id`, `guestName`, `numGuests`, `primaryMobile`, `secondaryMobile`, `roomNumber`,
  `isPartialDay`, `startDate`, `endDate`, `partialDate`, `checkInTime`, `checkOutTime`,
  `bookingMode`, `roomType`, `comments`, `amountPaid`, `checkInLogged`
) VALUES 
('b1', 'John Doe', 2, '(555) 019-2834', '(555) 019-2835', '101', 0, '2026-05-10', '2026-05-14', '', '14:00', '11:00', 'OTA - Booking.com', 'Standard King', 'Requesting room close to elevator. Needs late checkout if possible.', 7200.00, 'May 10, 2026 14:15'),
('b2', 'Sarah Jenkins', 1, '(555) 014-4921', '', '203', 0, '2026-05-08', '2026-05-12', '', '15:30', '11:00', 'Direct Walk-In', 'Deluxe Queen', 'Guest requested extra feather pillows.', 11200.00, 'May 08, 2026 15:30'),
('b3', 'Michael Chang', 3, '(555) 017-7100', '(555) 017-7101', '302', 1, '', '', '2026-05-11', '09:00', '17:00', 'Corporate Booking', 'Executive Suite', 'Day-use for business conference preparation.', 2500.00, 'May 11, 2026 09:05');
