<?php

/** Reçoit le formulaire de démo du site et l'envoie par e-mail. Réglages : `.env`, hors du dossier public. */

declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;

ini_set('display_errors', '0');

$root = dirname(__DIR__);
foreach (['Exception', 'SMTP', 'PHPMailer'] as $class) {
    require "$root/lib/PHPMailer/$class.php";
}

function reply(int $status, bool $success = false): never
{
    http_response_code($status);
    header('Content-Type: application/json');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    exit(json_encode(['success' => $success]));
}

/** Vrai si `$key` a déjà atteint `$max` demandes sur les `$seconds` dernières secondes ; sinon compte celle-ci. */
function tooMany(string $key, int $max, int $seconds): bool
{
    $file = fopen(sys_get_temp_dir() . '/programease-contact-' . hash('sha256', $key), 'c+');
    if (!$file || !flock($file, LOCK_EX)) {
        throw new RuntimeException('limite de débit indisponible');
    }
    $recent = array_filter(explode(',', (string) stream_get_contents($file)), fn ($t) => (int) $t > time() - $seconds);
    $blocked = count($recent) >= $max;
    if (!$blocked) {
        $recent[] = time();
        ftruncate($file, 0);
        rewind($file);
        fwrite($file, implode(',', $recent));
    }
    fclose($file);
    return $blocked;
}

try {
    // Les variables du serveur priment sur le fichier.
    $file = is_file("$root/.env") ? parse_ini_file("$root/.env", false, INI_SCANNER_RAW) : [];
    $env = fn (string $key): string => trim((string) (getenv($key) ?: ($file[$key] ?? '')));
    $list = fn (string $key): array => array_filter(array_map('trim', explode(',', $env($key))));

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    header('Vary: Origin');
    if (!in_array($origin, $list('CONTACT_ORIGINS'), true)) {
        reply(403);
    }
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Methods: POST');
    header('Access-Control-Allow-Headers: Content-Type');

    $method = $_SERVER['REQUEST_METHOD'] ?? '';
    if ($method === 'OPTIONS') {
        reply(200, true);
    }
    if ($method !== 'POST') {
        reply(405);
    }
    // Un formulaire d'un autre site ne peut pas envoyer du JSON sans passer par le contrôle d'origine.
    if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
        reply(415);
    }
    $body = (string) file_get_contents('php://input', false, null, 0, 20001);
    if (strlen($body) > 20000) {
        reply(413);
    }

    $data = json_decode($body, true);
    if (!is_array($data)) {
        reply(400);
    }
    // Une seule ligne pour ce qui finit dans un en-tête d'e-mail.
    $text = fn (string $key): string => is_string($data[$key] ?? null) ? trim($data[$key]) : '';
    $line = fn (string $key): string => trim((string) preg_replace('/[\p{C}\s]+/u', ' ', $text($key)));
    ['name' => $name, 'email' => $email, 'company' => $company] = ['name' => $line('name'), 'email' => $text('email'), 'company' => $line('company')];
    $message = $text('message');

    // Piège à robots rempli : on répond comme si tout allait bien.
    if (!empty($data['robot'])) {
        reply(200, true);
    }
    $length = fn (string $value): int => (int) preg_match_all('/./us', $value);
    if ($name === '' || $length($name) > 120 || $length($company) > 160 || $message === '' || $length($message) > 5000
        || strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        reply(422);
    }
    // Une limite absente ou invalide reprend sa valeur par défaut : elle ne peut pas être coupée par oubli.
    $limit = fn (string $key, int $default): int => (int) $env($key) > 0 ? (int) $env($key) : $default;
    $ip = $_SERVER[$env('CONTACT_IP_KEY') ?: 'REMOTE_ADDR'] ?? $_SERVER['REMOTE_ADDR'] ?? '';
    if (tooMany("ip $ip", $limit('CONTACT_MAX_PER_IP', 5), $limit('CONTACT_WINDOW_MINUTES', 10) * 60)
        || tooMany('total', $limit('CONTACT_MAX_PER_DAY', 100), 86400)) {
        reply(429);
    }

    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->CharSet = PHPMailer::CHARSET_UTF8;
    $mail->Timeout = 15;
    $mail->Host = $env('SMTP_HOST');
    $mail->Port = (int) $env('SMTP_PORT');
    $mail->SMTPSecure = $env('SMTP_SECURE');
    $mail->SMTPAuth = $env('SMTP_USER') !== '';
    $mail->Username = $env('SMTP_USER');
    $mail->Password = $env('SMTP_PASSWORD');

    $mail->setFrom($env('CONTACT_FROM'), 'Site ProgramEase');
    foreach ($list('CONTACT_TO') as $address) {
        $mail->addAddress($address);
    }
    foreach ($list('CONTACT_CC') as $address) {
        $mail->addCC($address);
    }
    $mail->addReplyTo($email, $name);
    $mail->Subject = "Demande de démo - $name";
    $mail->Body = "Nom : $name\nE-mail : $email\nEntreprise : " . ($company ?: 'non indiquée') . "\n\n$message\n";
    $mail->send();
    reply(200, true);
} catch (Throwable $error) {
    // Le détail reste dans le journal du serveur.
    error_log('contact.php : ' . $error->getMessage());
    reply(500);
}
