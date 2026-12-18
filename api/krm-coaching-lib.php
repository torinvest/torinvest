<?php
/**
 * TORINVEST — Module KRM / Coaching / Fidélisation (commerce).
 *
 * - Aucune private key.
 * - Kill-switch ventes réelles (OFF par défaut).
 * - Réseau Devnet par défaut ; Mainnet référence seulement.
 * - Sorties KRM = pending_disbursements signés manuellement (Phantom).
 * - Solde client = RPC on-chain uniquement (jamais un faux solde DB).
 */
declare(strict_types=1);

const KRM_COACH_MINT_MAINNET = 'Cvx4uEQUHgkrNR1apuz8eBSbWVFDwKhPFGFJn3XcBBwA';
const KRM_COACH_USDC_MAINNET = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const KRM_COACH_DECIMALS = 6;
const KRM_COACH_USDC_DECIMALS = 6;

/** Wallets Mainnet de référence (documentation) — jamais utilisés si sales OFF / network=devnet. */
const KRM_COACH_WALLET_TREASURY_MAINNET = 'BibPz3JdqhK8APV2zMMVX9H98scLiKmXJGNAgk3AtCwu';
const KRM_COACH_WALLET_COACHING_MAINNET = 'HVh9oAtjQ9fghqB8mLCauJKqFgjJMorwg8216vQQCzNs';
const KRM_COACH_WALLET_RESERVE_MAINNET = '52nk3AN5hecfEodtgyRk5NF5bKkmxVubdAvqK1nA54ZK';

const KRM_COACH_SERVICE_ID = 'coaching_1h';
const KRM_COACH_PRICE_KRM = 20000;
const KRM_COACH_PRICE_EUR_CENTS = 2500;
const KRM_COACH_REWARD_DEFAULT = 5000;

/**
 * Packs recharge KRM (UI).
 * Taux commercial : 1 000 KRM = 1 USDC (ex. 20 000 KRM = 20 USDC).
 * Ne jamais traiter le montant KRM comme un montant USDC 1:1.
 */
const KRM_COACH_PACKS = [5000, 10000, 15000, 20000];
const KRM_COACH_KRM_PER_USDC = 1000;

function krmCoachConfig(): array
{
    $file = __DIR__ . '/config.local.php';
    if (!is_file($file)) {
        return [];
    }
    $cfg = require $file;
    return is_array($cfg) ? $cfg : [];
}

function krmCoachSalesEnabled(): bool
{
    $cfg = krmCoachConfig();
    return !empty($cfg['krm_commerce_sales_enabled']);
}

function krmCoachNetwork(): string
{
    $cfg = krmCoachConfig();
    $n = strtolower(trim((string) ($cfg['krm_commerce_network'] ?? 'devnet')));
    return $n === 'mainnet' ? 'mainnet' : 'devnet';
}

function krmCoachSolscanTxUrl(string $signature): string
{
    $sig = trim($signature);
    if ($sig === '') {
        return '';
    }
    $base = 'https://solscan.io/tx/' . rawurlencode($sig);
    return krmCoachNetwork() === 'mainnet' ? $base : $base . '?cluster=devnet';
}

/**
 * Notifie contact@ (Brevo) — ne doit jamais faire échouer un paiement confirmé.
 *
 * @param array<string,mixed>|null $order
 * @param array<string,mixed> $extra
 * @return array{ok:bool,skipped?:bool,reason?:string,error?:string}
 */
function krmCoachNotifyAdminPayment(string $event, ?array $order, string $signature = '', array $extra = []): array
{
    try {
        $brevo = __DIR__ . '/brevo-lib.php';
        if (!is_file($brevo)) {
            return ['ok' => false, 'skipped' => true, 'reason' => 'brevo_lib_missing'];
        }
        require_once $brevo;
        if (!function_exists('brevoSendKrmAdminNotify')) {
            return ['ok' => false, 'skipped' => true, 'reason' => 'brevo_fn_missing'];
        }

        $cfg = krmCoachConfig();
        $to = trim((string) ($cfg['krm_admin_notify_email'] ?? 'contact@torinvest-trading.com'));
        $order = is_array($order) ? $order : [];
        $memberEmail = (string) ($order['member_email'] ?? '');
        $orderId = (string) ($order['id'] ?? '');
        $wallet = (string) ($order['client_wallet'] ?? '');
        $amountLabel = '';
        $actionHint = '';

        if ($event === 'usdc_pack_paid') {
            $krm = (int) ($order['amount_krm'] ?? 0);
            $usdc = $krm > 0 ? krmCoachPackUsdcAmount($krm) : 0;
            $amountLabel = $usdc . ' USDC → Trésorerie · pack ' . number_format($krm, 0, ',', ' ') . ' KRM à débourser';
            $actionHint = 'Paiement USDC confirmé. Envoyer les KRM depuis le wallet Trésorerie vers le wallet client (pending disbursement admin).';
            $disId = trim((string) ($extra['pending_disbursement_id'] ?? ''));
            if ($disId !== '') {
                $actionHint .= ' Disbursement: ' . $disId;
            }
        } elseif ($event === 'coaching_krm_paid') {
            $krm = (int) ($order['amount_krm'] ?? KRM_COACH_PRICE_KRM);
            $amountLabel = number_format($krm, 0, ',', ' ') . ' KRM → wallet Coaching';
            $actionHint = 'Coaching payé en KRM. Contacter le membre pour planifier la session 1h.';
            $reward = (int) ($extra['reward_krm'] ?? 0);
            if ($reward > 0) {
                $actionHint .= ' Reward promo en attente: ' . number_format($reward, 0, ',', ' ') . ' KRM.';
            }
        } elseif ($event === 'coaching_stripe_paid') {
            $amountLabel = (KRM_COACH_PRICE_EUR_CENTS / 100) . ' € Stripe (pas de reward KRM)';
            $actionHint = 'Coaching payé via Stripe. Contacter le membre pour planifier la session 1h.';
        }

        return brevoSendKrmAdminNotify([
            'to' => $to,
            'event' => $event,
            'member_email' => $memberEmail,
            'order_id' => $orderId,
            'signature' => $signature,
            'amount_label' => $amountLabel,
            'client_wallet' => $wallet,
            'network' => krmCoachNetwork(),
            'action_hint' => $actionHint,
            'solscan_url' => krmCoachSolscanTxUrl($signature),
            'admin_url' => 'https://www.torinvest-trading.com/admin-krm-coaching.html',
        ]);
    } catch (Throwable $e) {
        return ['ok' => false, 'error' => $e->getMessage()];
    }
}

function krmCoachAssertCommerceAllowed(): void
{
    if (!krmCoachSalesEnabled()) {
        throw new RuntimeException('SALES_DISABLED');
    }
}

/**
 * Stripe Test Mode (Payment Link coaching) peut rester ouvert
 * même si le kill-switch on-chain / Mainnet est OFF.
 */
function krmCoachStripeTestAllowed(): bool
{
    $cfg = krmCoachConfig();
    if (array_key_exists('krm_commerce_stripe_test_allowed', $cfg)) {
        return !empty($cfg['krm_commerce_stripe_test_allowed']);
    }
    return true;
}

function krmCoachAssertStripeAllowed(): void
{
    if (krmCoachSalesEnabled() || krmCoachStripeTestAllowed()) {
        return;
    }
    throw new RuntimeException('SALES_DISABLED');
}

function krmCoachStripePaymentLinkUrl(): string
{
    $live = 'https://buy.stripe.com/5kQ8wP0CL0DB7Aqcind7q03';
    $test = 'https://buy.stripe.com/test_5kQ8wP0CL0DB7Aqcind7q03';
    $cfg = krmCoachConfig();
    $url = trim((string) ($cfg['stripe_coaching_payment_link_url'] ?? ''));
    // Ne jamais servir le Payment Link Test une fois le Live créé.
    if ($url === '' || $url === $test || str_contains($url, 'buy.stripe.com/test_5kQ8wP0CL0DB7Aqcind7q03')) {
        return $live;
    }
    return $url;
}

function krmCoachStripePaymentLinkSlugs(): array
{
    $cfg = krmCoachConfig();
    $fromCfg = array_values(array_filter(array_map('trim', (array) ($cfg['stripe_payment_link_coaching_slugs'] ?? []))));
    $fromUrl = krmCoachStripePaymentLinkUrl();
    if (preg_match('#buy\\.stripe\\.com/(?:test_)?([A-Za-z0-9]+)#', $fromUrl, $m)) {
        $fromCfg[] = $m[1];
    }
    // Ne jamais inclure le slug VIP live
    $vip = 'eVq14nclt5XV3ka0zFd7q02';
    return array_values(array_unique(array_filter($fromCfg, static function ($s) use ($vip) {
        return $s !== '' && $s !== $vip;
    })));
}

