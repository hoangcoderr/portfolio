-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Máy chủ: localhost:3306
-- Thời gian đã tạo: Th12 23, 2025 lúc 12:45 AM
-- Phiên bản máy phục vụ: 10.6.20-MariaDB-cll-lve-log
-- Phiên bản PHP: 8.3.14

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `lvnybah_portfolio_db`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `achievements`
--

CREATE TABLE `achievements` (
  `id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `year` varchar(20) NOT NULL,
  `description` text DEFAULT NULL,
  `image` varchar(255) NOT NULL,
  `display_order` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Đang đổ dữ liệu cho bảng `achievements`
--

INSERT INTO `achievements` (`id`, `title`, `year`, `description`, `image`, `display_order`, `created_at`) VALUES
(1, 'Third Prize – Provincial Excellent Student Contest in Informatics', '2023', 'Achieved Third Prize in the Quang Binh Provincial Excellent Student Contest in Informatics, demonstrating strong problem-solving skills and solid programming fundamentals.', 'img/services/02.svg', 1, '2025-11-15 16:53:39'),
(2, 'Top 3 TDTU Recursion Coding Game 2025', '2025', 'Placed in the Top 4 at the TDTU Recursion Coding Game 2024, showcasing strong algorithmic thinking, competitive programming skills, and the ability to solve complex problems under time pressure.', 'img/services/02.svg', 2, '2025-11-15 16:53:39'),
(4, 'Top 300 ICPC National Vietnam 2024', '2024', 'Achieved a Top 300 ranking in the ICPC National Vietnam 2024, demonstrating strong problem-solving abilities, teamwork, and competitive programming skills.', 'img/services/02.svg', 4, '2025-11-15 16:53:39');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `education`
--

CREATE TABLE `education` (
  `id` int(11) NOT NULL,
  `year_from` varchar(20) NOT NULL,
  `year_to` varchar(20) NOT NULL,
  `title` varchar(200) NOT NULL,
  `location` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `display_order` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Đang đổ dữ liệu cho bảng `education`
--

INSERT INTO `education` (`id`, `year_from`, `year_to`, `title`, `location`, `description`, `display_order`, `created_at`) VALUES
(1, '2023', '2027', 'Ton Duc Thang University', 'TPHCM, Vietnam', 'Bachelor\'s degree in Computer Science. Focused on web development and user interface design.', 1, '2025-11-15 16:53:39'),
(2, '2020', '2023', 'Quang Ninh High School', 'Quang Binh, Vietnam', 'Graduated with honors. Participated in extracurricular activities related to information technology.', 2, '2025-11-15 16:53:39');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `profile`
--

CREATE TABLE `profile` (
  `id` int(11) NOT NULL,
  `logo_text` varchar(50) DEFAULT 'J.Sample',
  `greeting` varchar(100) DEFAULT 'Hello, I am',
  `name` varchar(100) DEFAULT 'John Sample',
  `subtitle` varchar(200) DEFAULT 'UI/UX Designer & Software Developer',
  `hero_image` varchar(255) DEFAULT 'img/hero/hero.png',
  `about_text` text DEFAULT NULL,
  `cv_file` varchar(255) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Đang đổ dữ liệu cho bảng `profile`
--

INSERT INTO `profile` (`id`, `logo_text`, `greeting`, `name`, `subtitle`, `hero_image`, `about_text`, `cv_file`, `updated_at`) VALUES
(1, 'Portfolio', 'Hello, I am', 'Dao Nguyen Hoang', 'Backend Developer + Game Developer', 'img/hero/img_6919f293a71c92.70854538.png', 'Hi, I\'m Dao Nguyen Hoang, a dedicated game developer and backend developer. With years of experience, I enjoy building robust systems and creating immersive interactive experiences. I’m passionate about turning ideas into functional, high-quality products. Outside of work, I love exploring new technologies, learning new skills, and enjoying creative digital experiences. Let’s collaborate and bring your vision to life!', 'files/cv_69194a4be72cb1.75562267.pdf', '2025-11-16 15:49:50');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `projects`
--

CREATE TABLE `projects` (
  `id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `category` varchar(200) NOT NULL,
  `image` varchar(255) NOT NULL,
  `url` varchar(255) DEFAULT NULL,
  `display_order` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Đang đổ dữ liệu cho bảng `projects`
--

INSERT INTO `projects` (`id`, `title`, `category`, `image`, `url`, `display_order`, `created_at`) VALUES
(1, 'cleanCatClient', 'A Minecraft PvP client with optimized combat mechanics and performance enhancements.', 'img/works/01.jpg', 'https://github.com/hoangcoderr/cleanCatClient', 1, '2025-11-15 16:53:39'),
(2, 'Firewall Port Manager', 'A simple tool to manage Windows Firewall ports.', 'img/works/02.jpg', 'https://github.com/hoangcoderr/FirewallPortManager', 2, '2025-11-15 16:53:39'),
(3, 'TDSCoinMaker', 'Developed a tool to automate task-based reward collection in TDS, improving efficiency and workflow.', 'img/works/03.jpg', 'https://github.com/hoangcoderr/TDSCoinMaker', 3, '2025-11-15 16:53:39'),
(4, 'Portfolio', 'My portfolio with CRUD.', 'img/works/04.jpg', 'https://github.com/hoangcoderr/portfolio', 4, '2025-11-15 16:53:39'),
(5, 'Keylogger', 'A keylogger tool.', 'img/works/05.jpg', 'https://github.com/hoangcoderr/Keylogger', 5, '2025-11-15 16:53:39'),
(6, 'Quan Ly Cua Hang Thoi Trang', 'A small app for managing the clothing store.', 'img/works/06.jpg', 'https://github.com/hoangcoderr/PR_QuanLyCuaHangThoiTrang', 6, '2025-11-15 16:53:39');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `services`
--

CREATE TABLE `services` (
  `id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `icon` varchar(255) NOT NULL,
  `display_order` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Đang đổ dữ liệu cho bảng `services`
--

INSERT INTO `services` (`id`, `title`, `description`, `icon`, `display_order`, `created_at`) VALUES
(1, 'Game Development', 'Building engaging and interactive game experiences with solid gameplay mechanics, optimized performance, and clean architecture.', 'img/services/01.svg', 1, '2025-11-15 16:53:39'),
(2, 'Backend Developmentopment', 'Developing scalable, secure, and high-performance backend systems, APIs, and services that power modern applications and games.', 'img/services/02.svg', 2, '2025-11-15 16:53:39'),
(3, 'Reverse Engineering', 'Analyzing software behavior, investigating binaries, and understanding system internals to identify vulnerabilities, optimize performance, and enhance overall stability.', 'img/services/03.svg', 3, '2025-11-15 16:53:39');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `skills`
--

CREATE TABLE `skills` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `percentage` int(11) NOT NULL CHECK (`percentage` >= 0 and `percentage` <= 100),
  `display_order` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Đang đổ dữ liệu cho bảng `skills`
--

INSERT INTO `skills` (`id`, `name`, `percentage`, `display_order`, `created_at`) VALUES
(1, 'C#', 80, 1, '2025-11-15 16:53:39'),
(2, 'Java', 80, 2, '2025-11-15 16:53:39'),
(3, 'C++', 80, 3, '2025-11-15 16:53:39'),
(4, 'Cracking', 60, 4, '2025-11-15 16:53:39');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `social_links`
--

CREATE TABLE `social_links` (
  `id` int(11) NOT NULL,
  `platform` varchar(50) NOT NULL,
  `url` varchar(255) NOT NULL,
  `icon` varchar(255) NOT NULL,
  `display_order` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Đang đổ dữ liệu cho bảng `social_links`
--

INSERT INTO `social_links` (`id`, `platform`, `url`, `icon`, `display_order`, `created_at`) VALUES
(1, 'github', 'https://github.com/hoangcoderr', 'img/social_icons/github.svg', 1, '2025-11-15 16:53:39'),
(2, 'linkedin', '#!', 'img/social_icons/linkedin.svg', 2, '2025-11-15 16:53:39'),
(3, 'xing', '#!', 'img/social_icons/xing.svg', 3, '2025-11-15 16:53:39'),
(4, 'facebook', 'https://www.facebook.com/hoangkev1n/', 'img/social_icons/facebook.svg', 4, '2025-11-15 16:53:39'),
(5, 'instagram', 'https://www.instagram.com/cl34n.c4t/', 'img/social_icons/instagram.svg', 5, '2025-11-15 16:53:39');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Đang đổ dữ liệu cho bảng `users`
--

INSERT INTO `users` (`id`, `username`, `password`, `created_at`) VALUES
(1, 'hoangkv', '$2y$10$82V4aYXLi9F/XW9hddw1OuseXu4Oa2LyOtTl9cVp5/XrMZ2Ydhw66', '2025-11-15 16:53:39');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `work_experience`
--

CREATE TABLE `work_experience` (
  `id` int(11) NOT NULL,
  `year_from` varchar(20) NOT NULL,
  `year_to` varchar(20) NOT NULL,
  `title` varchar(200) NOT NULL,
  `company` varchar(200) NOT NULL,
  `location` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `display_order` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Đang đổ dữ liệu cho bảng `work_experience`
--

INSERT INTO `work_experience` (`id`, `year_from`, `year_to`, `title`, `company`, `location`, `description`, `display_order`, `created_at`) VALUES
(1, '2025', 'Present', 'MMO Cracker', 'Myself', 'Online', 'Cracking and convert game to a lot a game engines and sell to MMO community.', 1, '2025-11-15 16:53:39'),
(3, '2022', '2023', 'Game Server Developer', 'Ngoc Rong Tiger', 'Hanoi', 'Developed and maintained a custom private game server based on the Ng?c R?ng Online platform. Implemented core gameplay logic, optimized server performance, handled user management, and improved system stability under high concurrent player loads. Worked with networking, database systems, and in-game event scripting to deliver a smooth and engaging player experience.', 3, '2025-11-15 16:53:39');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `short_links`
--

CREATE TABLE `short_links` (
  `id` int(11) NOT NULL,
  `original_url` text NOT NULL,
  `short_code` varchar(50) NOT NULL,
  `click_count` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `achievements`
--
ALTER TABLE `achievements`
  ADD PRIMARY KEY (`id`);

--
-- Chỉ mục cho bảng `education`
--
ALTER TABLE `education`
  ADD PRIMARY KEY (`id`);

--
-- Chỉ mục cho bảng `short_links`
--
ALTER TABLE `short_links`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `short_code` (`short_code`);

--
-- Chỉ mục cho bảng `profile`
--
ALTER TABLE `profile`
  ADD PRIMARY KEY (`id`);

--
-- Chỉ mục cho bảng `projects`
--
ALTER TABLE `projects`
  ADD PRIMARY KEY (`id`);

--
-- Chỉ mục cho bảng `services`
--
ALTER TABLE `services`
  ADD PRIMARY KEY (`id`);

--
-- Chỉ mục cho bảng `skills`
--
ALTER TABLE `skills`
  ADD PRIMARY KEY (`id`);

--
-- Chỉ mục cho bảng `social_links`
--
ALTER TABLE `social_links`
  ADD PRIMARY KEY (`id`);

--
-- Chỉ mục cho bảng `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- Chỉ mục cho bảng `work_experience`
--
ALTER TABLE `work_experience`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `achievements`
--
ALTER TABLE `achievements`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT cho bảng `education`
--
ALTER TABLE `education`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT cho bảng `short_links`
--
ALTER TABLE `short_links`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `profile`
--
ALTER TABLE `profile`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT cho bảng `projects`
--
ALTER TABLE `projects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT cho bảng `services`
--
ALTER TABLE `services`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT cho bảng `skills`
--
ALTER TABLE `skills`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT cho bảng `social_links`
--
ALTER TABLE `social_links`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT cho bảng `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT cho bảng `work_experience`
--
ALTER TABLE `work_experience`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
