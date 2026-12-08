-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3307
-- Generation Time: Jul 01, 2026 at 08:32 AM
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
-- Database: `linka`
--

-- --------------------------------------------------------

--
-- Table structure for table `department`
--

CREATE TABLE `department` (
  `ID` int(11) NOT NULL,
  `NAME` varchar(225) NOT NULL,
  `DESCRIPTION` varchar(225) NOT NULL
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `department`
--

INSERT INTO `department` (`ID`, `NAME`, `DESCRIPTION`) VALUES
(1, 'Finance', 'Managing Company finances'),
(2, 'Information Technology', 'Managing IT Infrastructure');

-- --------------------------------------------------------

--
-- Table structure for table `employees`
--

CREATE TABLE `employees` (
  `EMP_ID` int(11) NOT NULL,
  `NAME` varchar(225) DEFAULT NULL,
  `EMAIL` varchar(225) NOT NULL,
  `PHONENUMBER` varchar(12) NOT NULL,
  `DEPARTMENT` varchar(255) NOT NULL,
  `ADDRESS` varchar(255) NOT NULL,
  `PASSWORD` varchar(255) NOT NULL,
  `REMEMBER_TOKEN` varchar(255) DEFAULT NULL,
  `TOKEN_EXPIRY` datetime NOT NULL,
  `CONFIRM_PASSWORD` varchar(255) NOT NULL,
  `ROLE` enum('super-admin','admin','employee') NOT NULL DEFAULT 'employee',
  `JOIN_DATE` date NOT NULL DEFAULT curdate()
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `employees`
--

INSERT INTO `employees` (`EMP_ID`, `NAME`, `EMAIL`, `PHONENUMBER`, `DEPARTMENT`, `ADDRESS`, `PASSWORD`, `REMEMBER_TOKEN`, `TOKEN_EXPIRY`, `CONFIRM_PASSWORD`, `ROLE`, `JOIN_DATE`) VALUES
(1, 'Gomolemo', 'gomo@linka.co.za', '0879702706', 'Information Technology', '54 Putfontein Road, Van Rhyn Small Holdings.', '$2y$10$4xOe/gKNiaHxIwHf5AOZDONhWn2dXd.ribFhIuwmgrMmg23aAjUHy', NULL, '0000-00-00 00:00:00', '$2y$10$4xOe/gKNiaHxIwHf5AOZDONhWn2dXd.ribFhIuwmgrMmg23aAjUHy', 'employee', '2026-06-22'),
(2, 'Mark', 'mark@linka.co.za', '', '', '', '$2y$10$yj69zhu1D6tReLBhqnLOauJg5DZm8c7vuhabQofabL770nnISxSr2', NULL, '0000-00-00 00:00:00', '$2y$10$yj69zhu1D6tReLBhqnLOauJg5DZm8c7vuhabQofabL770nnISxSr2', 'employee', '2026-06-22'),
(4, 'Xoli', 'xoli@linka.co.za', '', '', '', '$2y$10$Hc5yMYLMxNYnvgjZnSS1o.C7vkEk2l7OXsMJng7ODDIglX3L79va2', '5409d2087b33848e5538c68694284bd37f0301686be27e5e8c19f56fd9642865', '2026-06-29 09:38:28', '$2y$10$Hc5yMYLMxNYnvgjZnSS1o.C7vkEk2l7OXsMJng7ODDIglX3L79va2', 'admin', '2026-06-22');

-- --------------------------------------------------------

--
-- Table structure for table `employer`
--

CREATE TABLE `employer` (
  `ID` int(11) NOT NULL,
  `NAME` varchar(255) NOT NULL,
  `EMAIL` varchar(225) NOT NULL,
  `PASS` varchar(255) NOT NULL,
  `CONFIRM_PASS` varchar(255) NOT NULL,
  `REMEMBER_TOKEN` varchar(255) DEFAULT NULL,
  `TOKEN_EXPIRY` datetime NOT NULL,
  `ROLE` enum('super-admin','admin','employee') DEFAULT 'employee',
  `PHONENUMBER` varchar(255) NOT NULL,
  `ADDRESS` varchar(255) NOT NULL
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `employer`
--

INSERT INTO `employer` (`ID`, `NAME`, `EMAIL`, `PASS`, `CONFIRM_PASS`, `REMEMBER_TOKEN`, `TOKEN_EXPIRY`, `ROLE`, `PHONENUMBER`, `ADDRESS`) VALUES
(1, 'Super A', 'supera@linka.co.za', '$2y$10$DkHKBmFYfXpK9sNqzgwL4.6PuIfz3I6908p8H8zyLMJkDBK6VKnHy', '$2y$10$WwIpzZjeaXompyrUYIfwFu8/a6eb7.u.XCdVjvI0fRE7sF4oJbY/2', 'f765f3788becfc57230526558c26f738f80972bb3c0c23c361832c778d5df3bb', '2026-06-29 09:43:11', 'super-admin', '0879702706', 'Kempton Park');

-- --------------------------------------------------------

--
-- Table structure for table `holidays`
--

CREATE TABLE `holidays` (
  `HOLIDAY_ID` int(11) NOT NULL,
  `HOLIDAY_NAME` varchar(255) NOT NULL,
  `HOLIDAY_DATE` date NOT NULL
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `holidays`
--

INSERT INTO `holidays` (`HOLIDAY_ID`, `HOLIDAY_NAME`, `HOLIDAY_DATE`) VALUES
(1, 'New Year', '2026-01-01'),
(2, 'Human Rights Day', '2026-03-21'),
(3, 'Freedom Day', '2026-04-27'),
(4, 'Workers Day', '2026-05-01'),
(5, 'Youth Day', '2026-06-16'),
(6, 'National Womens Day', '2026-08-09'),
(7, 'National Womens Day Observed', '2026-08-10'),
(8, 'Heritage Day', '2026-09-24'),
(9, 'Day Of Reconciliation', '2026-12-16'),
(10, 'Christmas Day', '2026-12-25'),
(11, 'Day Of Goodwill', '2026-12-26');

-- --------------------------------------------------------

--
-- Table structure for table `leaves`
--

CREATE TABLE `leaves` (
  `LEAVE_ID` int(11) NOT NULL,
  `EMP_ID` int(11) NOT NULL,
  `EMPLOYEE_NAME` varchar(225) NOT NULL,
  `START_DATE` date NOT NULL,
  `END_DATE` date NOT NULL,
  `APPLIED_DATE` date NOT NULL,
  `DURATION` int(11) NOT NULL,
  `LEAVE_TYPE` varchar(225) NOT NULL,
  `PENDING` varchar(255) DEFAULT 'Waiting For Approval',
  `APPROVED_BY` varchar(255) DEFAULT NULL,
  `ACTION_DATE` date DEFAULT NULL,
  `MESSAGE` text NOT NULL
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `leaves`
--

INSERT INTO `leaves` (`LEAVE_ID`, `EMP_ID`, `EMPLOYEE_NAME`, `START_DATE`, `END_DATE`, `APPLIED_DATE`, `DURATION`, `LEAVE_TYPE`, `PENDING`, `APPROVED_BY`, `ACTION_DATE`, `MESSAGE`) VALUES
(1, 1, 'Gomolemo', '2026-06-23', '2026-06-26', '2026-06-22', 4, 'Other', 'Approved', 'Admin', '2026-06-22', 'yes'),
(2, 4, 'Xoli', '2026-06-22', '2026-06-26', '2026-06-22', 5, 'Family Responsibility', 'Rejected', 'Super Admin', '2026-06-22', 'No, You can\'t take leave');

-- --------------------------------------------------------

--
-- Table structure for table `markattendance`
--

CREATE TABLE `markattendance` (
  `ATTENDANCE_ID` int(11) NOT NULL,
  `EMP_ID` int(11) DEFAULT NULL,
  `ACTUAL_DATE` date DEFAULT NULL,
  `CLOCK_IN` time DEFAULT NULL,
  `CLOCK_OUT` time DEFAULT NULL,
  `STATE` enum('Present','Absent','Late','Half-Day') NOT NULL DEFAULT 'Absent',
  `IS_LATE` tinyint(1) NOT NULL DEFAULT 0,
  `IS_HALF_DAY` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `markattendance`
--

INSERT INTO `markattendance` (`ATTENDANCE_ID`, `EMP_ID`, `ACTUAL_DATE`, `CLOCK_IN`, `CLOCK_OUT`, `STATE`, `IS_LATE`, `IS_HALF_DAY`) VALUES
(1, 1, '2026-06-22', '09:36:26', '09:36:37', 'Half-Day', 1, 1),
(2, 4, '2026-06-22', '09:39:36', '09:39:37', 'Half-Day', 1, 1);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `department`
--
ALTER TABLE `department`
  ADD PRIMARY KEY (`ID`);

--
-- Indexes for table `employees`
--
ALTER TABLE `employees`
  ADD PRIMARY KEY (`EMP_ID`),
  ADD UNIQUE KEY `EMAIL` (`EMAIL`);

--
-- Indexes for table `employer`
--
ALTER TABLE `employer`
  ADD PRIMARY KEY (`ID`),
  ADD UNIQUE KEY `EMAIL` (`EMAIL`);

--
-- Indexes for table `holidays`
--
ALTER TABLE `holidays`
  ADD PRIMARY KEY (`HOLIDAY_ID`);

--
-- Indexes for table `leaves`
--
ALTER TABLE `leaves`
  ADD PRIMARY KEY (`LEAVE_ID`),
  ADD KEY `FK_EMP_ID` (`EMP_ID`);

--
-- Indexes for table `markattendance`
--
ALTER TABLE `markattendance`
  ADD PRIMARY KEY (`ATTENDANCE_ID`),
  ADD UNIQUE KEY `UK_EMPLOYEE_DATE` (`EMP_ID`,`ACTUAL_DATE`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `department`
--
ALTER TABLE `department`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `employees`
--
ALTER TABLE `employees`
  MODIFY `EMP_ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `employer`
--
ALTER TABLE `employer`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `holidays`
--
ALTER TABLE `holidays`
  MODIFY `HOLIDAY_ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `leaves`
--
ALTER TABLE `leaves`
  MODIFY `LEAVE_ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `markattendance`
--
ALTER TABLE `markattendance`
  MODIFY `ATTENDANCE_ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