function krmCoachMint(): string
{
    $cfg = krmCoachConfig();
    $net = krmCoachNetwork();
    if ($net === 'devnet') {
        $m = trim((string) ($cfg['krm_commerce_mint_devnet'] ?? ''));
        return $m !== '' ? $m : 'DevnetKrmMintReplaceMe11111111111111111111';
    }
    return trim((string) ($cfg['krm_commerce_mint_mainnet'] ?? KRM_COACH_MINT_MAINNET)) ?: KRM_COACH_MINT_MAINNET;
}

function krmCoachUsdcMint(): string
{
    $cfg = krmCoachConfig();
    $net = krmCoachNetwork();
    if ($net === 'devnet') {
        $m = trim((string) ($cfg['krm_commerce_usdc_mint_devnet'] ?? ''));
        // USDC Devnet Circle (souvent utilisé) — surchargeable
        return $m !== '' ? $m : '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU';
    }
    return trim((string) ($cfg['krm_commerce_usdc_mint_mainnet'] ?? KRM_COACH_USDC_MAINNET)) ?: KRM_COACH_USDC_MAINNET;
}

function krmCoachWalletTreasury(): string
{
    $cfg = krmCoachConfig();
    $net = krmCoachNetwork();
    if ($net === 'devnet') {
        return trim((string) ($cfg['krm_wallet_treasury_devnet'] ?? ''));
    }
    // Mainnet : uniquement si sales_enabled (sinon vide = pas de commerce)
    if (!krmCoachSalesEnabled()) {
        return '';
    }
    $w = trim((string) ($cfg['krm_wallet_treasury'] ?? ''));
    return $w !== '' ? $w : KRM_COACH_WALLET_TREASURY_MAINNET;
}

function krmCoachWalletCoaching(): string
{
    $cfg = krmCoachConfig();
    $net = krmCoachNetwork();
    if ($net === 'devnet') {
        return trim((string) ($cfg['krm_wallet_coaching_devnet'] ?? ''));
    }
    if (!krmCoachSalesEnabled()) {
        return '';
    }
    $w = trim((string) ($cfg['krm_wallet_coaching'] ?? ''));
    return $w !== '' ? $w : KRM_COACH_WALLET_COACHING_MAINNET;
}

function krmCoachWalletReserve(): string
{
    $cfg = krmCoachConfig();
    $net = krmCoachNetwork();
    if ($net === 'devnet') {
        $w = trim((string) ($cfg['krm_wallet_reserve_devnet'] ?? ''));
        return $w !== '' ? $w : 'DevnetReserveDoNotUse111111111111111111111';
    }
    $w = trim((string) ($cfg['krm_wallet_reserve'] ?? ''));
    return $w !== '' ? $w : KRM_COACH_WALLET_RESERVE_MAINNET;
}

function krmCoachIsForbiddenDestination(string $wallet): bool
{
    $wallet = trim($wallet);
    if ($wallet === '') {
        return true;
    }
    // Toujours bloquer la réserve Mainnet de référence + la réserve configurée (devnet/mainnet).
    $blocked = array_values(array_filter([
        KRM_COACH_WALLET_RESERVE_MAINNET,
        krmCoachWalletReserve(),
    ]));
    foreach ($blocked as $addr) {
        if ($addr !== '' && hash_equals($addr, $wallet)) {
            return true;
        }
    }
    return false;
}

function krmCoachAmountToRaw(int $amountUi, int $decimals = KRM_COACH_DECIMALS): string
{
    if ($amountUi < 0) {
        throw new InvalidArgumentException('AMOUNT_NEGATIVE');
    }
    if (function_exists('bcmul')) {
        $base = bcpow('10', (string) $decimals, 0);
        return bcmul((string) $amountUi, $base, 0);
    }
    return (string) ($amountUi * (10 ** $decimals));
}

/**
 * Montant USDC (unités UI) pour un pack KRM.
 * 20 000 KRM → 20 USDC (pas 20 000).
 */
function krmCoachPackUsdcAmount(int $packKrm): int
{
    if ($packKrm <= 0 || $packKrm % KRM_COACH_KRM_PER_USDC !== 0) {
        throw new InvalidArgumentException('PACK_USDC_RATIO');
    }
    return intdiv($packKrm, KRM_COACH_KRM_PER_USDC);
}

/** Raw SPL USDC attendu pour un pack (6 décimales). */
function krmCoachPackUsdcRaw(int $packKrm): string
{
    return krmCoachAmountToRaw(krmCoachPackUsdcAmount($packKrm), KRM_COACH_USDC_DECIMALS);
}

function krmCoachDataDir(): string
{
    $dir = __DIR__ . '/data/krm-coaching';
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    return $dir;
}

function krmCoachDbPath(): string
{
    return krmCoachDataDir() . '/commerce.sqlite';
}

function krmCoachPdo(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $pdo = new PDO('sqlite:' . krmCoachDbPath());
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec('PRAGMA foreign_keys = ON');
    krmCoachMigrate($pdo);
    return $pdo;
}

function krmCoachMigrate(PDO $pdo): void
{
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS services (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT NOT NULL DEFAULT "",
            amount_krm INTEGER NOT NULL,
            amount_eur_cents INTEGER,
            duration_minutes INTEGER NOT NULL DEFAULT 60,
            available INTEGER NOT NULL DEFAULT 1,
            reward_eligible INTEGER NOT NULL DEFAULT 0,
            active INTEGER NOT NULL DEFAULT 1,
            updated_at TEXT NOT NULL
        )'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY,
            member_email TEXT NOT NULL,
            service_id TEXT,
            pay_method TEXT NOT NULL,
            pack_krm INTEGER,
            status TEXT NOT NULL,
            amount_krm INTEGER NOT NULL DEFAULT 0,
            amount_eur_cents INTEGER NOT NULL DEFAULT 0,
            amount_usdc_raw TEXT,
            client_wallet TEXT,
            stripe_ref TEXT UNIQUE,
            usdc_tx TEXT UNIQUE,
            krm_sale_tx TEXT UNIQUE,
            coaching_pay_tx TEXT UNIQUE,
            reward_tx TEXT UNIQUE,
            reservation_unlocked INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )'
    );
    $pdo->exec('CREATE INDEX IF NOT EXISTS idx_krm_orders_email ON orders(member_email)');
    $pdo->exec('CREATE INDEX IF NOT EXISTS idx_krm_orders_status ON orders(status)');

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS ledger (
            id TEXT PRIMARY KEY,
            order_id TEXT,
            kind TEXT NOT NULL,
            amount_raw TEXT NOT NULL,
            mint TEXT,
            from_wallet TEXT,
            to_wallet TEXT,
            tx_sig TEXT,
            created_at TEXT NOT NULL,
            meta_json TEXT
        )'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS pending_disbursements (
            id TEXT PRIMARY KEY,
            order_id TEXT NOT NULL,
            kind TEXT NOT NULL,
            to_wallet TEXT NOT NULL,
            amount_krm INTEGER NOT NULL,
            amount_raw TEXT NOT NULL,
            status TEXT NOT NULL,
            expected_mint TEXT NOT NULL,
            from_wallet TEXT NOT NULL,
            signed_tx TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS rewards (
            id TEXT PRIMARY KEY,
            order_id TEXT NOT NULL UNIQUE,
            campaign_id TEXT,
            amount_krm INTEGER NOT NULL,
            status TEXT NOT NULL,
            tx_sig TEXT,
            created_at TEXT NOT NULL
        )'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS promo_campaign (
            id TEXT PRIMARY KEY,
            reward_krm INTEGER NOT NULL DEFAULT 5000,
            starts_at TEXT NOT NULL,
            ends_at TEXT,
            budget_krm_max INTEGER NOT NULL DEFAULT 0,
            budget_krm_spent INTEGER NOT NULL DEFAULT 0,
            active INTEGER NOT NULL DEFAULT 0,
            honor_engaged_orders INTEGER NOT NULL DEFAULT 1,
            updated_at TEXT NOT NULL
        )'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS entitlements (
            id TEXT PRIMARY KEY,
            member_email TEXT NOT NULL,
            order_id TEXT NOT NULL UNIQUE,
            service_id TEXT NOT NULL,
            hours REAL NOT NULL DEFAULT 1,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL,
            consumed_at TEXT
        )'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS used_signatures (
            signature TEXT PRIMARY KEY,
            order_id TEXT NOT NULL,
            kind TEXT NOT NULL,
            created_at TEXT NOT NULL
        )'
    );

    krmCoachSeedCatalog($pdo);
    krmCoachSeedPromo($pdo);
}

