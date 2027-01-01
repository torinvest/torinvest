<?php
/**
 * TORINVEST — Ebooks gratuits du mois.
 * Chaque ebook du stock reçoit un mois de sortie (AAAA-MM, heure de Paris).
 * Il devient visible le 1er de ce mois, sans tâche planifiée.
 */
declare(strict_types=1);

require_once __DIR__ . '/member-auth-lib.php';

const EBOOKS_MAX_BYTES = 60 * 1024 * 1024;
const EBOOKS_CHUNK_MAX = 900 * 1024;

function ebooksDir(): string
{
    $cfg = memberAuthConfig();
    $dir = rtrim((string) ($cfg['ebooks_dir'] ?? getenv('EBOOKS_DIR') ?: '/var/lib/torinvest/free-ebooks'), '/');
    foreach ([$dir, $dir . '/files', $dir . '/tmp'] as $d) {
        if (!is_dir($d) && !@mkdir($d, 0750, true) && !is_dir($d)) {
            throw new RuntimeException('storage_unavailable');
        }
    }
    if (!is_writable($dir)) {
        throw new RuntimeException('storage_unavailable');
    }
    return $dir;
}

function ebooksPdo(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $pdo = new PDO('sqlite:' . ebooksDir() . '/ebooks.sqlite');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec('PRAGMA busy_timeout = 5000');
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS ebooks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            excerpt TEXT NOT NULL DEFAULT "",
            month TEXT NOT NULL UNIQUE,
            file TEXT NOT NULL,
            ext TEXT NOT NULL,
            size INTEGER NOT NULL,
            sha256 TEXT NOT NULL UNIQUE,
            downloads INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
        )'
    );
    return $pdo;
}

function ebooksCurrentMonth(): string
{
    return (new DateTimeImmutable('now', new DateTimeZone('Europe/Paris')))->format('Y-m');
}

function ebooksValidMonth(string $m): bool
{
    return (bool) preg_match('/^20\d\d-(0[1-9]|1[0-2])$/', $m);
}

function ebooksAddMonths(string $m, int $n): string
{
    [$y, $mo] = array_map('intval', explode('-', $m));
    $t = $y * 12 + ($mo - 1) + $n;
    return sprintf('%04d-%02d', intdiv($t, 12), $t % 12 + 1);
}

function ebooksCut(string $s, int $max): string
{
    $s = trim(str_replace("\r\n", "\n", $s));
    if (!preg_match('//u', $s)) {
        throw new InvalidArgumentException('Texte invalide.');
    }
    preg_match('/^.{0,' . $max . '}/us', $s, $m);
    return trim($m[0] ?? '');
}

function ebooksTitleFromName(string $name): string
{
    $base = preg_replace('/\.[A-Za-z0-9]{2,5}$/', '', basename(str_replace('\\', '/', $name)));
    $base = trim((string) preg_replace('/[\s_]+/u', ' ', (string) $base));
    return $base !== '' ? ebooksCut($base, 160) : 'Ebook';
}

/** Premier mois libre après le dernier ebook programmé, jamais dans le passé. */
function ebooksNextFreeMonth(): string
{
    $now = ebooksCurrentMonth();
    $last = (string) ebooksPdo()->query('SELECT MAX(month) FROM ebooks')->fetchColumn();
    return ($last !== '' && $last >= $now) ? ebooksAddMonths($last, 1) : $now;
}

function ebooksAll(): array
{
    return ebooksPdo()->query('SELECT * FROM ebooks ORDER BY month ASC')->fetchAll(PDO::FETCH_ASSOC);
}

function ebooksFind(int $id): ?array
{
    $st = ebooksPdo()->prepare('SELECT * FROM ebooks WHERE id = ?');
    $st->execute([$id]);
    $row = $st->fetch(PDO::FETCH_ASSOC);
    return $row ?: null;
}

function ebooksIsPublished(array $row): bool
{
    return $row['month'] <= ebooksCurrentMonth();
}

function ebooksPublic(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'title' => $row['title'],
        'excerpt' => $row['excerpt'],
        'month' => $row['month'],
        'format' => strtoupper($row['ext']),
        'size' => (int) $row['size'],
    ];
}

