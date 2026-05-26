<?php
require_once __DIR__ . '/helpers.php';

setSecurityHeaders();
header('Content-Type: application/json; charset=utf-8');

$entity = $_REQUEST['entity'] ?? '';
$method = $_SERVER['REQUEST_METHOD'];

if ($method !== 'GET') {
    checkCsrfOrigin();
}

switch ($entity) {
    case 'auth':
        handleAuth();
        break;
    case 'profile':
        handleProfile();
        break;
    case 'upload':
        handleUpload();
        break;
    default:
        handleEntity($entity);
        break;
}

function getEntityConfig($entity) {
    $configs = [
        'skills' => ['table' => 'skills', 'order' => 'display_order ASC'],
        'services' => ['table' => 'services', 'order' => 'display_order ASC', 'files' => ['icon']],
        'education' => ['table' => 'education', 'order' => 'display_order ASC'],
        'work-experience' => ['table' => 'work_experience', 'order' => 'display_order ASC'],
        'achievements' => ['table' => 'achievements', 'order' => 'display_order ASC', 'files' => ['image']],
        'projects' => ['table' => 'projects', 'order' => 'display_order ASC', 'files' => ['image']],
        'social-links' => ['table' => 'social_links', 'order' => 'display_order ASC', 'files' => ['icon']],
        'short-links' => ['table' => 'short_links', 'order' => 'created_at DESC'],
    ];
    return $configs[$entity] ?? null;
}

function handleEntity($entity) {
    $config = getEntityConfig($entity);
    if (!$config) {
        jsonResponse(404, ['error' => 'Unknown entity: ' . $entity]);
    }

    $method = $_SERVER['REQUEST_METHOD'];
    if ($method === 'GET') {
        applyRateLimit('entity_read_' . $entity, 100, 60);
    } else {
        applyRateLimit('entity_write_' . $entity, 30, 60);
    }

    $db = getDB();
    $table = $config['table'];
    $id = (int)($_REQUEST['id'] ?? 0);

    switch ($method) {
        case 'GET':
            if ($id) {
                $stmt = $db->prepare("SELECT * FROM `$table` WHERE id = ?");
                $stmt->execute([$id]);
                $item = $stmt->fetch();
                jsonResponse($item ? 200 : 404, $item ?: ['error' => 'Not found']);
            }
            $stmt = $db->query("SELECT * FROM `$table` ORDER BY {$config['order']}");
            jsonResponse(200, $stmt->fetchAll());

        case 'POST':
            requireLogin();
            if ($entity === 'short-links') {
                handleShortLinkCreate($db);
                return;
            }
            $data = json_decode(file_get_contents('php://input'), true);
            if (!$data) jsonResponse(400, ['error' => 'Invalid JSON']);

            $columns = array_keys($data);
            $placeholders = array_fill(0, count($columns), '?');
            $stmt = $db->prepare(
                "INSERT INTO `$table` (`" . implode('`, `', $columns) . "`)
                 VALUES (" . implode(', ', $placeholders) . ")"
            );
            $stmt->execute(array_values($data));
            jsonResponse(201, ['success' => true, 'id' => (int)$db->lastInsertId()]);

        case 'PUT':
            requireLogin();
            $data = json_decode(file_get_contents('php://input'), true);
            if (!$data) jsonResponse(400, ['error' => 'Invalid JSON']);

            $id = (int)($data['id'] ?? 0);
            if (!$id) jsonResponse(400, ['error' => 'ID required']);
            unset($data['id']);

            if (!empty($config['files'])) {
                $stmt = $db->prepare("SELECT * FROM `$table` WHERE id = ?");
                $stmt->execute([$id]);
                $old = $stmt->fetch();
                if ($old) {
                    foreach ($config['files'] as $col) {
                        if (!empty($old[$col]) && $old[$col] !== ($data[$col] ?? '')) {
                            deleteStoredFile($old[$col]);
                        }
                    }
                }
            }

            if ($entity === 'short-links' && !empty($data['short_code'])) {
                $check = $db->prepare("SELECT id FROM short_links WHERE short_code = ? AND id != ?");
                $check->execute([$data['short_code'], $id]);
                if ($check->fetch()) {
                    jsonResponse(409, ['error' => 'Short code already taken']);
                }
            }

            $columns = array_keys($data);
            $set = implode(', ', array_map(fn($c) => "`$c` = ?", $columns));
            $stmt = $db->prepare("UPDATE `$table` SET $set WHERE id = ?");
            $stmt->execute([...array_values($data), $id]);
            jsonResponse(200, ['success' => true]);

        case 'DELETE':
            requireLogin();
            if (!$id) jsonResponse(400, ['error' => 'ID required']);

            if (!empty($config['files'])) {
                $stmt = $db->prepare("SELECT * FROM `$table` WHERE id = ?");
                $stmt->execute([$id]);
                $old = $stmt->fetch();
                if ($old) {
                    foreach ($config['files'] as $col) {
                        if (!empty($old[$col])) deleteStoredFile($old[$col]);
                    }
                }
            }

            $stmt = $db->prepare("DELETE FROM `$table` WHERE id = ?");
            $stmt->execute([$id]);
            jsonResponse(200, ['success' => true]);

        default:
            jsonResponse(405, ['error' => 'Method not allowed']);
    }
}

