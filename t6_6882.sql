-- phpMyAdmin SQL Dump
-- version 5.1.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Apr 16, 2023 at 02:08 PM
-- Server version: 10.4.20-MariaDB
-- PHP Version: 8.0.9

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `t6_6882`
--
CREATE DATABASE IF NOT EXISTS `t6_6882` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `t6_6882`;

-- --------------------------------------------------------

--
-- Table structure for table `carts`
--

CREATE TABLE `carts` (
  `id` int(11) NOT NULL,
  `user_id` int(25) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `carts`
--

INSERT INTO `carts` (`id`, `user_id`) VALUES
(1, 2);

-- --------------------------------------------------------

--
-- Table structure for table `history`
--

CREATE TABLE `history` (
  `id_history` int(11) NOT NULL,
  `barcode` varchar(255) NOT NULL,
  `nama` varchar(255) NOT NULL,
  `quantity` int(25) NOT NULL,
  `harga` int(25) NOT NULL,
  `subtotal` int(25) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `history`
--

INSERT INTO `history` (`id_history`, `barcode`, `nama`, `quantity`, `harga`, `subtotal`) VALUES
(1, 'srkfHG3', 'Roti sisir Jogja', 40, 30000, 12000),
(2, 'LShJlUy', 'ulatbulu', 2, 10000, 20000),
(3, 'LShJlUy', 'ulatbulu', 2, 10000, 20000),
(4, 'LShJlUy', 'ulatbulu', 1, 10000, 10000),
(5, 'LShJlUy', 'ulatbulu', 1, 10000, 10000),
(6, 'LShJlUy', 'ulatbulu', 1, 10000, 10000),
(7, 'LShJlUy', 'ulatbulu', 1, 10000, 10000);

-- --------------------------------------------------------

--
-- Table structure for table `items_cart`
--

CREATE TABLE `items_cart` (
  `cart_id` int(25) NOT NULL,
  `barcode` varchar(255) NOT NULL,
  `quantity` int(25) NOT NULL,
  `harga` int(25) NOT NULL,
  `subtotal` int(25) NOT NULL,
  `nama` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Table structure for table `logs`
--

CREATE TABLE `logs` (
  `id` int(11) NOT NULL,
  `history` longtext NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `logs`
--

INSERT INTO `logs` (`id`, `history`) VALUES
(1, 'Supervisor baru berhasil ditambahkan dengan username noobmaster!'),
(2, 'Customer baru berhasil ditambahkan dengan username echo!'),
(3, 'noobmaster dengan role Supervisor berhasil login'),
(4, 'noobmaster dengan role Supervisor berhasil login'),
(5, 'noobmaster dengan role Supervisor berhasil menambahkan produk baru dengan nama Roti sisir Jogja!'),
(6, 'noobmaster dengan role Supervisor berhasil login'),
(7, 'noobmaster dengan role Supervisor berhasil menambahkan produk baru dengan nama Roti sisir Jogja!'),
(8, 'noobmaster dengan role Supervisor berhasil menambahkan produk baru dengan nama hahdasdaw!'),
(9, 'noobmaster dengan role Supervisor berhasil menambahkan produk baru dengan nama halo!'),
(10, 'noobmaster dengan role Supervisor berhasil menambahkan produk baru dengan nama halo!'),
(11, 'echo dengan role Customer berhasil login'),
(12, 'undefined dengan role Customer menambahkan Roti sisir Jogja sebanyak 1'),
(13, 'echo dengan role Customer berhasil login'),
(14, 'undefined dengan role Customer menambahkan Roti sisir Jogja sebanyak 1'),
(15, 'undefined dengan role Customer menambahkan Roti sisir Jogja sebanyak 1'),
(16, 'undefined dengan role Customer menambahkan Roti sisir Jogja sebanyak 1'),
(17, 'Kasir baru berhasil ditambahkan dengan username gun!'),
(18, 'gun dengan role Kasir berhasil login'),
(19, 'noobmaster dengan role Supervisor berhasil login'),
(20, 'noobmaster dengan role Supervisor berhasil menambahkan produk baru dengan nama ulat!'),
(21, 'undefined dengan role Kasir berhasil input produk Roti sisir Jogja sejumlah 40'),
(22, 'noobmaster dengan role Supervisor berhasil login'),
(23, 'noobmaster dengan role Supervisor berhasil menambahkan produk baru dengan nama ulatbulu!'),
(24, 'echo dengan role Customer berhasil login'),
(25, 'undefined dengan role Customer menambahkan ulatbulu sebanyak 2'),
(26, 'gun dengan role Kasir berhasil login'),
(27, 'undefined dengan role Kasir berhasil input produk ulatbulu sejumlah 2'),
(28, 'undefined dengan role Customer menambahkan ulatbulu sebanyak 2'),
(29, 'undefined dengan role Kasir berhasil input produk ulatbulu sejumlah 2'),
(30, 'undefined dengan role Customer menambahkan ulatbulu sebanyak 1'),
(31, 'undefined dengan role Kasir berhasil input produk ulatbulu sejumlah 1'),
(32, 'undefined dengan role Customer menambahkan ulatbulu sebanyak 1'),
(33, 'undefined dengan role Kasir berhasil input produk ulatbulu sejumlah 1'),
(34, 'undefined dengan role Customer menambahkan ulatbulu sebanyak 1'),
(35, 'undefined dengan role Kasir berhasil input produk ulatbulu sejumlah 1'),
(36, 'undefined dengan role Customer menambahkan ulatbulu sebanyak 1'),
(37, 'undefined dengan role Kasir berhasil input produk ulatbulu sejumlah 1'),
(38, 'gun dengan role Kasir berhasil login'),
(39, 'echo dengan role Customer berhasil login'),
(40, 'noobmaster dengan role Supervisor berhasil login');

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `barcode` varchar(7) NOT NULL,
  `byid` int(25) NOT NULL,
  `nama` varchar(255) NOT NULL,
  `stok` int(25) NOT NULL,
  `harga` int(25) NOT NULL,
  `byname` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `barcode`, `byid`, `nama`, `stok`, `harga`, `byname`) VALUES
(4, 'srkfHG3', 1, 'Roti sisir Jogja', 60, 30000, 'noobmaster'),
(6, 'qTJQetC', 1, 'hahdasdaw', 100, 30000, 'noobmaster'),
(9, 'McsQta1', 1, 'halo', 100, 30000, 'noobmaster'),
(10, 'wJgQJxw', 1, 'ulat', 10, 1000, 'noobmaster'),
(11, 'LShJlUy', 1, 'ulatbulu', 2, 10000, 'noobmaster');

-- --------------------------------------------------------

--
-- Table structure for table `relations`
--

CREATE TABLE `relations` (
  `id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `kasir_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `relations`
--

INSERT INTO `relations` (`id`, `customer_id`, `kasir_id`) VALUES
(1, 2, 3),
(2, 2, 3),
(3, 2, 3),
(4, 2, 3),
(5, 2, 3),
(6, 2, 3),
(7, 2, 3);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `role` int(25) NOT NULL,
  `name` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `saldo` int(25) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `email`, `role`, `name`, `password`, `saldo`) VALUES
(1, 'noobmaster', 'noobmaster69@gmail.com', 1, 'Noob Master', 'ayamlemper', -1),
(2, 'echo', 'echo@gmail.com', 3, 'Echo', 'ovomaltine', 908000),
(3, 'gun', 'gun@gmail.com', 2, 'pak GUNAWAN', 'gun', -1);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `carts`
--
ALTER TABLE `carts`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `logs`
--
ALTER TABLE `logs`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `relations`
--
ALTER TABLE `relations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `carts`
--
ALTER TABLE `carts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `logs`
--
ALTER TABLE `logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `relations`
--
ALTER TABLE `relations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