function ebooksAdminView(array $row): array
{
    return ebooksPublic($row) + ['downloads' => (int) $row['downloads'], 'published' => ebooksIsPublished($row)];
}

function ebooksCatalog(): array
{
    $now = ebooksCurrentMonth();
    $out = [];
    $next = null;
    foreach (ebooksAll() as $row) {
        if ($row['month'] <= $now) {
            array_unshift($out, ebooksPublic($row));
        } elseif ($next === null) {
            $next = $row['month'];
        }
    }
    return ['currentMonth' => $now, 'ebooks' => $out, 'nextMonth' => $next];
}

function ebooksTmpPath(string $uploadId): string
{
    if (!preg_match('/^[a-f0-9]{32}$/', $uploadId)) {
        throw new InvalidArgumentException('Envoi invalide.');
    }
    return ebooksDir() . '/tmp/' . $uploadId;
}

function ebooksAppendChunk(string $uploadId, int $offset, string $data): int
{
    $path = ebooksTmpPath($uploadId);
    $len = strlen($data);
    if ($len === 0 || $len > EBOOKS_CHUNK_MAX) {
        throw new InvalidArgumentException('Morceau de fichier invalide.');
    }
    if ($offset === 0) {
        foreach (glob(ebooksDir() . '/tmp/*') ?: [] as $old) {
            if (filemtime($old) < time() - 86400) {
                @unlink($old);
            }
        }
        @unlink($path);
    }
    clearstatcache();
    $size = is_file($path) ? (int) filesize($path) : 0;
    if ($size !== $offset) {
        throw new InvalidArgumentException('Envoi interrompu, réessaie.');
    }
    if ($size + $len > EBOOKS_MAX_BYTES) {
        @unlink($path);
        throw new InvalidArgumentException('Fichier trop lourd (60 Mo maximum).');
    }
    if (file_put_contents($path, $data, FILE_APPEND | LOCK_EX) !== $len) {
        throw new RuntimeException('storage_unavailable');
    }
    return $size + $len;
}

function ebooksDetect(string $path, string $name): string
{
    $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
    $head = (string) file_get_contents($path, false, null, 0, 1024);
    if ($ext === 'pdf' && strpos($head, '%PDF-') !== false) {
        return 'pdf';
    }
    if ($ext === 'epub' && strncmp($head, "PK\x03\x04", 4) === 0 && strpos($head, 'application/epub+zip') !== false) {
        return 'epub';
    }
    throw new InvalidArgumentException('Format refusé : envoie un PDF ou un EPUB.');
}

function ebooksFinishUpload(string $uploadId, string $name, int $expected): array
{
    $path = ebooksTmpPath($uploadId);
    clearstatcache();
    if (!is_file($path) || filesize($path) !== $expected) {
        throw new InvalidArgumentException('Envoi incomplet, réessaie.');
    }
    try {
        $ext = ebooksDetect($path, $name);
        $title = ebooksTitleFromName($name);
        $hash = hash_file('sha256', $path);
        $pdo = ebooksPdo();
        $pdo->exec('BEGIN IMMEDIATE');
        try {
            $st = $pdo->prepare('SELECT title FROM ebooks WHERE sha256 = ?');
            $st->execute([$hash]);
            $dup = $st->fetchColumn();
            if ($dup !== false) {
                throw new InvalidArgumentException('Déjà dans le stock : ' . $dup);
            }
            $file = bin2hex(random_bytes(16)) . '.' . $ext;
            $pdo->prepare('INSERT INTO ebooks (title, month, file, ext, size, sha256, created_at) VALUES (?,?,?,?,?,?,?)')
                ->execute([$title, ebooksNextFreeMonth(), $file, $ext, $expected, $hash, gmdate('c')]);
            $id = (int) $pdo->lastInsertId();
            if (!rename($path, ebooksDir() . '/files/' . $file)) {
                throw new RuntimeException('storage_unavailable');
            }
            $pdo->exec('COMMIT');
        } catch (Throwable $e) {
            $pdo->exec('ROLLBACK');
            throw $e;
        }
    } finally {
        @unlink($path);
    }
    return ebooksAdminView(ebooksFind($id));
}