function krmCoachSeedCatalog(PDO $pdo): void
{
    $stmt = $pdo->prepare('SELECT id FROM services WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => KRM_COACH_SERVICE_ID]);
    if ($stmt->fetchColumn()) {
        return;
    }
    $now = gmdate('c');
    $ins = $pdo->prepare(
        'INSERT INTO services
         (id, name, description, amount_krm, amount_eur_cents, duration_minutes, available, reward_eligible, active, updated_at)
         VALUES (:id, :name, :description, :amount_krm, :amount_eur_cents, 60, 1, 1, 1, :updated_at)'
    );
    $ins->execute([
        ':id' => KRM_COACH_SERVICE_ID,
        ':name' => 'Coaching 1 heure',
        ':description' => 'Séance de coaching individuel d’une heure.',
        ':amount_krm' => KRM_COACH_PRICE_KRM,
        ':amount_eur_cents' => KRM_COACH_PRICE_EUR_CENTS,
        ':updated_at' => $now,
    ]);
}

function krmCoachSeedPromo(PDO $pdo): void
{
    $count = (int) $pdo->query('SELECT COUNT(*) FROM promo_campaign')->fetchColumn();
    if ($count > 0) {
        return;
    }
    $now = gmdate('c');
    $ins = $pdo->prepare(
        'INSERT INTO promo_campaign
         (id, reward_krm, starts_at, ends_at, budget_krm_max, budget_krm_spent, active, honor_engaged_orders, updated_at)
         VALUES (:id, :reward_krm, :starts_at, NULL, :budget_max, 0, 0, 1, :updated_at)'
    );
    $ins->execute([
        ':id' => 'promo_default',
        ':reward_krm' => KRM_COACH_REWARD_DEFAULT,
        ':starts_at' => $now,
        ':budget_max' => 500000,
        ':updated_at' => $now,
    ]);
}

function krmCoachNewId(string $prefix): string
{
    return $prefix . bin2hex(random_bytes(12));
}

function krmCoachPublicConfig(): array
{
    return [
        'salesEnabled' => krmCoachSalesEnabled(),
        'network' => krmCoachNetwork(),
        'mint' => krmCoachMint(),
        'usdcMint' => krmCoachUsdcMint(),
        'decimals' => KRM_COACH_DECIMALS,
        'wallets' => [
            'treasury' => krmCoachWalletTreasury(),
            'coaching' => krmCoachWalletCoaching(),
            // Réserve : affichage admin seulement ; jamais destinataire commercial côté client
            'reserveConfigured' => krmCoachWalletReserve() !== '',
        ],
        'mainnetReference' => [
            'mint' => KRM_COACH_MINT_MAINNET,
            'usdc' => KRM_COACH_USDC_MAINNET,
            'treasury' => KRM_COACH_WALLET_TREASURY_MAINNET,
            'coaching' => KRM_COACH_WALLET_COACHING_MAINNET,
            'reserve' => KRM_COACH_WALLET_RESERVE_MAINNET,
        ],
        'packs' => array_map(static function (int $k) {
            $usdc = krmCoachPackUsdcAmount($k);
            return [
                'krm' => $k,
                'usdc' => $usdc,
                'usdcRaw' => krmCoachPackUsdcRaw($k),
                'krmRaw' => krmCoachAmountToRaw($k, KRM_COACH_DECIMALS),
            ];
        }, KRM_COACH_PACKS),
        'coaching' => [
            'serviceId' => KRM_COACH_SERVICE_ID,
            'amountKrm' => KRM_COACH_PRICE_KRM,
            'amountEurCents' => KRM_COACH_PRICE_EUR_CENTS,
            'rewardDefaultKrm' => KRM_COACH_REWARD_DEFAULT,
        ],
        'explorerTxBase' => krmCoachNetwork() === 'devnet'
            ? 'https://solscan.io/tx/'
            : 'https://solscan.io/tx/',
        'explorerClusterQuery' => krmCoachNetwork() === 'devnet' ? '?cluster=devnet' : '',
        'stripePaymentLinkUrl' => krmCoachStripePaymentLinkUrl(),
        'stripeTestAllowed' => krmCoachStripeTestAllowed(),
        'note' => 'Le solde KRM affiché doit toujours provenir du RPC on-chain, jamais d’un solde fictif en base.',
    ];
}

function krmCoachStripeCheckoutUrl(string $orderId, string $email = ''): string
{
    $base = krmCoachStripePaymentLinkUrl();
    $params = ['client_reference_id' => $orderId];
    if (filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $params['prefilled_email'] = strtolower(trim($email));
    }
    $sep = str_contains($base, '?') ? '&' : '?';
    return $base . $sep . http_build_query($params);
}

function krmCoachListServices(bool $activeOnly = true): array
{
    $pdo = krmCoachPdo();
    $sql = 'SELECT * FROM services';
    if ($activeOnly) {
        $sql .= ' WHERE active = 1 AND available = 1';
    }
    $sql .= ' ORDER BY amount_krm ASC';
    return $pdo->query($sql)->fetchAll(PDO::FETCH_ASSOC) ?: [];
}

function krmCoachGetService(string $id): ?array
{
    $pdo = krmCoachPdo();
    $stmt = $pdo->prepare('SELECT * FROM services WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $id]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    return $row ?: null;
}

function krmCoachUpsertService(array $input): array
{
    $id = trim((string) ($input['id'] ?? ''));
    if ($id === '') {
        throw new InvalidArgumentException('SERVICE_ID_REQUIRED');
    }
    $amountKrm = (int) ($input['amount_krm'] ?? $input['amountKrm'] ?? 0);
    if (!in_array($amountKrm, KRM_COACH_PACKS, true) && $amountKrm !== KRM_COACH_PRICE_KRM) {
        // Autorise les paliers catalogue documentés
        if ($amountKrm < 1000) {
            throw new InvalidArgumentException('AMOUNT_KRM_INVALID');
        }
    }
    $now = gmdate('c');
    $pdo = krmCoachPdo();
    $pdo->prepare(
        'INSERT INTO services
         (id, name, description, amount_krm, amount_eur_cents, duration_minutes, available, reward_eligible, active, updated_at)
         VALUES (:id, :name, :description, :amount_krm, :amount_eur_cents, :duration, :available, :reward_eligible, :active, :updated_at)
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name,
           description = excluded.description,
           amount_krm = excluded.amount_krm,
           amount_eur_cents = excluded.amount_eur_cents,
           duration_minutes = excluded.duration_minutes,
           available = excluded.available,
           reward_eligible = excluded.reward_eligible,
           active = excluded.active,
           updated_at = excluded.updated_at'
    )->execute([
        ':id' => $id,
        ':name' => trim((string) ($input['name'] ?? $id)),
        ':description' => trim((string) ($input['description'] ?? '')),
        ':amount_krm' => $amountKrm,
        ':amount_eur_cents' => isset($input['amount_eur_cents']) || isset($input['amountEurCents'])
            ? (int) ($input['amount_eur_cents'] ?? $input['amountEurCents'])
            : null,
        ':duration' => (int) ($input['duration_minutes'] ?? $input['durationMinutes'] ?? 60),
        ':available' => !empty($input['available']) ? 1 : 0,
        ':reward_eligible' => !empty($input['reward_eligible'] ?? $input['rewardEligible']) ? 1 : 0,
        ':active' => array_key_exists('active', $input) ? (!empty($input['active']) ? 1 : 0) : 1,
        ':updated_at' => $now,
    ]);
    return krmCoachGetService($id) ?? [];
}

function krmCoachGetPromo(): ?array
{
    $pdo = krmCoachPdo();
    $row = $pdo->query('SELECT * FROM promo_campaign ORDER BY updated_at DESC LIMIT 1')->fetch(PDO::FETCH_ASSOC);
    return $row ?: null;
}

function krmCoachUpdatePromo(array $input): array
{
    $promo = krmCoachGetPromo();
    if (!$promo) {
        krmCoachSeedPromo(krmCoachPdo());
        $promo = krmCoachGetPromo();
    }
    $id = (string) $promo['id'];
    $now = gmdate('c');
    $reward = isset($input['reward_krm']) || isset($input['rewardKrm'])
        ? (int) ($input['reward_krm'] ?? $input['rewardKrm'])
        : (int) $promo['reward_krm'];
    if ($reward < 0) {
        throw new InvalidArgumentException('REWARD_INVALID');
    }
    $pdo = krmCoachPdo();
    $pdo->prepare(
        'UPDATE promo_campaign SET
           reward_krm = :reward_krm,
           starts_at = :starts_at,
           ends_at = :ends_at,
           budget_krm_max = :budget_max,
           active = :active,
           honor_engaged_orders = :honor,
           updated_at = :updated_at
         WHERE id = :id'
    )->execute([
        ':reward_krm' => $reward,
        ':starts_at' => trim((string) ($input['starts_at'] ?? $input['startsAt'] ?? $promo['starts_at'])),
        ':ends_at' => ($input['ends_at'] ?? $input['endsAt'] ?? $promo['ends_at']) !== null
            && trim((string) ($input['ends_at'] ?? $input['endsAt'] ?? '')) !== ''
            ? trim((string) ($input['ends_at'] ?? $input['endsAt']))
            : null,
        ':budget_max' => (int) ($input['budget_krm_max'] ?? $input['budgetKrmMax'] ?? $promo['budget_krm_max']),
        ':active' => !empty($input['active']) ? 1 : 0,
        ':honor' => array_key_exists('honor_engaged_orders', $input) || array_key_exists('honorEngagedOrders', $input)
            ? (!empty($input['honor_engaged_orders'] ?? $input['honorEngagedOrders']) ? 1 : 0)
            : (int) $promo['honor_engaged_orders'],
        ':updated_at' => $now,
        ':id' => $id,
    ]);
    return krmCoachGetPromo() ?? [];
}

function krmCoachPromoIsActive(?array $promo = null, ?string $atIso = null): bool
{
    $promo = $promo ?? krmCoachGetPromo();
    if (!$promo || !(int) ($promo['active'] ?? 0)) {
        return false;
    }
    $ts = $atIso ? strtotime($atIso) : time();
    if ($ts === false) {
        $ts = time();
    }
    $start = strtotime((string) $promo['starts_at']);
    if ($start !== false && $ts < $start) {
        return false;
    }
    $ends = trim((string) ($promo['ends_at'] ?? ''));
    if ($ends !== '') {
        $endTs = strtotime($ends);
        if ($endTs !== false && $ts > $endTs) {
            return false;
        }
    }
    $max = (int) ($promo['budget_krm_max'] ?? 0);
    $spent = (int) ($promo['budget_krm_spent'] ?? 0);
    if ($max > 0 && $spent >= $max) {
        return false;
    }
    return true;
}

function krmCoachGetOrder(string $id): ?array
{
    $pdo = krmCoachPdo();
    $stmt = $pdo->prepare('SELECT * FROM orders WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $id]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    return $row ?: null;
}

function krmCoachSetOrderStatus(string $orderId, string $status, array $extra = []): array
{
    $order = krmCoachGetOrder($orderId);
    if (!$order) {
        throw new RuntimeException('ORDER_NOT_FOUND');
    }
    $now = gmdate('c');
    $fields = ['status = :status', 'updated_at = :updated_at'];
    $params = [':status' => $status, ':updated_at' => $now, ':id' => $orderId];
    foreach (
        [
            'stripe_ref' => 'stripe_ref',
            'usdc_tx' => 'usdc_tx',
            'krm_sale_tx' => 'krm_sale_tx',
            'coaching_pay_tx' => 'coaching_pay_tx',
            'reward_tx' => 'reward_tx',
            'client_wallet' => 'client_wallet',
            'reservation_unlocked' => 'reservation_unlocked',
        ] as $key => $col
    ) {
        if (array_key_exists($key, $extra)) {
            $fields[] = $col . ' = :' . $col;
            $params[':' . $col] = $extra[$key];
        }
    }
    $sql = 'UPDATE orders SET ' . implode(', ', $fields) . ' WHERE id = :id';
    krmCoachPdo()->prepare($sql)->execute($params);
    return krmCoachGetOrder($orderId) ?? [];
}

function krmCoachLedgerAdd(
    string $kind,
    string $amountRaw,
    ?string $orderId = null,
    ?string $mint = null,
    ?string $from = null,
    ?string $to = null,
    ?string $tx = null,
    array $meta = []
): void {
    if ($to !== null && krmCoachIsForbiddenDestination($to)) {
        throw new RuntimeException('RESERVE_FORBIDDEN');
    }
    krmCoachPdo()->prepare(
        'INSERT INTO ledger (id, order_id, kind, amount_raw, mint, from_wallet, to_wallet, tx_sig, created_at, meta_json)
         VALUES (:id, :order_id, :kind, :amount_raw, :mint, :from_wallet, :to_wallet, :tx_sig, :created_at, :meta_json)'
    )->execute([
        ':id' => krmCoachNewId('led_'),
        ':order_id' => $orderId,
        ':kind' => $kind,
        ':amount_raw' => $amountRaw,
        ':mint' => $mint,
        ':from_wallet' => $from,
        ':to_wallet' => $to,
        ':tx_sig' => $tx,
        ':created_at' => gmdate('c'),
        ':meta_json' => $meta ? json_encode($meta, JSON_UNESCAPED_UNICODE) : null,
    ]);
}

function krmCoachMarkSignatureUsed(string $signature, string $orderId, string $kind): void
{
    $signature = trim($signature);
    if ($signature === '') {
        throw new InvalidArgumentException('SIGNATURE_MISSING');
    }
    $pdo = krmCoachPdo();
    $stmt = $pdo->prepare('SELECT order_id, kind FROM used_signatures WHERE signature = :s LIMIT 1');
    $stmt->execute([':s' => $signature]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if ($row) {
        if ((string) $row['order_id'] === $orderId && (string) $row['kind'] === $kind) {
            return; // idempotent
        }
        throw new RuntimeException('SIGNATURE_ALREADY_USED');
    }
    $pdo->prepare(
        'INSERT INTO used_signatures (signature, order_id, kind, created_at) VALUES (:s, :o, :k, :c)'
    )->execute([
        ':s' => $signature,
        ':o' => $orderId,
        ':k' => $kind,
        ':c' => gmdate('c'),
    ]);
}

function krmCoachCreateStripeOrder(string $email, string $serviceId = KRM_COACH_SERVICE_ID): array
{
    krmCoachAssertStripeAllowed();
    $service = krmCoachGetService($serviceId);
    if (!$service || !(int) $service['active'] || !(int) $service['available']) {
        throw new RuntimeException('SERVICE_UNAVAILABLE');
    }
    $eur = (int) ($service['amount_eur_cents'] ?? 0);
    if ($eur !== KRM_COACH_PRICE_EUR_CENTS && $serviceId === KRM_COACH_SERVICE_ID) {
        $eur = KRM_COACH_PRICE_EUR_CENTS;
    }
    if ($eur <= 0) {
        throw new RuntimeException('EUR_PRICE_MISSING');
    }
    $now = gmdate('c');
    $id = krmCoachNewId('ord_');
    krmCoachPdo()->prepare(
        'INSERT INTO orders
         (id, member_email, service_id, pay_method, pack_krm, status, amount_krm, amount_eur_cents,
          amount_usdc_raw, client_wallet, created_at, updated_at)
         VALUES (:id, :email, :service_id, :pay_method, NULL, :status, 0, :eur, NULL, NULL, :c, :u)'
    )->execute([
        ':id' => $id,
        ':email' => strtolower(trim($email)),
        ':service_id' => $serviceId,
        ':pay_method' => 'stripe',
        ':status' => 'AWAITING_STRIPE',
        ':eur' => $eur,
        ':c' => $now,
        ':u' => $now,
    ]);
    return krmCoachGetOrder($id) ?? [];
}

function krmCoachCreatePackOrder(string $email, int $packKrm, string $clientWallet): array
{
    krmCoachAssertCommerceAllowed();
    if (!in_array($packKrm, KRM_COACH_PACKS, true)) {
        throw new InvalidArgumentException('PACK_INVALID');
    }
    $clientWallet = trim($clientWallet);
    if ($clientWallet === '') {
        throw new InvalidArgumentException('WALLET_MISSING');
    }
    $treasury = krmCoachWalletTreasury();
    if ($treasury === '') {
        throw new RuntimeException('TREASURY_MISSING');
    }
    if (krmCoachIsForbiddenDestination($treasury)) {
        throw new RuntimeException('RESERVE_FORBIDDEN');
    }
    $now = gmdate('c');
    $id = krmCoachNewId('ord_');
    // 1 000 KRM = 1 USDC → 20 000 KRM pack = 20 USDC (raw 20000000), jamais 20 000 USDC.
    $usdcRaw = krmCoachPackUsdcRaw($packKrm);
    krmCoachPdo()->prepare(
        'INSERT INTO orders
         (id, member_email, service_id, pay_method, pack_krm, status, amount_krm, amount_eur_cents,
          amount_usdc_raw, client_wallet, created_at, updated_at)
         VALUES (:id, :email, NULL, :pay_method, :pack, :status, :amount_krm, 0, :usdc_raw, :wallet, :c, :u)'
    )->execute([
        ':id' => $id,
        ':email' => strtolower(trim($email)),
        ':pay_method' => 'krm_pack',
        ':pack' => $packKrm,
        ':status' => 'AWAITING_USDC',
        ':amount_krm' => $packKrm,
        ':usdc_raw' => $usdcRaw,
        ':wallet' => $clientWallet,
        ':c' => $now,
        ':u' => $now,
    ]);
    return krmCoachGetOrder($id) ?? [];
}

function krmCoachCreateKrmCoachingOrder(string $email, string $clientWallet, string $serviceId = KRM_COACH_SERVICE_ID): array
{
    krmCoachAssertCommerceAllowed();
    $service = krmCoachGetService($serviceId);
    if (!$service || !(int) $service['active'] || !(int) $service['available']) {
        throw new RuntimeException('SERVICE_UNAVAILABLE');
    }
    $clientWallet = trim($clientWallet);
    if ($clientWallet === '') {
        throw new InvalidArgumentException('WALLET_MISSING');
    }
    $coaching = krmCoachWalletCoaching();
    if ($coaching === '') {
        throw new RuntimeException('COACHING_WALLET_MISSING');
    }
    if (krmCoachIsForbiddenDestination($coaching)) {
        throw new RuntimeException('RESERVE_FORBIDDEN');
    }
    $now = gmdate('c');
    $id = krmCoachNewId('ord_');
    $amountKrm = (int) $service['amount_krm'];
    krmCoachPdo()->prepare(
        'INSERT INTO orders
         (id, member_email, service_id, pay_method, pack_krm, status, amount_krm, amount_eur_cents,
          amount_usdc_raw, client_wallet, created_at, updated_at)
         VALUES (:id, :email, :service_id, :pay_method, NULL, :status, :amount_krm, 0, NULL, :wallet, :c, :u)'
    )->execute([
        ':id' => $id,
        ':email' => strtolower(trim($email)),
        ':service_id' => $serviceId,
        ':pay_method' => 'krm',
        ':status' => 'AWAITING_COACHING_PAY',
        ':amount_krm' => $amountKrm,
        ':wallet' => $clientWallet,
        ':c' => $now,
        ':u' => $now,
    ]);
    return krmCoachGetOrder($id) ?? [];
}

function krmCoachUnlockReservation(string $orderId): array
{
    $order = krmCoachGetOrder($orderId);
    if (!$order) {
        throw new RuntimeException('ORDER_NOT_FOUND');
    }
    if ((int) $order['reservation_unlocked'] === 1) {
        return $order;
    }
    $pdo = krmCoachPdo();
    $ownsTx = !$pdo->inTransaction();
    if ($ownsTx) {
        $pdo->beginTransaction();
    }
    try {
        $entId = krmCoachNewId('ent_');
        $pdo->prepare(
            'INSERT INTO entitlements
             (id, member_email, order_id, service_id, hours, status, created_at, consumed_at)
             VALUES (:id, :email, :order_id, :service_id, 1, :status, :c, NULL)'
        )->execute([
            ':id' => $entId,
            ':email' => $order['member_email'],
            ':order_id' => $orderId,
            ':service_id' => (string) ($order['service_id'] ?? KRM_COACH_SERVICE_ID),
            ':status' => 'AVAILABLE',
            ':c' => gmdate('c'),
        ]);
        $pdo->prepare(
            'UPDATE orders SET reservation_unlocked = 1, updated_at = :u WHERE id = :id'
        )->execute([':u' => gmdate('c'), ':id' => $orderId]);
        if ($ownsTx) {
            $pdo->commit();
        }
    } catch (Throwable $e) {
        if ($ownsTx && $pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
    return krmCoachGetOrder($orderId) ?? [];
}

function krmCoachCreatePendingDisbursement(
    string $orderId,
    string $kind,
    string $toWallet,
    int $amountKrm
): array {
    if (krmCoachIsForbiddenDestination($toWallet)) {
        throw new RuntimeException('RESERVE_FORBIDDEN');
    }
    $treasury = krmCoachWalletTreasury();
    if ($treasury === '') {
        throw new RuntimeException('TREASURY_MISSING');
    }
    $now = gmdate('c');
    $id = krmCoachNewId('dis_');
    $raw = krmCoachAmountToRaw($amountKrm);
    krmCoachPdo()->prepare(
        'INSERT INTO pending_disbursements
         (id, order_id, kind, to_wallet, amount_krm, amount_raw, status, expected_mint, from_wallet, signed_tx, created_at, updated_at)
         VALUES (:id, :order_id, :kind, :to_wallet, :amount_krm, :amount_raw, :status, :mint, :from_wallet, NULL, :c, :u)'
    )->execute([
        ':id' => $id,
        ':order_id' => $orderId,
        ':kind' => $kind,
        ':to_wallet' => $toWallet,
        ':amount_krm' => $amountKrm,
        ':amount_raw' => $raw,
        ':status' => 'PENDING',
        ':mint' => krmCoachMint(),
        ':from_wallet' => $treasury,
        ':c' => $now,
        ':u' => $now,
    ]);
    $stmt = krmCoachPdo()->prepare('SELECT * FROM pending_disbursements WHERE id = :id');
    $stmt->execute([':id' => $id]);
    return $stmt->fetch(PDO::FETCH_ASSOC) ?: [];
}

function krmCoachListPendingDisbursements(string $status = 'PENDING'): array
{
    $pdo = krmCoachPdo();
    $stmt = $pdo->prepare(
        'SELECT * FROM pending_disbursements WHERE status = :s ORDER BY created_at ASC'
    );
    $stmt->execute([':s' => $status]);
    return $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [];
}

function krmCoachHeliusRpc(array $payload): array
{
    $cfg = krmCoachConfig();
    $apiKey = (string) ($cfg['helius_api_key'] ?? '');
    if ($apiKey === '' || $apiKey === 'VOTRE_CLE_HELIUS_ICI') {
        throw new RuntimeException('HELIUS_NOT_CONFIGURED');
    }
    $net = krmCoachNetwork();
    $url = $net === 'devnet'
        ? 'https://devnet.helius-rpc.com/?api-key=' . urlencode($apiKey)
        : 'https://mainnet.helius-rpc.com/?api-key=' . urlencode($apiKey);
    // Autoriser override RPC test
    $override = trim((string) ($cfg['krm_commerce_rpc_url'] ?? ''));
    if ($override !== '') {
        $url = $override;
    }
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($payload),
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 30,
        CURLOPT_CONNECTTIMEOUT => 10,
    ]);
    $response = curl_exec($ch);
    $errno = curl_errno($ch);
    curl_close($ch);
    if ($response === false || $errno) {
        throw new RuntimeException('RPC_FAILED');
    }
    $data = json_decode($response, true);
    if (!is_array($data)) {
        throw new RuntimeException('RPC_INVALID_JSON');
    }
    if (isset($data['error'])) {
        throw new RuntimeException((string) ($data['error']['message'] ?? 'RPC_ERROR'));
    }
    return $data;
}

function krmCoachCollectInstructions(array $tx): array
{
    $all = [];
    foreach ($tx['transaction']['message']['instructions'] ?? [] as $ix) {
        $all[] = $ix;
    }
    foreach ($tx['meta']['innerInstructions'] ?? [] as $inner) {
        foreach ($inner['instructions'] ?? [] as $ix) {
            $all[] = $ix;
        }
    }
    return $all;
}

/**
 * Vérifie un transferChecked SPL vers un owner attendu.
 */
function krmCoachVerifySplTransfer(array $input): array
{
    $signature = trim((string) ($input['signature'] ?? ''));
    $payer = trim((string) ($input['payer'] ?? ''));
    $destOwner = trim((string) ($input['destinationOwner'] ?? ''));
    $mint = trim((string) ($input['mint'] ?? ''));
    $expectedRaw = (string) ($input['expectedRaw'] ?? '');
    $decimals = (int) ($input['decimals'] ?? KRM_COACH_DECIMALS);

    $out = [
        'valid' => false,
        'signature' => $signature !== '' ? $signature : null,
        'payer' => $payer !== '' ? $payer : null,
        'destinationOwner' => $destOwner !== '' ? $destOwner : null,
        'mint' => $mint !== '' ? $mint : null,
        'amountRaw' => $expectedRaw !== '' ? $expectedRaw : null,
        'confirmedAt' => null,
        'error' => null,
    ];

    if ($signature === '') {
        $out['error'] = 'SIGNATURE_MISSING';
        return $out;
    }
    if ($payer === '' || $destOwner === '' || $mint === '' || $expectedRaw === '') {
        $out['error'] = 'MISSING_FIELDS';
        return $out;
    }
    if (krmCoachIsForbiddenDestination($destOwner)) {
        $out['error'] = 'RESERVE_FORBIDDEN';
        return $out;
    }

    try {
        $rpc = krmCoachHeliusRpc([
            'jsonrpc' => '2.0',
            'id' => 1,
            'method' => 'getTransaction',
            'params' => [
                $signature,
                [
                    'encoding' => 'jsonParsed',
                    'commitment' => 'confirmed',
                    'maxSupportedTransactionVersion' => 0,
                ],
            ],
        ]);
    } catch (Throwable $e) {
        $out['error'] = $e->getMessage();
        return $out;
    }

    $tx = $rpc['result'] ?? null;
    if (!$tx) {
        $out['error'] = 'TX_NOT_FOUND';
        return $out;
    }
    if (!empty($tx['meta']['err'])) {
        $out['error'] = 'TX_FAILED_ONCHAIN';
        return $out;
    }

    $matched = false;
    $hint = 'NO_MATCHING_TRANSFER';
    foreach (krmCoachCollectInstructions($tx) as $ix) {
        $parsed = $ix['parsed'] ?? null;
        if (!is_array($parsed) || ($parsed['type'] ?? '') !== 'transferChecked') {
            continue;
        }
        $info = $parsed['info'] ?? [];
        $tokenAmount = $info['tokenAmount'] ?? [];
        $mintOk = ($info['mint'] ?? '') === $mint;
        $amountOk = (string) ($tokenAmount['amount'] ?? '') === $expectedRaw;
        $decimalsOk = !isset($tokenAmount['decimals']) || (int) $tokenAmount['decimals'] === $decimals;
        $authority = (string) ($info['authority'] ?? '');
        $payerOk = $authority === $payer;
        $destOwnerOk = false;
        foreach ($tx['meta']['postTokenBalances'] ?? [] as $p) {
            if (($p['mint'] ?? '') !== $mint) {
                continue;
            }
            if (($p['owner'] ?? '') === $destOwner) {
                $destOwnerOk = true;
            }
        }
        if ($mintOk && $amountOk && $decimalsOk && $payerOk && $destOwnerOk) {
            $matched = true;
            break;
        }
        if (!$mintOk) {
            $hint = 'WRONG_MINT';
        } elseif (!$destOwnerOk) {
            $hint = 'WRONG_RECIPIENT';
        } elseif (!$amountOk) {
            $hint = 'WRONG_AMOUNT';
        } elseif (!$payerOk) {
            $hint = 'WRONG_PAYER';
        }
    }

    if (!$matched) {
        $out['error'] = $hint;
        return $out;
    }

    $out['valid'] = true;
    $out['error'] = null;
    $out['confirmedAt'] = isset($tx['blockTime'])
        ? gmdate('c', (int) $tx['blockTime'])
        : gmdate('c');
    return $out;
}

function krmCoachConfirmUsdcPayment(string $orderId, string $signature): array
{
    krmCoachAssertCommerceAllowed();
    $order = krmCoachGetOrder($orderId);
    if (!$order || $order['pay_method'] !== 'krm_pack') {
        throw new RuntimeException('ORDER_INVALID');
    }
    if (!in_array($order['status'], ['AWAITING_USDC', 'USDC_CONFIRMED', 'AWAITING_KRM_DISBURSEMENT', 'KRM_CREDITED'], true)) {
        throw new RuntimeException('ORDER_STATUS');
    }
    // Idempotence : même signature déjà enregistrée sur cette commande
    if ((string) ($order['usdc_tx'] ?? '') === $signature && $signature !== '') {
        return [
            'ok' => true,
            'idempotent' => true,
            'order' => $order,
            'pendingDisbursement' => null,
        ];
    }
    if ($order['status'] !== 'AWAITING_USDC') {
        throw new RuntimeException('ORDER_STATUS');
    }
    $treasury = krmCoachWalletTreasury();
    $payer = (string) $order['client_wallet'];
    $expectedRaw = (string) $order['amount_usdc_raw'];

    $verification = krmCoachVerifySplTransfer([
        'signature' => $signature,
        'payer' => $payer,
        'destinationOwner' => $treasury,
        'mint' => krmCoachUsdcMint(),
        'expectedRaw' => $expectedRaw,
        'decimals' => KRM_COACH_USDC_DECIMALS,
    ]);
    if (empty($verification['valid'])) {
        return ['ok' => false, 'error' => $verification['error'] ?? 'VERIFY_FAILED', 'verification' => $verification];
    }

    $pdo = krmCoachPdo();
    $pdo->beginTransaction();
    try {
        krmCoachMarkSignatureUsed($signature, $orderId, 'USDC_IN');
        krmCoachSetOrderStatus($orderId, 'USDC_CONFIRMED', ['usdc_tx' => $signature]);
        krmCoachLedgerAdd(
            'USDC_IN',
            $expectedRaw,
            $orderId,
            krmCoachUsdcMint(),
            $payer,
            $treasury,
            $signature
        );
        $dis = krmCoachCreatePendingDisbursement(
            $orderId,
            'SALE_KRM',
            $payer,
            (int) $order['amount_krm']
        );
        krmCoachSetOrderStatus($orderId, 'AWAITING_KRM_DISBURSEMENT');
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    $orderFresh = krmCoachGetOrder($orderId);
    $notify = krmCoachNotifyAdminPayment('usdc_pack_paid', $orderFresh, $signature, [
        'pending_disbursement_id' => is_array($dis) ? (string) ($dis['id'] ?? '') : '',
    ]);

    return [
        'ok' => true,
        'order' => $orderFresh,
        'verification' => $verification,
        'pendingDisbursement' => $dis,
        'adminNotify' => $notify,
    ];
}

function krmCoachConfirmCoachingKrmPay(string $orderId, string $signature): array
{
    krmCoachAssertCommerceAllowed();
    $order = krmCoachGetOrder($orderId);
    if (!$order || $order['pay_method'] !== 'krm') {
        throw new RuntimeException('ORDER_INVALID');
    }
    if ((string) ($order['coaching_pay_tx'] ?? '') === $signature && $signature !== '') {
        return [
            'ok' => true,
            'idempotent' => true,
            'order' => $order,
            'reward' => null,
            'pendingDisbursement' => null,
            'stripeReward' => false,
        ];
    }
    if ($order['status'] !== 'AWAITING_COACHING_PAY') {
        throw new RuntimeException('ORDER_STATUS');
    }
    $coachingWallet = krmCoachWalletCoaching();
    $payer = (string) $order['client_wallet'];
    $expectedRaw = krmCoachAmountToRaw((int) $order['amount_krm']);

    $verification = krmCoachVerifySplTransfer([
        'signature' => $signature,
        'payer' => $payer,
        'destinationOwner' => $coachingWallet,
        'mint' => krmCoachMint(),
        'expectedRaw' => $expectedRaw,
        'decimals' => KRM_COACH_DECIMALS,
    ]);
    if (empty($verification['valid'])) {
        return ['ok' => false, 'error' => $verification['error'] ?? 'VERIFY_FAILED', 'verification' => $verification];
    }

    $pdo = krmCoachPdo();
    $pdo->beginTransaction();
    try {
        krmCoachMarkSignatureUsed($signature, $orderId, 'KRM_IN_COACHING');
        krmCoachSetOrderStatus($orderId, 'PAID_KRM', ['coaching_pay_tx' => $signature]);
        krmCoachLedgerAdd(
            'KRM_IN_COACHING',
            $expectedRaw,
            $orderId,
            krmCoachMint(),
            $payer,
            $coachingWallet,
            $signature
        );
        krmCoachUnlockReservation($orderId);

        $reward = null;
        $dis = null;
        $service = krmCoachGetService((string) $order['service_id']);
        $promo = krmCoachGetPromo();
        $eligible = $service && (int) ($service['reward_eligible'] ?? 0) === 1;
        if ($eligible && krmCoachPromoIsActive($promo)) {
            $existing = $pdo->prepare('SELECT id FROM rewards WHERE order_id = :o LIMIT 1');
            $existing->execute([':o' => $orderId]);
            if (!$existing->fetchColumn()) {
                $amountReward = (int) ($promo['reward_krm'] ?? KRM_COACH_REWARD_DEFAULT);
                $rewardId = krmCoachNewId('rew_');
                $pdo->prepare(
                    'INSERT INTO rewards (id, order_id, campaign_id, amount_krm, status, tx_sig, created_at)
                     VALUES (:id, :order_id, :campaign_id, :amount_krm, :status, NULL, :c)'
                )->execute([
                    ':id' => $rewardId,
                    ':order_id' => $orderId,
                    ':campaign_id' => (string) ($promo['id'] ?? ''),
                    ':amount_krm' => $amountReward,
                    ':status' => 'PENDING',
                    ':c' => gmdate('c'),
                ]);
                $pdo->prepare(
                    'UPDATE promo_campaign SET budget_krm_spent = budget_krm_spent + :a, updated_at = :u WHERE id = :id'
                )->execute([
                    ':a' => $amountReward,
                    ':u' => gmdate('c'),
                    ':id' => (string) $promo['id'],
                ]);
                $dis = krmCoachCreatePendingDisbursement($orderId, 'REWARD', $payer, $amountReward);
                $reward = ['id' => $rewardId, 'amount_krm' => $amountReward, 'status' => 'PENDING'];
            }
        }
        krmCoachSetOrderStatus($orderId, 'COMPLETED');
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    $orderFresh = krmCoachGetOrder($orderId);
    $notify = krmCoachNotifyAdminPayment('coaching_krm_paid', $orderFresh, $signature, [
        'reward_krm' => is_array($reward) ? (int) ($reward['amount_krm'] ?? 0) : 0,
    ]);

    return [
        'ok' => true,
        'order' => $orderFresh,
        'verification' => $verification,
        'reward' => $reward,
        'pendingDisbursement' => $dis,
        'stripeReward' => false,
        'adminNotify' => $notify,
    ];
}

/**
 * Après signature manuelle Phantom : vérifier la sortie KRM Treasury → client.
 */
function krmCoachConfirmDisbursement(string $disbursementId, string $signature): array
{
    krmCoachAssertCommerceAllowed();
    $pdo = krmCoachPdo();
    $stmt = $pdo->prepare('SELECT * FROM pending_disbursements WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $disbursementId]);
    $dis = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$dis) {
        throw new RuntimeException('DISBURSEMENT_NOT_FOUND');
    }
    if ($dis['status'] === 'SIGNED' && (string) ($dis['signed_tx'] ?? '') === $signature) {
        return ['ok' => true, 'disbursement' => $dis, 'idempotent' => true];
    }
    if ($dis['status'] !== 'PENDING') {
        throw new RuntimeException('DISBURSEMENT_STATUS');
    }

    $verification = krmCoachVerifySplTransfer([
        'signature' => $signature,
        'payer' => (string) $dis['from_wallet'],
        'destinationOwner' => (string) $dis['to_wallet'],
        'mint' => (string) $dis['expected_mint'],
        'expectedRaw' => (string) $dis['amount_raw'],
        'decimals' => KRM_COACH_DECIMALS,
    ]);
    if (empty($verification['valid'])) {
        return ['ok' => false, 'error' => $verification['error'] ?? 'VERIFY_FAILED', 'verification' => $verification];
    }

    $orderId = (string) $dis['order_id'];
    $kind = (string) $dis['kind'];
    $pdo->beginTransaction();
    try {
        krmCoachMarkSignatureUsed($signature, $orderId, $kind);
        $pdo->prepare(
            'UPDATE pending_disbursements SET status = :s, signed_tx = :tx, updated_at = :u WHERE id = :id'
        )->execute([
            ':s' => 'SIGNED',
            ':tx' => $signature,
            ':u' => gmdate('c'),
            ':id' => $disbursementId,
        ]);
        $ledgerKind = $kind === 'REWARD' ? 'KRM_OUT_REWARD' : 'KRM_OUT_SALE';
        krmCoachLedgerAdd(
            $ledgerKind,
            (string) $dis['amount_raw'],
            $orderId,
            (string) $dis['expected_mint'],
            (string) $dis['from_wallet'],
            (string) $dis['to_wallet'],
            $signature
        );
        if ($kind === 'SALE_KRM') {
            krmCoachSetOrderStatus($orderId, 'KRM_CREDITED', ['krm_sale_tx' => $signature]);
        } elseif ($kind === 'REWARD') {
            $pdo->prepare(
                'UPDATE rewards SET status = :s, tx_sig = :tx WHERE order_id = :o'
            )->execute([':s' => 'SENT', ':tx' => $signature, ':o' => $orderId]);
            krmCoachSetOrderStatus($orderId, 'COMPLETED', ['reward_tx' => $signature]);
        }
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    $stmt->execute([':id' => $disbursementId]);
    return [
        'ok' => true,
        'disbursement' => $stmt->fetch(PDO::FETCH_ASSOC),
        'verification' => $verification,
        'order' => krmCoachGetOrder($orderId),
    ];
}

function krmCoachFulfillStripeCheckout(array $session): array
{
    krmCoachAssertStripeAllowed();

    $metadata = is_array($session['metadata'] ?? null) ? $session['metadata'] : [];
    $plan = strtolower(trim((string) ($metadata['torinvest_plan'] ?? '')));
    $orderId = trim((string) ($metadata['krm_order_id'] ?? $metadata['order_id'] ?? ''));
    if ($orderId === '') {
        $orderId = trim((string) ($session['client_reference_id'] ?? ''));
    }
    if ($plan !== 'coaching_1h' && $orderId === '' && !krmCoachSessionMatchesCoachingLink($session)) {
        throw new InvalidArgumentException('NOT_COACHING_CHECKOUT');
    }
    if (($session['payment_status'] ?? '') !== 'paid' && empty($session['subscription'])) {
        throw new InvalidArgumentException('paiement_non_confirme');
    }

    $currency = strtolower(trim((string) ($session['currency'] ?? '')));
    if ($currency !== '' && $currency !== 'eur') {
        throw new InvalidArgumentException('WRONG_CURRENCY');
    }
    $amountTotal = (int) ($session['amount_total'] ?? 0);
    if ($amountTotal > 0 && $amountTotal !== KRM_COACH_PRICE_EUR_CENTS) {
        throw new InvalidArgumentException('WRONG_AMOUNT');
    }

    if ($orderId === '') {
        // Payment Link direct sans ordre préalable : créer depuis l'email Stripe
        $email = strtolower(trim((string) (
            $session['customer_details']['email']
            ?? $session['customer_email']
            ?? ''
        )));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new InvalidArgumentException('ORDER_ID_MISSING');
        }
        $order = krmCoachCreateStripeOrder($email, KRM_COACH_SERVICE_ID);
        $orderId = (string) $order['id'];
    } else {
        $order = krmCoachGetOrder($orderId);
        if (!$order || $order['pay_method'] !== 'stripe') {
            throw new RuntimeException('ORDER_INVALID');
        }
    }

    $stripeRef = trim((string) ($session['payment_intent'] ?? ''));
    if ($stripeRef === '') {
        $stripeRef = trim((string) ($session['id'] ?? ''));
    }
    if ($stripeRef === '') {
        throw new InvalidArgumentException('STRIPE_REF_MISSING');
    }

    // Anti-doublon
    $pdo = krmCoachPdo();
    $dup = $pdo->prepare('SELECT id FROM orders WHERE stripe_ref = :r LIMIT 1');
    $dup->execute([':r' => $stripeRef]);
    $dupId = $dup->fetchColumn();
    if ($dupId && (string) $dupId !== $orderId) {
        throw new RuntimeException('STRIPE_REF_USED');
    }

    if ($order['status'] === 'PAID_STRIPE' || (int) $order['reservation_unlocked'] === 1) {
        return [
            'ok' => true,
            'idempotent' => true,
            'order' => $order,
            'reward' => null,
        ];
    }

    $pdo->beginTransaction();
    try {
        krmCoachSetOrderStatus($orderId, 'PAID_STRIPE', ['stripe_ref' => $stripeRef]);
        krmCoachLedgerAdd(
            'STRIPE_IN',
            (string) KRM_COACH_PRICE_EUR_CENTS,
            $orderId,
            'EUR',
            'stripe',
            'torinvest',
            $stripeRef,
            ['currency' => 'eur', 'no_krm_reward' => true]
        );
        krmCoachUnlockReservation($orderId);
        krmCoachSetOrderStatus($orderId, 'COMPLETED');
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    $orderFresh = krmCoachGetOrder($orderId);
    $notify = krmCoachNotifyAdminPayment('coaching_stripe_paid', $orderFresh, $stripeRef);

    return [
        'ok' => true,
        'order' => $orderFresh,
        'reward' => null,
        'note' => 'Aucun KRM reward pour paiement Stripe',
        'adminNotify' => $notify,
    ];
}

function krmCoachSessionMatchesCoachingLink(array $session): bool
{
    $slugs = krmCoachStripePaymentLinkSlugs();
    if (!$slugs) {
        return false;
    }
    $haystack = json_encode($session, JSON_UNESCAPED_UNICODE) ?: '';
    foreach ($slugs as $slug) {
        if ($slug !== '' && str_contains($haystack, $slug)) {
            // Garde-fou montant : 25 € uniquement
            $amount = (int) ($session['amount_total'] ?? 0);
            if ($amount === 0 || $amount === KRM_COACH_PRICE_EUR_CENTS) {
                return true;
            }
        }
    }
    return false;
}

function krmCoachIsCoachingStripeSession(array $session): bool
{
    $metadata = is_array($session['metadata'] ?? null) ? $session['metadata'] : [];
    $plan = strtolower(trim((string) ($metadata['torinvest_plan'] ?? '')));
    if ($plan === 'coaching_1h') {
        return true;
    }
    if (trim((string) ($metadata['krm_order_id'] ?? $metadata['order_id'] ?? '')) !== '') {
        return true;
    }
    $ref = trim((string) ($session['client_reference_id'] ?? ''));
    if ($ref !== '' && str_starts_with($ref, 'ord_')) {
        return true;
    }
    return krmCoachSessionMatchesCoachingLink($session);
}

function krmCoachAdminDashboard(): array
{
    $pdo = krmCoachPdo();
    $usdcIn = (string) ($pdo->query(
        "SELECT COALESCE(SUM(CAST(amount_raw AS INTEGER)), 0) FROM ledger WHERE kind = 'USDC_IN'"
    )->fetchColumn() ?: '0');
    $krmOutSale = (string) ($pdo->query(
        "SELECT COALESCE(SUM(CAST(amount_raw AS INTEGER)), 0) FROM ledger WHERE kind = 'KRM_OUT_SALE'"
    )->fetchColumn() ?: '0');
    $krmInCoaching = (string) ($pdo->query(
        "SELECT COALESCE(SUM(CAST(amount_raw AS INTEGER)), 0) FROM ledger WHERE kind = 'KRM_IN_COACHING'"
    )->fetchColumn() ?: '0');
    $krmOutReward = (string) ($pdo->query(
        "SELECT COALESCE(SUM(CAST(amount_raw AS INTEGER)), 0) FROM ledger WHERE kind = 'KRM_OUT_REWARD'"
    )->fetchColumn() ?: '0');
    $stripeIn = (string) ($pdo->query(
        "SELECT COALESCE(SUM(CAST(amount_raw AS INTEGER)), 0) FROM ledger WHERE kind = 'STRIPE_IN'"
    )->fetchColumn() ?: '0');

    $pending = krmCoachListPendingDisbursements('PENDING');
    $ordersPaid = $pdo->query(
        "SELECT COUNT(*) FROM orders WHERE status IN ('PAID_STRIPE','PAID_KRM','COMPLETED') AND reservation_unlocked = 1"
    )->fetchColumn();

    return [
        'salesEnabled' => krmCoachSalesEnabled(),
        'network' => krmCoachNetwork(),
        'wallets' => [
            'treasury' => krmCoachWalletTreasury(),
            'coaching' => krmCoachWalletCoaching(),
            'reserve' => krmCoachWalletReserve(),
        ],
        'totals' => [
            'usdcInRaw' => $usdcIn,
            'krmDistributedSaleRaw' => $krmOutSale,
            'krmReceivedCoachingRaw' => $krmInCoaching,
            'krmRewardedRaw' => $krmOutReward,
            'stripeEurCents' => $stripeIn,
        ],
        'pendingDisbursements' => $pending,
        'reservationsUnlocked' => (int) $ordersPaid,
        'promo' => krmCoachGetPromo(),
        'services' => krmCoachListServices(false),
        'recentLedger' => $pdo->query(
            'SELECT * FROM ledger ORDER BY created_at DESC LIMIT 50'
        )->fetchAll(PDO::FETCH_ASSOC) ?: [],
        'recentOrders' => $pdo->query(
            'SELECT * FROM orders ORDER BY created_at DESC LIMIT 50'
        )->fetchAll(PDO::FETCH_ASSOC) ?: [],
    ];
}

function krmCoachMemberHistory(string $email): array
{
    $email = strtolower(trim($email));
    $pdo = krmCoachPdo();
    $orders = $pdo->prepare('SELECT * FROM orders WHERE member_email = :e ORDER BY created_at DESC LIMIT 100');
    $orders->execute([':e' => $email]);
    $ents = $pdo->prepare('SELECT * FROM entitlements WHERE member_email = :e ORDER BY created_at DESC LIMIT 50');
    $ents->execute([':e' => $email]);
    $orderIds = array_column($orders->fetchAll(PDO::FETCH_ASSOC) ?: [], 'id');
    // re-fetch orders for return
    $orders->execute([':e' => $email]);
    $orderRows = $orders->fetchAll(PDO::FETCH_ASSOC) ?: [];
    $rewards = [];
    if ($orderRows) {
        $placeholders = implode(',', array_fill(0, count($orderRows), '?'));
        $ids = array_map(static fn ($o) => $o['id'], $orderRows);
        $stmt = $pdo->prepare("SELECT * FROM rewards WHERE order_id IN ($placeholders) ORDER BY created_at DESC");
        $stmt->execute($ids);
        $rewards = $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [];
    }
    return [
        'orders' => $orderRows,
        'entitlements' => $ents->fetchAll(PDO::FETCH_ASSOC) ?: [],
        'rewards' => $rewards,
        'balanceNote' => 'Consulter le solde KRM via RPC / Phantom — jamais via cette API comme vérité on-chain.',
    ];
}

function krmCoachManualRecycle(string $adminNote = ''): array
{
    // Comptabilise un recyclage manuel Coaching → Treasury (Karim signe hors plateforme).
    $now = gmdate('c');
    $id = krmCoachNewId('led_');
    krmCoachPdo()->prepare(
        'INSERT INTO ledger (id, order_id, kind, amount_raw, mint, from_wallet, to_wallet, tx_sig, created_at, meta_json)
         VALUES (:id, NULL, :kind, :amount_raw, :mint, :from_wallet, :to_wallet, NULL, :c, :meta)'
    )->execute([
        ':id' => $id,
        ':kind' => 'RECYCLE_MANUAL',
        ':amount_raw' => '0',
        ':mint' => krmCoachMint(),
        ':from_wallet' => krmCoachWalletCoaching(),
        ':to_wallet' => krmCoachWalletTreasury(),
        ':c' => $now,
        ':meta' => json_encode([
            'note' => $adminNote,
            'instruction' => 'Transfert manuel Phantom Coaching → Treasury ; enregistrer ensuite la signature via confirm si besoin.',
        ], JSON_UNESCAPED_UNICODE),
    ]);
    return ['ok' => true, 'ledgerId' => $id];
}

function krmCoachAdminPinOk(string $pin): bool
{
    require_once __DIR__ . '/admin-licence-lib.php';
    $expected = licenceCrmPin();
    return $expected !== '' && $expected !== 'CHANGEZ_MOI_CRM' && hash_equals($expected, trim($pin));
}
