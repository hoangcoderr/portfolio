<?php
require_once __DIR__ . '/config/loader.php';

function mailRespond($status, $message) {
    http_response_code($status);
    echo $message;
    exit;
}

function mailRateLimit() {
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $key = md5('mail_' . $ip);
    $dir = __DIR__ . '/temp/rate-limits/';
    if (!is_dir($dir)) @mkdir($dir, 0755, true);

    $file = $dir . $key . '.lock';
    $now = time();
    $minWindow = (int)floor($now / 60);

    $fp = fopen($file, 'c+');
    if (!$fp || !flock($fp, LOCK_EX)) {
        if ($fp) fclose($fp);
        return true;
    }

    $data = [];
    $size = @filesize($file);
    if ($size && $size > 0) {
        $contents = fread($fp, $size);
        if ($contents) $data = json_decode($contents, true) ?: [];
    }

    // Check ban
    $bannedUntil = $data['ban'] ?? 0;
    if ($bannedUntil > $now) {
        flock($fp, LOCK_UN);
        fclose($fp);
        // Close to expiry: unbeknownst to client, just tell them it failed
        mailRespond(429, 'Too many messages. Please try again later.');
    }

    // Prune timestamps older than 60 minutes
    $cutoff = $now - 3600;
    $timestamps = array_values(array_filter($data['ts'] ?? [], fn($t) => $t > $cutoff));

    // Check 10-emails-in-60min -> ban for 24h
    if (count($timestamps) >= 9) {
        $data['ban'] = $now + 86400;
        $data['ts'] = $timestamps;
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, json_encode($data));
        flock($fp, LOCK_UN);
        fclose($fp);
        mailRespond(429, 'Too many messages. Please try again later.');
    }

    // Check per-minute limit: 2/min
    $currentMinHits = ($data['w'] ?? null) === $minWindow ? ($data['h'] ?? 0) : 0;
    if ($currentMinHits >= 2) {
        flock($fp, LOCK_UN);
        fclose($fp);
        mailRespond(429, 'Please wait a moment before sending another message.');
    }

    // Allow — record this hit
    $data['w'] = $minWindow;
    $data['h'] = $currentMinHits + 1;
    $data['ts'] = $timestamps;
    $data['ts'][] = $now;

    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($data));
    flock($fp, LOCK_UN);
    fclose($fp);
    return true;
}

// Honeypot
if (!empty($_POST['_hp'])) {
    mailRespond(200, 'Message sent successfully!');
}

// Time check (< 3s is bot)
$formTime = (int)($_POST['_ft'] ?? 0);
if ($formTime > 0 && (time() - $formTime) < 3) {
    mailRespond(429, 'Please wait a moment before submitting.');
}

// Rate limit + anti-spam
mailRateLimit();

// Validate input
$name = trim($_POST['name'] ?? '');
$email = trim($_POST['email'] ?? '');
$message = trim($_POST['message'] ?? '');
if (empty($name) || empty($email) || empty($message)) {
    mailRespond(400, 'Please fill in all fields.');
}

// Send via Resend API
$apiKey = defined('RESEND_API_KEY') ? RESEND_API_KEY : '';
if (empty($apiKey)) {
    error_log('Resend API key not configured');
    mailRespond(500, 'Failed to send the message. Try again');
}

$html = '<p><strong>Name:</strong> ' . htmlspecialchars($name) . '</p>'
       . '<p><strong>Email:</strong> ' . htmlspecialchars($email) . '</p>'
       . '<hr>'
       . '<p>' . nl2br(htmlspecialchars($message)) . '</p>';

$payload = json_encode([
    'from' => defined('SMTP_FROM') ? SMTP_FROM : 'onboarding@resend.dev',
    'to' => defined('SMTP_TO') ? SMTP_TO : 'dhoang1234sp@gmail.com',
    'subject' => 'New message from ' . $name,
    'html' => $html,
    'reply_to' => $email,
]);

$ch = curl_init('https://api.resend.com/emails');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => $payload,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $apiKey,
    ],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 15,
    CURLOPT_CONNECTTIMEOUT => 10,
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);
curl_close($ch);

if ($curlError) {
    error_log('Resend cURL error: ' . $curlError);
    mailRespond(500, 'Failed to send the message. Try again');
}

if ($httpCode === 200) {
    mailRespond(200, 'Message sent successfully!');
} else {
    error_log('Resend API error (HTTP ' . $httpCode . '): ' . $response);
    mailRespond(500, 'Failed to send the message. Try again');
}
