<?php
/**
 * Webhook Stripe → provision licence + Brevo.
 *
 * URL : https://radar.torinvest-trading.com/api/stripe-webhook.php
 * Événements : checkout.session.completed, invoice.paid, invoice.payment_failed
 */
declare(strict_types=1);

require_once __DIR__ . '/admin-licence-lib.php';
require_once __DIR__ . '/stripe-lib.php';
require_once __DIR__ . '/krm-coaching-lib.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'method_not_allowed']);
    exit;
}

function stripeWebhookRespond(array $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    licenceCrmConfig();
} catch (Throwable $e) {
    stripeWebhookRespond(['ok' => false, 'error' => 'service_unavailable'], 503);
}

$payload = file_get_contents('php://input') ?: '';
$sigHeader = trim((string) ($_SERVER['HTTP_STRIPE_SIGNATURE'] ?? ''));

try {
    if (stripeWebhookSecrets() === []) {
        throw new RuntimeException('stripe_webhook_secret manquant');
    }

    // Live + Test (whsec différents) — signature_stripe_incorrecte si seul le secret Live est en config
    $event = stripeVerifyWebhookPayloadAny($payload, $sigHeader);
    $eventType = (string) ($event['type'] ?? '');
    $result = null;

    // Coaching 25 € : brancher avant le CRM licences VIP / accompagnement.
    if ($eventType === 'checkout.session.completed') {
        $session = is_array($event['data']['object'] ?? null) ? $event['data']['object'] : [];
        if (krmCoachIsCoachingStripeSession($session)) {
            $existing = licenceStripeEventFind((string) ($event['id'] ?? ''));
            if ($existing && (int) ($existing['provision_ok'] ?? 0) === 1) {
                $result = [
                    'ok' => true,
                    'reused' => true,
                    'deduped' => true,
                    'module' => 'krm_coaching',
                ];
            } else {
                $result = krmCoachFulfillStripeCheckout($session);
                $result['module'] = 'krm_coaching';
                licenceStripeEventLog([
                    'event_id' => (string) ($event['id'] ?? ''),
                    'event_type' => $eventType,
                    'stripe_ref' => (string) ($result['order']['stripe_ref'] ?? ''),
                    'email' => (string) ($result['order']['member_email'] ?? ''),
                    'plan_type' => 'coaching_1h',
                    'created_at' => gmdate('c'),
                    'provision_ok' => !empty($result['ok']) ? 1 : 0,
                    'license_code' => (string) ($result['order']['id'] ?? ''),
                    'error' => empty($result['ok']) ? 'coaching_fulfill_failed' : null,
                    'payload_json' => null,
                ]);
            }
        }
    }

    if ($result === null) {
        $result = licenceCrmHandleStripeEvent($event);
    }

    stripeWebhookRespond([
        'ok' => true,
        'received' => true,
        'event_id' => $event['id'] ?? null,
        'event_type' => $event['type'] ?? null,
        'result' => $result,
    ]);
} catch (InvalidArgumentException $e) {
    stripeWebhookRespond(['ok' => false, 'error' => $e->getMessage()], 400);
} catch (RuntimeException $e) {
    stripeWebhookRespond(['ok' => false, 'error' => $e->getMessage()], 500);
} catch (Throwable $e) {
    stripeWebhookRespond(['ok' => false, 'error' => 'webhook_failed'], 500);
}
