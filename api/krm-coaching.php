<?php
/**
 * API Module KRM / Coaching / Fidélisation.
 * Actions JSON POST. Aucune private key. Kill-switch ventes OFF par défaut.
 */
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$allowedOrigins = [
    'https://www.torinvest-trading.com',
    'https://torinvest-trading.com',
    'https://torinvest-trading.netlify.app',
    'https://radar.torinvest-trading.com',
];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$originAllowed = ($origin === '') || in_array($origin, $allowedOrigins, true);

if (!$originAllowed) {
    http_response_code(403);
    echo json_encode(['ok' => false, 'error' => 'Origin non autorisée']);
    exit;
}

if ($origin !== '') {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Origin');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Méthode non autorisée']);
    exit;
}

require_once __DIR__ . '/rate-limit.php';
require_once __DIR__ . '/krm-coaching-lib.php';
require_once __DIR__ . '/member-auth-lib.php';

try {
    torinvestRateLimitGuard('krm_coaching', 80, 60);
} catch (RuntimeException $e) {
    http_response_code(429);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
    exit;
}
torinvestRateLimitHit('krm_coaching');

$body = file_get_contents('php://input');
$payload = json_decode($body ?: '', true);
if (!is_array($payload)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'JSON invalide']);
    exit;
}

$action = (string) ($payload['action'] ?? 'config');