function handleShortLinkCreate($db) {
    $data = json_decode(file_get_contents('php://input'), true);
    $original_url = $data['original_url'] ?? '';
    if (empty($original_url)) {
        jsonResponse(400, ['error' => 'Original URL is required']);
    }

    $short_code = $data['short_code'] ?? '';
    if (empty($short_code)) {
        for ($i = 0; $i < 5; $i++) {
            $short_code = substr(str_shuffle("0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"), 0, 6);
            $check = $db->prepare("SELECT id FROM short_links WHERE short_code = ?");
            $check->execute([$short_code]);
            if (!$check->fetch()) break;
            $short_code = '';
        }
        if (empty($short_code)) {
            jsonResponse(500, ['error' => 'Could not generate unique code']);
        }
    } else {
        $check = $db->prepare("SELECT id FROM short_links WHERE short_code = ?");
        $check->execute([$short_code]);
        if ($check->fetch()) {
            jsonResponse(409, ['error' => 'Short code already exists']);
        }
    }

    $stmt = $db->prepare("INSERT INTO short_links (original_url, short_code) VALUES (?, ?)");
    $stmt->execute([$original_url, $short_code]);
    jsonResponse(201, ['success' => true, 'id' => (int)$db->lastInsertId(), 'short_code' => $short_code]);
}

function handleProfile() {
    $db = getDB();
    $method = $_SERVER['REQUEST_METHOD'];

    if ($method === 'GET') {
        applyRateLimit('profile_read', 60, 60);
    } else {
        applyRateLimit('profile_write', 20, 60);
    }

    switch ($method) {
        case 'GET':
            $stmt = $db->query("SELECT * FROM profile LIMIT 1");
            $profile = $stmt->fetch();
            jsonResponse(200, $profile ?: []);
            break;

        case 'PUT':
            requireLogin();
            $data = json_decode(file_get_contents('php://input'), true);
            if (!$data) jsonResponse(400, ['error' => 'Invalid JSON']);

            $stmt = $db->query("SELECT hero_image, cv_file FROM profile WHERE id = 1");
            $old = $stmt->fetch();
            if ($old) {
                if (!empty($old['hero_image']) && $old['hero_image'] !== ($data['hero_image'] ?? '')) {
                    deleteStoredFile($old['hero_image']);
                }
                if (!empty($old['cv_file']) && $old['cv_file'] !== ($data['cv_file'] ?? '')) {
                    deleteStoredFile($old['cv_file']);
                }
            }

            $allowed = ['logo_text', 'greeting', 'name', 'subtitle', 'about_text', 'hero_image', 'cv_file'];
            $columns = [];
            $values = [];
            foreach ($allowed as $col) {
                if (array_key_exists($col, $data)) {
                    $columns[] = "`$col` = ?";
                    $values[] = $data[$col];
                }
            }
            if (empty($columns)) jsonResponse(400, ['error' => 'No valid fields']);

            $stmt = $db->prepare("UPDATE profile SET " . implode(', ', $columns) . " WHERE id = 1");
            $stmt->execute($values);
            jsonResponse(200, ['success' => true]);
            break;

        default:
            jsonResponse(405, ['error' => 'Method not allowed']);
    }
}

