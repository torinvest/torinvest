<?php
/**
 * TORINVEST — API ebooks gratuits.
 * Catalogue et extrait publics ; fichier réservé aux membres ; stock réservé à l’admin CRM.
 */
declare(strict_types=1);

require_once __DIR__ . '/ebooks-lib.php';

// Le CRM appelle le radar en direct : son cookie de session appartient à ce domaine.
$allowedOrigins = [
    'https://www.torinvest-trading.com',
    'https://torinvest-trading.com',
    'https://torinvest-trading.netlify.app',
    'https://radar.torinvest-trading.com',
];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowedOrigins, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, X-Ebooks');
    header('Access-Control-Max-Age: 600');
}
header('Vary: Origin');
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

header('Cache-Control: private, no-store');
header('X-Content-Type-Options: nosniff');

function ebooksJson(array $data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function ebooksRequireAdmin(): void
{
    if (!ebooksIsAdmin()) {
        ebooksJson(['ok' => false, 'error' => 'unauthorized'], 401);
    }
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = (string) ($_GET['action'] ?? '');

try {
    memberAuthConfig();

    if ($method === 'GET' && $action === 'file') {
        $id = (int) ($_GET['id'] ?? 0);
        $exp = (int) ($_GET['exp'] ?? 0);
        $scope = (string) ($_GET['scope'] ?? '');
        $sig = (string) ($_GET['sig'] ?? '');
        if ($exp < time() || !hash_equals(ebooksSign($id, $exp, $scope), $sig)) {
            ebooksJson(['ok' => false, 'error' => 'Lien expiré. Reviens sur la page Ebooks gratuits.'], 403);
        }
        $row = ebooksFind($id);
        if (!$row || ($scope !== 'admin' && !ebooksIsPublished($row))) {
            ebooksJson(['ok' => false, 'error' => 'Ebook introuvable.'], 404);
        }
        $path = ebooksDir() . '/files/' . $row['file'];
        if (!is_file($path)) {
            ebooksJson(['ok' => false, 'error' => 'Fichier introuvable.'], 404);
        }
        if ($scope !== 'admin') {
            ebooksPdo()->prepare('UPDATE ebooks SET downloads = downloads + 1 WHERE id = ?')->execute([$id]);
        }
        $ascii = trim((string) preg_replace('/[^A-Za-z0-9]+/', '-', iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $row['title']) ?: ''), '-') ?: 'ebook';
        header('Content-Type: ' . ($row['ext'] === 'pdf' ? 'application/pdf' : 'application/epub+zip'));
        header('Content-Length: ' . filesize($path));
        header('Content-Disposition: attachment; filename="' . $ascii . '.' . $row['ext'] . '"; filename*=UTF-8\'\'' . rawurlencode($row['title'] . '.' . $row['ext']));
        while (ob_get_level()) {
            ob_end_clean();
        }
        readfile($path);
        exit;
    }

    if ($method === 'GET') {
        $session = memberAuthCurrentSession();
        ebooksJson(['ok' => true, 'member' => $session !== null] + ebooksCatalog());
    }

    if ($method !== 'POST') {
        ebooksJson(['ok' => false, 'error' => 'method_not_allowed'], 405);
    }
    // En-tête personnalisé : un site tiers ne peut pas l’envoyer sans accord CORS.
    if (($_SERVER['HTTP_X_EBOOKS'] ?? '') !== '1') {
        ebooksJson(['ok' => false, 'error' => 'forbidden'], 403);
    }

    if ($action === 'chunk') {
        ebooksRequireAdmin();
        $size = ebooksAppendChunk((string) ($_GET['u'] ?? ''), (int) ($_GET['o'] ?? -1), (string) file_get_contents('php://input'));
        ebooksJson(['ok' => true, 'size' => $size]);
    }

    $in = json_decode((string) file_get_contents('php://input'), true);
    $in = is_array($in) ? $in : [];
    $action = (string) ($in['action'] ?? '');
    $id = (int) ($in['id'] ?? 0);

    if ($action === 'download') {
        if (memberAuthCurrentSession() === null) {
            ebooksJson(['ok' => false, 'error' => 'unauthorized'], 401);
        }
        $row = ebooksFind($id);
        if (!$row || !ebooksIsPublished($row)) {
            ebooksJson(['ok' => false, 'error' => 'Ebook introuvable.'], 404);
        }
        ebooksJson(['ok' => true, 'url' => ebooksLink($id, 'member')]);
    }

    ebooksRequireAdmin();
    switch ($action) {
        case 'finish':
            ebooksJson(['ok' => true, 'ebook' => ebooksFinishUpload((string) ($in['u'] ?? ''), (string) ($in['name'] ?? ''), (int) ($in['size'] ?? 0))]);
        case 'update':
            ebooksUpdate($id, (string) ($in['title'] ?? ''), (string) ($in['excerpt'] ?? ''), (string) ($in['month'] ?? ''));
            break;
        case 'reschedule':
            ebooksReschedule((string) ($in['start'] ?? ''));
            break;
        case 'delete':
            ebooksDelete($id);
            break;
        case 'preview':
            ebooksRequire($id);
            ebooksJson(['ok' => true, 'url' => ebooksLink($id, 'admin')]);
        case 'list':
            break;
        default:
            ebooksJson(['ok' => false, 'error' => 'unknown_action'], 400);
    }
    ebooksJson(['ok' => true, 'currentMonth' => ebooksCurrentMonth(), 'ebooks' => array_map('ebooksAdminView', ebooksAll())]);
} catch (InvalidArgumentException $e) {
    ebooksJson(['ok' => false, 'error' => $e->getMessage()], 400);
} catch (Throwable $e) {
    error_log('ebooks: ' . $e->getMessage());
    ebooksJson(['ok' => false, 'error' => 'service_unavailable'], 503);
}