function ebooksRequire(int $id): array
{
    $row = ebooksFind($id);
    if (!$row) {
        throw new InvalidArgumentException('Ebook introuvable.');
    }
    return $row;
}

/** Si le mois est pris, les deux ebooks échangent leur place. */
function ebooksUpdate(int $id, string $title, string $excerpt, string $month): array
{
    $row = ebooksRequire($id);
    $title = ebooksCut($title, 160);
    if ($title === '') {
        throw new InvalidArgumentException('Le titre est obligatoire.');
    }
    if (!ebooksValidMonth($month)) {
        throw new InvalidArgumentException('Mois invalide.');
    }
    $pdo = ebooksPdo();
    $pdo->exec('BEGIN IMMEDIATE');
    try {
        $st = $pdo->prepare('SELECT id FROM ebooks WHERE month = ? AND id <> ?');
        $st->execute([$month, $id]);
        $other = $st->fetchColumn();
        $move = $pdo->prepare('UPDATE ebooks SET month = ? WHERE id = ?');
        if ($other !== false) {
            $move->execute(['tmp', $other]);
        }
        $pdo->prepare('UPDATE ebooks SET title = ?, excerpt = ?, month = ? WHERE id = ?')
            ->execute([$title, ebooksCut($excerpt, 1500), $month, $id]);
        if ($other !== false) {
            $move->execute([$row['month'], $other]);
        }
        $pdo->exec('COMMIT');
    } catch (Throwable $e) {
        $pdo->exec('ROLLBACK');
        throw $e;
    }
    return ebooksAdminView(ebooksFind($id));
}

/** Replanifie tout le stock non publié, un par mois, à partir de $start. */
function ebooksReschedule(string $start): void
{
    if (!ebooksValidMonth($start) || $start < ebooksCurrentMonth()) {
        throw new InvalidArgumentException('Choisis le mois en cours ou un mois futur.');
    }
    $pdo = ebooksPdo();
    $pdo->exec('BEGIN IMMEDIATE');
    try {
        $queue = [];
        $taken = [];
        foreach (ebooksAll() as $row) {
            if (ebooksIsPublished($row)) {
                $taken[$row['month']] = true;
            } else {
                $queue[] = $row['id'];
            }
        }
        $move = $pdo->prepare('UPDATE ebooks SET month = ? WHERE id = ?');
        foreach ($queue as $id) {
            $move->execute(['tmp' . $id, $id]);
        }
        $m = $start;
        foreach ($queue as $id) {
            while (isset($taken[$m])) {
                $m = ebooksAddMonths($m, 1);
            }
            $move->execute([$m, $id]);
            $m = ebooksAddMonths($m, 1);
        }
        $pdo->exec('COMMIT');
    } catch (Throwable $e) {
        $pdo->exec('ROLLBACK');
        throw $e;
    }
}

function ebooksDelete(int $id): void
{
    $row = ebooksRequire($id);
    ebooksPdo()->prepare('DELETE FROM ebooks WHERE id = ?')->execute([$id]);
    @unlink(ebooksDir() . '/files/' . $row['file']);
}

function ebooksSign(int $id, int $exp, string $scope): string
{
    return hash_hmac('sha256', "ebook|$id|$exp|$scope", memberAuthHmacSecret());
}

/** Lien direct et court vers le radar, pour éviter la limite de taille du proxy. */
function ebooksLink(int $id, string $scope): string
{
    $exp = time() + 600;
    $cfg = memberAuthConfig();
    $base = rtrim((string) ($cfg['ebooks_public_base'] ?? 'https://radar.torinvest-trading.com'), '/');
    return $base . '/api/ebooks.php?' . http_build_query([
        'action' => 'file', 'id' => $id, 'exp' => $exp, 'scope' => $scope, 'sig' => ebooksSign($id, $exp, $scope),
    ]);
}

function ebooksIsAdmin(): bool
{
    $pin = licenceCrmPin();
    $token = torinvestSessionReadCookie('admin_licence');
    return $pin !== '' && $token !== '' && licenceCrmVerifyToken($token, $pin);
}