function handleAuth() {
    $action = $_GET['action'] ?? '';

    switch ($action) {
        case 'login':
            applyRateLimit('auth_login', 5, 60);
            if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
                jsonResponse(405, ['error' => 'Method not allowed']);
            }
            $data = json_decode(file_get_contents('php://input'), true);
            if (login($data['username'] ?? '', $data['password'] ?? '')) {
                jsonResponse(200, ['success' => true, 'message' => 'Login successful']);
            } else {
                jsonResponse(401, ['success' => false, 'message' => 'Invalid credentials']);
            }
            break;

        case 'logout':
            applyRateLimit('auth_logout', 10, 60);
            if (session_status() === PHP_SESSION_NONE) session_start();
            session_destroy();
            jsonResponse(200, ['success' => true, 'message' => 'Logged out']);
            break;

        default:
            jsonResponse(404, ['error' => 'Unknown auth action']);
    }
}

function handleUpload() {
    applyRateLimit('upload', 10, 60);
    requireLogin();
    $uploadType = $_GET['type'] ?? '';

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        jsonResponse(405, ['error' => 'Method not allowed']);
    }

    if ($uploadType === 'image') {
        handleImageUpload();
    } elseif ($uploadType === 'cv') {
        handleCvUpload();
    } else {
        jsonResponse(400, ['error' => 'Unknown upload type']);
    }
}

function handleImageUpload() {
    if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
        jsonResponse(400, ['error' => 'No file uploaded or upload error']);
    }

    $file = $_FILES['image'];
    $allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    $maxSize = 5 * 1024 * 1024;

    if (!in_array($file['type'], $allowedTypes)) {
        jsonResponse(400, ['error' => 'Invalid file type. Allowed: JPEG, PNG, GIF, WebP, SVG']);
    }
    if ($file['size'] > $maxSize) {
        jsonResponse(400, ['error' => 'File size exceeds 5MB limit']);
    }

    $type = $_POST['type'] ?? 'general';
    $folderMap = [
        'hero' => 'hero',
        'service' => 'services',
        'achievement' => 'achievements',
        'project' => 'works',
        'social' => 'social_icons',
    ];
    $subfolder = $folderMap[$type] ?? '';
    $uploadDir = __DIR__ . '/../img/' . ($subfolder ? $subfolder . '/' : '');
    if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);

    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $fileName = uniqid('img_', true) . '.' . $ext;

    if (!move_uploaded_file($file['tmp_name'], $uploadDir . $fileName)) {
        jsonResponse(500, ['error' => 'Failed to save file']);
    }

    $relativePath = 'img/' . ($subfolder ? $subfolder . '/' : '') . $fileName;
    jsonResponse(200, ['success' => true, 'path' => $relativePath]);
}

function handleCvUpload() {
    if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
        jsonResponse(400, ['error' => 'No file uploaded or upload error']);
    }

    $file = $_FILES['file'];
    $allowedTypes = ['application/pdf'];
    $maxSize = 10 * 1024 * 1024;

    if (!in_array($file['type'], $allowedTypes)) {
        jsonResponse(400, ['error' => 'Invalid file type. Only PDF files are allowed']);
    }
    if ($file['size'] > $maxSize) {
        jsonResponse(400, ['error' => 'File size exceeds 10MB limit']);
    }

    $uploadDir = __DIR__ . '/../files/';
    if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);

    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $fileName = 'cv_' . uniqid('', true) . '.' . $ext;

    if (!move_uploaded_file($file['tmp_name'], $uploadDir . $fileName)) {
        jsonResponse(500, ['error' => 'Failed to save file']);
    }

    $relativePath = 'files/' . $fileName;
    jsonResponse(200, ['success' => true, 'path' => $relativePath]);
}