function krmCoachJson(array $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function krmCoachRequireMember(): array
{
    $session = memberAuthCurrentSession();
    if (!$session || empty($session['member']['email'])) {
        krmCoachJson(['ok' => false, 'error' => 'AUTH_REQUIRED'], 401);
    }
    return $session['member'];
}

function krmCoachRequireAdmin(array $payload): void
{
    $pin = trim((string) ($payload['pin'] ?? $payload['adminPin'] ?? ''));
    // Rate-limit les mauvais PIN (pas les succès) — 5 / 15 min / IP
    try {
        torinvestRateLimitGuard('krm_admin_pin', 5, 900);
    } catch (RuntimeException $e) {
        krmCoachJson(['ok' => false, 'error' => 'RATE_LIMIT', 'message' => $e->getMessage()], 429);
    }
    if (!krmCoachAdminPinOk($pin)) {
        torinvestRateLimitHit('krm_admin_pin');
        krmCoachJson(['ok' => false, 'error' => 'ADMIN_FORBIDDEN'], 403);
    }
}

try {
    if ($action === 'config') {
        krmCoachJson(['ok' => true, 'config' => krmCoachPublicConfig()]);
    }

    if ($action === 'catalog') {
        krmCoachJson([
            'ok' => true,
            'services' => krmCoachListServices(true),
            'packs' => krmCoachPublicConfig()['packs'],
            'promoActive' => krmCoachPromoIsActive(),
            'promo' => (static function () {
                $p = krmCoachGetPromo();
                if (!$p) {
                    return null;
                }
                return [
                    'active' => krmCoachPromoIsActive($p),
                    'rewardKrm' => (int) ($p['reward_krm'] ?? 0),
                    'startsAt' => $p['starts_at'] ?? null,
                    'endsAt' => $p['ends_at'] ?? null,
                ];
            })(),
        ]);
    }

    if ($action === 'create_stripe_order') {
        $member = krmCoachRequireMember();
        $order = krmCoachCreateStripeOrder(
            (string) $member['email'],
            trim((string) ($payload['serviceId'] ?? KRM_COACH_SERVICE_ID))
        );
        $checkoutUrl = krmCoachStripeCheckoutUrl((string) $order['id'], (string) $member['email']);
        krmCoachJson([
            'ok' => true,
            'order' => $order,
            'checkoutUrl' => $checkoutUrl,
            'stripePaymentLinkUrl' => krmCoachStripePaymentLinkUrl(),
            'stripeMetadata' => [
                'torinvest_plan' => 'coaching_1h',
                'krm_order_id' => $order['id'],
            ],
            'amountEurCents' => (int) $order['amount_eur_cents'],
            'note' => 'Stripe Test OK même si kill-switch on-chain OFF. Aucun reward KRM.',
        ]);
    }

    if ($action === 'create_pack_order') {
        $member = krmCoachRequireMember();
        $order = krmCoachCreatePackOrder(
            (string) $member['email'],
            (int) ($payload['packKrm'] ?? 0),
            trim((string) ($payload['clientWallet'] ?? ''))
        );
        krmCoachJson([
            'ok' => true,
            'order' => $order,
            'payTo' => krmCoachWalletTreasury(),
            'mint' => krmCoachUsdcMint(),
            'amountRaw' => $order['amount_usdc_raw'],
        ]);
    }

    if ($action === 'create_coaching_krm_order') {
        $member = krmCoachRequireMember();
        $order = krmCoachCreateKrmCoachingOrder(
            (string) $member['email'],
            trim((string) ($payload['clientWallet'] ?? '')),
            trim((string) ($payload['serviceId'] ?? KRM_COACH_SERVICE_ID))
        );
        krmCoachJson([
            'ok' => true,
            'order' => $order,
            'payTo' => krmCoachWalletCoaching(),
            'mint' => krmCoachMint(),
            'amountRaw' => krmCoachAmountToRaw((int) $order['amount_krm']),
        ]);
    }

    if ($action === 'confirm_usdc') {
        $member = krmCoachRequireMember();
        $orderId = trim((string) ($payload['orderId'] ?? ''));
        $order = krmCoachGetOrder($orderId);
        if (!$order || strtolower((string) $order['member_email']) !== strtolower((string) $member['email'])) {
            krmCoachJson(['ok' => false, 'error' => 'ORDER_FORBIDDEN'], 403);
        }
        $result = krmCoachConfirmUsdcPayment($orderId, trim((string) ($payload['signature'] ?? '')));
        krmCoachJson($result, !empty($result['ok']) ? 200 : 400);
    }

    if ($action === 'confirm_coaching_pay') {
        $member = krmCoachRequireMember();
        $orderId = trim((string) ($payload['orderId'] ?? ''));
        $order = krmCoachGetOrder($orderId);
        if (!$order || strtolower((string) $order['member_email']) !== strtolower((string) $member['email'])) {
            krmCoachJson(['ok' => false, 'error' => 'ORDER_FORBIDDEN'], 403);
        }
        $result = krmCoachConfirmCoachingKrmPay($orderId, trim((string) ($payload['signature'] ?? '')));
        krmCoachJson($result, !empty($result['ok']) ? 200 : 400);
    }

    if ($action === 'my_history') {
        $member = krmCoachRequireMember();
        krmCoachJson(['ok' => true] + krmCoachMemberHistory((string) $member['email']));
    }

    if ($action === 'get_order') {
        $member = krmCoachRequireMember();
        $order = krmCoachGetOrder(trim((string) ($payload['orderId'] ?? '')));
        if (!$order || strtolower((string) $order['member_email']) !== strtolower((string) $member['email'])) {
            krmCoachJson(['ok' => false, 'error' => 'ORDER_FORBIDDEN'], 403);
        }
        krmCoachJson(['ok' => true, 'order' => $order]);
    }

    // --- Admin ---
    if ($action === 'admin_dashboard') {
        krmCoachRequireAdmin($payload);
        krmCoachJson(['ok' => true, 'dashboard' => krmCoachAdminDashboard()]);
    }

    if ($action === 'admin_upsert_service') {
        krmCoachRequireAdmin($payload);
        $service = krmCoachUpsertService($payload['service'] ?? $payload);
        krmCoachJson(['ok' => true, 'service' => $service]);
    }

    if ($action === 'admin_update_promo') {
        krmCoachRequireAdmin($payload);
        $promo = krmCoachUpdatePromo($payload['promo'] ?? $payload);
        krmCoachJson(['ok' => true, 'promo' => $promo]);
    }

    if ($action === 'admin_list_disbursements') {
        krmCoachRequireAdmin($payload);
        krmCoachJson([
            'ok' => true,
            'pending' => krmCoachListPendingDisbursements('PENDING'),
            'signed' => krmCoachListPendingDisbursements('SIGNED'),
        ]);
    }

    if ($action === 'admin_confirm_disbursement') {
        krmCoachRequireAdmin($payload);
        $result = krmCoachConfirmDisbursement(
            trim((string) ($payload['disbursementId'] ?? '')),
            trim((string) ($payload['signature'] ?? ''))
        );
        krmCoachJson($result, !empty($result['ok']) ? 200 : 400);
    }

    if ($action === 'admin_recycle_note') {
        krmCoachRequireAdmin($payload);
        krmCoachJson(krmCoachManualRecycle(trim((string) ($payload['note'] ?? ''))));
    }

    if ($action === 'admin_list_services') {
        krmCoachRequireAdmin($payload);
        krmCoachJson(['ok' => true, 'services' => krmCoachListServices(false)]);
    }

    krmCoachJson(['ok' => false, 'error' => 'UNKNOWN_ACTION'], 400);
} catch (InvalidArgumentException $e) {
    krmCoachJson(['ok' => false, 'error' => $e->getMessage()], 400);
} catch (RuntimeException $e) {
    $code = $e->getMessage() === 'SALES_DISABLED' ? 403 : 400;
    krmCoachJson(['ok' => false, 'error' => $e->getMessage()], $code);
} catch (Throwable $e) {
    krmCoachJson(['ok' => false, 'error' => 'SERVER_ERROR'], 500);
}
