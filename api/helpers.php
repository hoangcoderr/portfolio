<?php
ini_set('display_errors', 0);
ini_set('log_errors', 1);
require_once __DIR__ . '/../config/loader.php';

function getDB() {
    static $db = null;
    if ($db === null) {
        $host = defined('DB_HOST') ? DB_HOST : 'localhost';
        $db_name = defined('DB_NAME') ? DB_NAME : 'portfolio_db';
        $username = defined('DB_USER') ? DB_USER : 'root';
        $password = defined('DB_PASS') ? DB_PASS : '';

        try {
            $db = new PDO(
                "mysql:host=$host;dbname=$db_name;charset=utf8mb4",
                $username,
                $password,
                [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                ]
            );
        } catch (PDOException $e) {
            error_log("Database connection failed: " . $e->getMessage());
            jsonResponse(500, ['error' => 'Database connection failed']);
        }
    }
    return $db;
}

function jsonResponse($status, $data) {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function requireLogin() {
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
    if (!isset($_SESSION['user_id'])) {
        jsonResponse(401, ['error' => 'Unauthorized']);
    }
}

function login($username, $password) {
    $db = getDB();
    $stmt = $db->prepare("SELECT id, username, password FROM users WHERE username = ?");
    $stmt->execute([$username]);
    $user = $stmt->fetch();
    if ($user && password_verify($password, $user['password'])) {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['username'] = $user['username'];
        return true;
    }
    return false;
}

function deleteStoredFile($filePath) {
    if (empty($filePath)) return;
    $fullPath = __DIR__ . '/../' . $filePath;
    if (file_exists($fullPath) && is_file($fullPath)) {
        unlink($fullPath);
    }
}

function checkRateLimit($endpoint, $maxHits = 60, $windowSeconds = 60, &$remaining = null) {
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $key = md5($ip . '_' . $endpoint);
    $dir = __DIR__ . '/../temp/rate-limits/';

    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }

    $file = $dir . $key . '.lock';
    $now = time();
    $window = (int)floor($now / $windowSeconds);

    $fp = fopen($file, 'c+');
    if (!$fp || !flock($fp, LOCK_EX)) {
        if ($fp) fclose($fp);
        return true;
    }

    $data = [];
    $size = @filesize($file);
    if ($size && $size > 0) {
        $contents = fread($fp, $size);
        if ($contents) {
            $data = json_decode($contents, true) ?: [];
        }
    }

    if ($data && isset($data['w']) && $data['w'] === $window) {
        $data['h']++;
        $remaining = max(0, $maxHits - $data['h']);
        if ($data['h'] > $maxHits) {
            flock($fp, LOCK_UN);
            fclose($fp);
            return false;
        }
    } else {
        $data = ['w' => $window, 'h' => 1];
        $remaining = $maxHits - 1;
    }

    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($data));
    flock($fp, LOCK_UN);
    fclose($fp);

    if (mt_rand(1, 100) === 1) {
        $handle = opendir($dir);
        if ($handle) {
            while (($f = readdir($handle)) !== false) {
                if ($f === '.' || $f === '..') continue;
                $path = $dir . $f;
                if (is_file($path) && ($now - filemtime($path)) > 3600) {
                    @unlink($path);
                }
            }
            closedir($handle);
        }
    }

    return true;
}

function applyRateLimit($endpoint, $maxHits, $windowSeconds = 60) {
    $remaining = 0;
    $allowed = checkRateLimit($endpoint, $maxHits, $windowSeconds, $remaining);
    header('X-RateLimit-Limit: ' . $maxHits);
    header('X-RateLimit-Remaining: ' . $remaining);
    if (!$allowed) {
        header('Retry-After: ' . $windowSeconds);
        jsonResponse(429, ['error' => 'Too many requests. Please try again later.']);
    }
}

function setSecurityHeaders() {
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header("Content-Security-Policy: default-src 'self'; script-src 'self' https://cdnjs.cloudflare.com; style-src 'self' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; frame-ancestors 'none'");
    header('Permissions-Policy: geolocation=(), microphone=(), camera=()');
}

function checkCsrfOrigin() {
    $allowedOrigins = ['http://localhost', 'http://localhost:3000'];
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $referer = $_SERVER['HTTP_REFERER'] ?? '';
    if ($origin) {
        foreach ($allowedOrigins as $allowed) {
            if (strpos($origin, $allowed) === 0) return;
        }
        jsonResponse(403, ['error' => 'Forbidden']);
    }
    if ($referer) {
        foreach ($allowedOrigins as $allowed) {
            if (strpos($referer, $allowed) === 0) return;
        }
        jsonResponse(403, ['error' => 'Forbidden']);
    }
}
