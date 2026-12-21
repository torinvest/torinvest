<?php
/**
 * TORINVEST — Client API Brevo (contacts + emails transactionnels).
 */
declare(strict_types=1);

require_once __DIR__ . '/admin-licence-lib.php';

function brevoConfigValue(string $key, mixed $default = null): mixed
{
    $cfg = licenceCrmConfig();
    return $cfg[$key] ?? $default;
}

function brevoApiKey(): string
{
    return trim((string) brevoConfigValue('brevo_api_key', ''));
}

function brevoIsConfigured(): bool
{
    return brevoApiKey() !== '';
}

function brevoListId(string $planKey): int
{
    $map = [
        'accompagnement' => (int) brevoConfigValue('brevo_list_accompagnement', 0),
        'vip' => (int) brevoConfigValue('brevo_list_vip', 0),
        'waitlist' => (int) brevoConfigValue('brevo_list_waitlist', 0),
    ];
    return (int) ($map[$planKey] ?? 0);
}

function brevoApiRequest(string $method, string $path, ?array $body = null): array
{
    $apiKey = brevoApiKey();
    if ($apiKey === '') {
        throw new RuntimeException('brevo_api_key manquant');
    }

    $url = 'https://api.brevo.com/v3' . $path;
    $headers = "Accept: application/json\r\napi-key: {$apiKey}\r\n";
    if ($body !== null) {
        $headers .= "Content-Type: application/json\r\n";
        $content = json_encode($body, JSON_UNESCAPED_UNICODE);
    } else {
        $content = '';
    }

    $ctx = stream_context_create([
        'http' => [
            'method' => strtoupper($method),
            'header' => $headers,
            'content' => $content,
            'timeout' => 20,
            'ignore_errors' => true,
        ],
    ]);

    $raw = @file_get_contents($url, false, $ctx);
    if ($raw === false) {
        throw new RuntimeException('Impossible de joindre Brevo');
    }

    $status = 0;
    if (isset($http_response_header[0]) && preg_match('/\s(\d{3})\s/', $http_response_header[0], $m)) {
        $status = (int) $m[1];
    }

    $data = $raw !== '' ? json_decode($raw, true) : [];
    if (!is_array($data)) {
        $data = ['raw' => $raw];
    }
    $data['_httpStatus'] = $status;

    if ($status >= 400) {
        $msg = (string) ($data['message'] ?? $data['code'] ?? ('HTTP ' . $status));
        throw new RuntimeException('Brevo: ' . $msg);
    }

    return $data;
}

function brevoAddContactToList(
    string $email,
    int $listId,
    string $firstName = '',
    string $lastName = '',
    array $extraAttributes = []
): array {
    if ($listId < 1) {
        return ['skipped' => true, 'reason' => 'list_id_missing'];
    }

    $attributes = $extraAttributes;
    if ($firstName !== '') {
        $attributes['PRENOM'] = $firstName;
        $attributes['FIRSTNAME'] = $firstName;
    }
    if ($lastName !== '') {
        $attributes['NOM'] = $lastName;
        $attributes['LASTNAME'] = $lastName;
    }

    $payload = [
        'email' => strtolower(trim($email)),
        'updateEnabled' => true,
        'listIds' => [$listId],
    ];
    if ($attributes !== []) {
        $payload['attributes'] = $attributes;
    }

    return brevoApiRequest('POST', '/contacts', $payload);
}

/**
 * Email dédié : nouveau / reset mot de passe formation La Forge.
 */
function brevoSendFormationPasswordEmail(array $context): array
{
    $email = strtolower(trim((string) ($context['email'] ?? '')));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new InvalidArgumentException('Email Brevo invalide');
    }
    $password = trim((string) ($context['formation_password'] ?? $context['password'] ?? ''));
    if ($password === '') {
        throw new InvalidArgumentException('Mot de passe formation manquant pour Brevo');
    }

    $firstName = trim((string) ($context['first_name'] ?? ''));
    $license = trim((string) ($context['license'] ?? ''));
    $links = is_array($context['access_links'] ?? null) ? $context['access_links'] : licenceCrmAccessLinks();
    $loginUrl = (string) ($links['appLoginUrl'] ?? 'https://app.torinvest-trading.com/login.html');
    $forgotUrl = 'https://app.torinvest-trading.com/forgot-password.html';

    $senderEmail = trim((string) brevoConfigValue('brevo_sender_email', 'contact@torinvest-trading.com'));
    $senderName = trim((string) brevoConfigValue('brevo_sender_name', 'TORINVEST'));

    $html = '<div style="font-family:system-ui,sans-serif;color:#1a1a1a;max-width:560px;margin:0 auto;">';
    $html .= '<div style="background:linear-gradient(135deg,#ffb400,#ff4b5c);padding:18px 22px;border-radius:12px 12px 0 0;">';
    $html .= '<strong style="color:#1a1200;font-size:18px;">TORINVEST — La Forge</strong></div>';
    $html .= '<div style="border:1px solid #eee;border-top:none;padding:22px;border-radius:0 0 12px 12px;">';
    $html .= '<p>Bonjour' . ($firstName !== '' ? ' <strong>' . htmlspecialchars($firstName, ENT_QUOTES, 'UTF-8') . '</strong>' : '') . ',</p>';
    $html .= '<p>Voici ton <strong>mot de passe</strong> pour te connecter à la formation La Forge.</p>';
    $html .= '<p style="background:#f0f7ff;border:1px solid #b6d4fe;border-radius:10px;padding:14px;">';
    $html .= 'Email : <code>' . htmlspecialchars($email, ENT_QUOTES, 'UTF-8') . '</code><br>';
    $html .= 'Mot de passe : <code style="font-size:16px;letter-spacing:.03em;">' . htmlspecialchars($password, ENT_QUOTES, 'UTF-8') . '</code></p>';
    $html .= '<p><a href="' . htmlspecialchars($loginUrl, ENT_QUOTES, 'UTF-8') . '" style="display:inline-block;background:#ffb400;color:#1a1200;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:999px;">Se connecter à La Forge</a></p>';
    if ($license !== '') {
        $html .= '<p style="font-size:13px;color:#555;">Tu peux aussi te connecter avec ta clé licence <code>' . htmlspecialchars($license, ENT_QUOTES, 'UTF-8') . '</code> dans le champ mot de passe (même email Stripe).</p>';
    }
    $html .= '<p style="font-size:12px;color:#888;">Tu pourras changer ce mot de passe après connexion, ou via <a href="' . htmlspecialchars($forgotUrl, ENT_QUOTES, 'UTF-8') . '">mot de passe oublié</a>.</p>';
    $html .= '</div></div>';

    return brevoApiRequest('POST', '/smtp/email', [
        'sender' => ['name' => $senderName, 'email' => $senderEmail],
        'to' => [['email' => $email, 'name' => $firstName !== '' ? $firstName : $email]],
        'subject' => 'TORINVEST — Ton mot de passe La Forge',
        'htmlContent' => $html,
    ]);
}

function brevoSendLicenseEmail(string $planType, array $context): array
{
    $email = strtolower(trim((string) ($context['email'] ?? '')));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new InvalidArgumentException('Email Brevo invalide');
    }

    $firstName = trim((string) ($context['first_name'] ?? ''));
    $license = trim((string) ($context['license'] ?? ''));
    $activationCode = trim((string) ($context['activation_code'] ?? ''));
    $links = is_array($context['access_links'] ?? null) ? $context['access_links'] : licenceCrmAccessLinks();

    $templateKey = $planType === 'ACCOMPAGNEMENT'
        ? 'brevo_template_accompagnement'
        : 'brevo_template_vip';
    $templateId = (int) brevoConfigValue($templateKey, 0);

    $senderEmail = trim((string) brevoConfigValue('brevo_sender_email', 'contact@torinvest-trading.com'));
    $senderName = trim((string) brevoConfigValue('brevo_sender_name', 'TORINVEST'));

    if ($templateId > 0) {
        return brevoApiRequest('POST', '/smtp/email', [
            'templateId' => $templateId,
            'to' => [['email' => $email, 'name' => trim($firstName . ' ' . ($context['last_name'] ?? '')) ?: $email]],
            'params' => [
                'PRENOM' => $firstName,
                'FIRSTNAME' => $firstName,
                'LICENCE' => $license,
                'LICENSE' => $license,
                'ACTIVATION_CODE' => $activationCode,
                'DISCORD_URL' => (string) ($links['discordPublic'] ?? $links['discordAccompagnement'] ?? ''),
                'TELEGRAM_URL' => (string) ($links['telegramPublic'] ?? $links['telegramVip'] ?? ''),
                'FORMATION_URL' => (string) ($links['appLoginUrl'] ?? ''),
                'ACTIVATION_URL' => $planType === 'ACCOMPAGNEMENT'
                    ? 'https://www.torinvest-trading.com/activation-accompagnement.html'
                    : 'https://www.torinvest-trading.com/activation.html',
                'FORMATION_PASSWORD' => trim((string) ($context['formation_password'] ?? '')),
                'MOT_DE_PASSE' => trim((string) ($context['formation_password'] ?? '')),
                'PASSWORD' => trim((string) ($context['formation_password'] ?? '')),
            ],
        ]);
    }

    $productLabel = $planType === 'ACCOMPAGNEMENT' ? 'Accompagnement TORINVEST' : 'Robot Access VIP';
    $activationUrl = $planType === 'ACCOMPAGNEMENT'
        ? 'https://www.torinvest-trading.com/activation-accompagnement.html'
        : 'https://www.torinvest-trading.com/activation.html';
    $successUrl = $planType === 'ACCOMPAGNEMENT'
        ? 'https://www.torinvest-trading.com/payment-success.html?plan=accompagnement'
        : 'https://www.torinvest-trading.com/payment-success.html?plan=vip';

    $html = '<div style="font-family:system-ui,sans-serif;color:#1a1a1a;max-width:560px;margin:0 auto;">';
    $html .= '<div style="background:linear-gradient(135deg,#ffb400,#ff4b5c);padding:18px 22px;border-radius:12px 12px 0 0;">';
    $html .= '<strong style="color:#1a1200;font-size:18px;">TORINVEST</strong></div>';
    $html .= '<div style="border:1px solid #eee;border-top:none;padding:22px;border-radius:0 0 12px 12px;">';
    $html .= '<p>Bonjour' . ($firstName !== '' ? ' <strong>' . htmlspecialchars($firstName, ENT_QUOTES, 'UTF-8') . '</strong>' : '') . ',</p>';
    $html .= '<p>Merci pour votre achat <strong>' . htmlspecialchars($productLabel, ENT_QUOTES, 'UTF-8') . '</strong>.</p>';
    $html .= '<p style="background:#fff8e6;border:1px solid #ffd36a;border-radius:10px;padding:14px;"><strong>Votre clé de licence</strong><br>';
    $html .= '<code style="font-size:17px;letter-spacing:.04em;">' . htmlspecialchars($license, ENT_QUOTES, 'UTF-8') . '</code></p>';
    if ($activationCode !== '') {
        $html .= '<p><strong>Code d’activation MT5 :</strong><br><code style="font-size:15px;">' . htmlspecialchars($activationCode, ENT_QUOTES, 'UTF-8') . '</code></p>';
    }
    $formationPassword = trim((string) ($context['formation_password'] ?? ''));
    if ($formationPassword !== '') {
        $loginUrl = (string) ($links['appLoginUrl'] ?? 'https://app.torinvest-trading.com/login.html');
        $html .= '<p style="background:#f0f7ff;border:1px solid #b6d4fe;border-radius:10px;padding:14px;">';
        $html .= '<strong>Accès formation La Forge</strong><br>';
        $html .= 'Email : <code>' . htmlspecialchars($email, ENT_QUOTES, 'UTF-8') . '</code><br>';
        $html .= 'Mot de passe : <code style="font-size:15px;">' . htmlspecialchars($formationPassword, ENT_QUOTES, 'UTF-8') . '</code><br>';
        $html .= '<a href="' . htmlspecialchars($loginUrl, ENT_QUOTES, 'UTF-8') . '">Se connecter</a></p>';
    }
    $html .= '<p><a href="' . htmlspecialchars($successUrl, ENT_QUOTES, 'UTF-8') . '" style="display:inline-block;background:#ffb400;color:#1a1200;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:999px;">Voir les prochaines étapes</a></p>';
    $html .= '<p style="font-size:13px;color:#666;">Complète ensuite ton profil : <a href="' . htmlspecialchars($activationUrl, ENT_QUOTES, 'UTF-8') . '">' . htmlspecialchars($activationUrl, ENT_QUOTES, 'UTF-8') . '</a></p>';
    $html .= '<p style="font-size:12px;color:#888;">Utilise le même email que celui utilisé pour le paiement Stripe. Pense à vérifier les spams.</p>';
    $html .= '</div></div>';

    return brevoApiRequest('POST', '/smtp/email', [
        'sender' => ['name' => $senderName, 'email' => $senderEmail],
        'to' => [['email' => $email, 'name' => $firstName !== '' ? $firstName : $email]],
        'subject' => 'TORINVEST — Votre clé de licence',
        'htmlContent' => $html,
    ]);
}

function brevoSyncAfterProvision(string $planType, array $provisionResult): array
{
    if (!brevoIsConfigured()) {
        return ['brevo' => 'skipped', 'reason' => 'not_configured'];
    }

    $email = strtolower(trim((string) ($provisionResult['email'] ?? '')));
    if ($email === '') {
        return ['brevo' => 'skipped', 'reason' => 'email_missing'];
    }

    $planKey = $planType === 'ACCOMPAGNEMENT' ? 'accompagnement' : 'vip';
    $listId = brevoListId($planKey);
    $firstName = trim((string) ($provisionResult['first_name'] ?? ''));
    $lastName = trim((string) ($provisionResult['last_name'] ?? ''));

    $out = ['brevo' => []];
    try {
        $out['brevo']['contact'] = brevoAddContactToList($email, $listId, $firstName, $lastName, [
            'LICENCE' => (string) ($provisionResult['license'] ?? $provisionResult['code'] ?? ''),
            'PLAN' => $planType,
        ]);
    } catch (Throwable $e) {
        $out['brevo']['contact_error'] = $e->getMessage();
    }

    if (!empty($provisionResult['reused'])) {
        $out['brevo']['email'] = 'skipped_reused_license';
        return $out;
    }

    try {
        $out['brevo']['email'] = brevoSendLicenseEmail($planType, [
            'email' => $email,
            'first_name' => $firstName,
            'last_name' => $lastName,
            'license' => (string) ($provisionResult['license'] ?? $provisionResult['code'] ?? ''),
            'activation_code' => (string) ($provisionResult['activationCode'] ?? ''),
            'access_links' => $provisionResult['accessLinks'] ?? licenceCrmAccessLinks(),
            'formation_password' => (string) ($provisionResult['formation_password'] ?? ''),
        ]);
    } catch (Throwable $e) {
        $out['brevo']['email_error'] = $e->getMessage();
    }

    return $out;
}

function brevoSyncWaitlistContact(string $email, string $firstName = '', string $lastName = '', array $fields = []): array
{
    if (!brevoIsConfigured()) {
        return ['skipped' => true, 'reason' => 'not_configured'];
    }

    $listId = brevoListId('waitlist');
    $out = [];
    try {
        $out['contact'] = brevoAddContactToList($email, $listId, $firstName, $lastName, [
            'SOURCE' => 'torinvest-trading.com',
            'INTERET' => trim((string) ($fields['interet'] ?? $fields['message'] ?? '')),
        ]);
    } catch (Throwable $e) {
        $out['contact_error'] = $e->getMessage();
    }

    try {
        $out['email'] = brevoSendWaitlistWelcomeEmail($email, $firstName);
    } catch (Throwable $e) {
        $out['email_error'] = $e->getMessage();
    }

    return $out;
}

function brevoSendWaitlistWelcomeEmail(string $email, string $firstName = ''): array
{
    $senderEmail = trim((string) brevoConfigValue('brevo_sender_email', 'contact@torinvest-trading.com'));
    $senderName = trim((string) brevoConfigValue('brevo_sender_name', 'TORINVEST'));
    $html = '<p>Bonjour' . ($firstName !== '' ? ' ' . htmlspecialchars($firstName, ENT_QUOTES, 'UTF-8') : '') . ',</p>';
    $html .= '<p>Merci pour ton inscription à la liste d’attente TORINVEST.</p>';
    $html .= '<p>Tu seras informé des ouvertures, offres et actualités trading IA / Smart Money.</p>';
    $html .= '<p><a href="https://www.torinvest-trading.com/#pricing">Découvrir les offres TORINVEST</a></p>';

    return brevoApiRequest('POST', '/smtp/email', [
        'sender' => ['name' => $senderName, 'email' => $senderEmail],
        'to' => [['email' => strtolower(trim($email)), 'name' => $firstName !== '' ? $firstName : $email]],
        'subject' => 'TORINVEST — Bienvenue sur la liste d’attente',
        'htmlContent' => $html,
    ]);
}

function brevoSendRenewalEmail(string $planType, array $context): array
{
    $email = strtolower(trim((string) ($context['email'] ?? '')));
    $license = trim((string) ($context['license'] ?? ''));
    $expires = trim((string) ($context['expires'] ?? ''));
    $firstName = trim((string) ($context['first_name'] ?? ''));
    $label = $planType === 'ACCOMPAGNEMENT' ? 'Accompagnement' : 'Robot Access VIP';

    $senderEmail = trim((string) brevoConfigValue('brevo_sender_email', 'contact@torinvest-trading.com'));
    $senderName = trim((string) brevoConfigValue('brevo_sender_name', 'TORINVEST'));
    $html = '<p>Bonjour' . ($firstName !== '' ? ' ' . htmlspecialchars($firstName, ENT_QUOTES, 'UTF-8') : '') . ',</p>';
    $html .= '<p>Ton renouvellement <strong>' . htmlspecialchars($label, ENT_QUOTES, 'UTF-8') . '</strong> est confirmé.</p>';
    $html .= '<p>Licence : <code>' . htmlspecialchars($license, ENT_QUOTES, 'UTF-8') . '</code></p>';
    if ($expires !== '') {
        $html .= '<p>Nouvelle expiration : <strong>' . htmlspecialchars(substr($expires, 0, 10), ENT_QUOTES, 'UTF-8') . '</strong></p>';
    }

    return brevoApiRequest('POST', '/smtp/email', [
        'sender' => ['name' => $senderName, 'email' => $senderEmail],
        'to' => [['email' => $email, 'name' => $firstName !== '' ? $firstName : $email]],
        'subject' => 'TORINVEST — Renouvellement confirmé',
        'htmlContent' => $html,
    ]);
}

/**
 * Campagne Brevo : nouvelle analyse swing disponible sur La Forge.
 * Listes : accompagnement (+ VIP si configurée).
 *
 * @param array{title?:string,pair?:string,timeframe?:string,bias?:string,url?:string,thesis?:string} $context
 * @return array{ok:bool,skipped?:bool,reason?:string,campaignId?:int|null,create?:array,send?:array,error?:string,listIds?:int[]}
 */
function brevoSendSwingAnalysisNotify(array $context): array
{
    if (!brevoIsConfigured()) {
        return ['ok' => false, 'skipped' => true, 'reason' => 'brevo_not_configured'];
    }

    $listIds = [];
    $acc = brevoListId('accompagnement');
    $vip = brevoListId('vip');
    if ($acc > 0) {
        $listIds[] = $acc;
    }
    // Swing = contenu formation : inclure VIP seulement si flag explicite
    $includeVip = filter_var(brevoConfigValue('brevo_swing_notify_include_vip', false), FILTER_VALIDATE_BOOLEAN);
    if ($includeVip && $vip > 0) {
        $listIds[] = $vip;
    }
    $listIds = array_values(array_unique(array_filter($listIds)));
    if ($listIds === []) {
        return ['ok' => false, 'skipped' => true, 'reason' => 'no_list_ids', 'listIds' => []];
    }

    $title = trim((string) ($context['title'] ?? 'Nouvelle analyse swing'));
    $pair = trim((string) ($context['pair'] ?? 'XAUUSD'));
    $timeframe = trim((string) ($context['timeframe'] ?? ''));
    $bias = trim((string) ($context['bias'] ?? ''));
    $url = trim((string) ($context['url'] ?? 'https://app.torinvest-trading.com/swing-analyses.html'));
    $thesis = trim((string) ($context['thesis'] ?? ''));
    if (function_exists('mb_strlen') ? mb_strlen($thesis) > 280 : strlen($thesis) > 280) {
        $thesis = (function_exists('mb_substr') ? mb_substr($thesis, 0, 277) : substr($thesis, 0, 277)) . '…';
    }

    $senderEmail = trim((string) brevoConfigValue('brevo_sender_email', 'contact@torinvest-trading.com'));
    $senderName = trim((string) brevoConfigValue('brevo_sender_name', 'TORINVEST'));

    $meta = htmlspecialchars($pair, ENT_QUOTES, 'UTF-8');
    if ($timeframe !== '') {
        $meta .= ' · ' . htmlspecialchars($timeframe, ENT_QUOTES, 'UTF-8');
    }
    if ($bias !== '') {
        $meta .= ' · ' . htmlspecialchars($bias, ENT_QUOTES, 'UTF-8');
    }

    $html = '<div style="font-family:system-ui,sans-serif;color:#1a1a1a;max-width:560px;margin:0 auto;">';
    $html .= '<div style="background:linear-gradient(135deg,#ffb400,#ff4b5c);padding:18px 22px;border-radius:12px 12px 0 0;">';
    $html .= '<strong style="color:#1a1200;font-size:18px;">TORINVEST — La Forge</strong></div>';
    $html .= '<div style="border:1px solid #eee;border-top:none;padding:22px;border-radius:0 0 12px 12px;">';
    $html .= '<p>Une nouvelle <strong>analyse &amp; scénario swing</strong> est disponible.</p>';
    $html .= '<p style="font-size:18px;font-weight:700;margin:12px 0;">' . htmlspecialchars($title, ENT_QUOTES, 'UTF-8') . '</p>';
    $html .= '<p style="color:#555;font-size:14px;">' . $meta . '</p>';
    if ($thesis !== '') {
        $html .= '<p style="background:#f7f7f7;border-radius:10px;padding:12px;font-size:14px;line-height:1.5;">'
            . nl2br(htmlspecialchars($thesis, ENT_QUOTES, 'UTF-8')) . '</p>';
    }
    $html .= '<p><a href="' . htmlspecialchars($url, ENT_QUOTES, 'UTF-8') . '" style="display:inline-block;background:#ffb400;color:#1a1200;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:999px;">Ouvrir l’analyse</a></p>';
    $html .= '<p style="font-size:12px;color:#888;">Contenu pédagogique — scénario conditionnel, pas un signal automatique.</p>';
    $html .= '</div></div>';

    $clip = static function (string $s, int $max): string {
        if (function_exists('mb_strlen') ? mb_strlen($s) <= $max : strlen($s) <= $max) {
            return $s;
        }
        return (function_exists('mb_substr') ? mb_substr($s, 0, $max) : substr($s, 0, $max));
    };
    $campaignName = 'Swing ' . gmdate('Y-m-d H:i') . ' — ' . $clip($title, 80);
    $subject = 'Nouvelle analyse swing — ' . $clip($title, 120);

    try {
        $create = brevoApiRequest('POST', '/emailCampaigns', [
            'name' => $campaignName,
            'subject' => $subject,
            'sender' => ['name' => $senderName, 'email' => $senderEmail],
            'htmlContent' => $html,
            'recipients' => ['listIds' => $listIds],
        ]);
        $campaignId = isset($create['id']) ? (int) $create['id'] : 0;
        if ($campaignId < 1) {
            return [
                'ok' => false,
                'error' => 'campaign_id_missing',
                'create' => $create,
                'listIds' => $listIds,
            ];
        }
        $send = brevoApiRequest('POST', '/emailCampaigns/' . $campaignId . '/sendNow');
        return [
            'ok' => true,
            'campaignId' => $campaignId,
            'create' => $create,
            'send' => $send,
            'listIds' => $listIds,
        ];
    } catch (Throwable $e) {
        return [
            'ok' => false,
            'error' => $e->getMessage(),
            'listIds' => $listIds,
        ];
    }
}

/**
 * Webhook Discord — annonce nouvelle analyse swing.
 *
 * @param array{title?:string,pair?:string,timeframe?:string,bias?:string,url?:string} $context
 * @return array{ok:bool,skipped?:bool,reason?:string,error?:string}
 */
function swingAnalysisNotifyDiscord(array $context): array
{
    $cfg = licenceCrmConfig();
    $url = trim((string) ($cfg['swing_notify_discord_webhook'] ?? ''));
    if ($url === '') {
        $url = trim((string) ($cfg['provision_notify_discord_webhook'] ?? ''));
    }
    if ($url === '') {
        return ['ok' => false, 'skipped' => true, 'reason' => 'discord_webhook_missing'];
    }

    $title = trim((string) ($context['title'] ?? 'Nouvelle analyse swing'));
    $pair = trim((string) ($context['pair'] ?? ''));
    $timeframe = trim((string) ($context['timeframe'] ?? ''));
    $bias = trim((string) ($context['bias'] ?? ''));
    $link = trim((string) ($context['url'] ?? 'https://app.torinvest-trading.com/swing-analyses.html'));

    $desc = 'Une nouvelle analyse est dispo dans **Analyses & scénarios swing**.';
    $fields = [];
    if ($pair !== '') {
        $fields[] = ['name' => 'Paire', 'value' => $pair, 'inline' => true];
    }
    if ($timeframe !== '') {
        $fields[] = ['name' => 'TF', 'value' => $timeframe, 'inline' => true];
    }
    if ($bias !== '') {
        $fields[] = ['name' => 'Biais', 'value' => $bias, 'inline' => true];
    }
    $fields[] = ['name' => 'Lien', 'value' => $link, 'inline' => false];

    $body = json_encode([
        'content' => '📊 Nouvelle analyse swing disponible',
        'embeds' => [[
            'title' => function_exists('mb_substr') ? mb_substr($title, 0, 200) : substr($title, 0, 200),
            'description' => $desc,
            'color' => 16766720,
            'fields' => $fields,
            'timestamp' => gmdate('c'),
        ]],
    ], JSON_UNESCAPED_UNICODE);

    $ctx = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/json\r\n",
            'content' => $body,
            'timeout' => 10,
            'ignore_errors' => true,
        ],
    ]);
    $raw = @file_get_contents($url, false, $ctx);
    $status = 0;
    if (isset($http_response_header[0]) && preg_match('/\s(\d{3})\s/', $http_response_header[0], $m)) {
        $status = (int) $m[1];
    }
    if ($status >= 200 && $status < 300) {
        return ['ok' => true];
    }
    // Discord renvoie souvent 204 No Content
    if ($status === 204 || ($raw === '' && $status === 0)) {
        return ['ok' => true];
    }
    return [
        'ok' => false,
        'error' => 'discord_http_' . $status,
    ];
}

/**
 * Rappel transactionnel live coaching (4 h / 1 h avant).
 *
 * @param array{email:string,date?:string,start?:string,end?:string,label?:string,hoursBefore?:int|string,calendarUrl?:string} $context
 * @return array{ok:bool,skipped?:bool,reason?:string,error?:string,messageId?:mixed}
 */
function brevoSendCoachingLiveReminder(array $context): array
{
    if (!brevoIsConfigured()) {
        return ['ok' => false, 'skipped' => true, 'reason' => 'brevo_not_configured'];
    }

    $email = strtolower(trim((string) ($context['email'] ?? '')));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new InvalidArgumentException('Email Brevo invalide');
    }

    $date = trim((string) ($context['date'] ?? ''));
    $start = trim((string) ($context['start'] ?? ''));
    $end = trim((string) ($context['end'] ?? ''));
    $label = trim((string) ($context['label'] ?? 'Live coaching'));
    $hoursBefore = (int) ($context['hoursBefore'] ?? 0);
    if ($hoursBefore !== 1 && $hoursBefore !== 4) {
        $hoursBefore = 1;
    }
    $calendarUrl = trim((string) ($context['calendarUrl'] ?? 'https://app.torinvest-trading.com/calendar.html'));

    $senderEmail = trim((string) brevoConfigValue('brevo_sender_email', 'contact@torinvest-trading.com'));
    $senderName = trim((string) brevoConfigValue('brevo_sender_name', 'TORINVEST'));

    $when = trim($date . ' · ' . $start . ($end !== '' ? '–' . $end : ''));
    $subject = $hoursBefore === 4
        ? 'TORINVEST — Rappel live coaching dans 4 h'
        : 'TORINVEST — Rappel live coaching dans 1 h';

    $html = '<div style="font-family:system-ui,sans-serif;color:#1a1a1a;max-width:560px;margin:0 auto;">';
    $html .= '<div style="background:linear-gradient(135deg,#ffb400,#ff4b5c);padding:18px 22px;border-radius:12px 12px 0 0;">';
    $html .= '<strong style="color:#1a1200;font-size:18px;">TORINVEST — Live coaching</strong></div>';
    $html .= '<div style="border:1px solid #eee;border-top:none;padding:22px;border-radius:0 0 12px 12px;">';
    $html .= '<p>Bonjour,</p>';
    $html .= '<p>Rappel : ton <strong>live coaching</strong> confirmé commence dans <strong>' . $hoursBefore . ' heure' . ($hoursBefore > 1 ? 's' : '') . '</strong>.</p>';
    $html .= '<p style="background:#fff8e8;border:1px solid #ffd27a;border-radius:10px;padding:14px;line-height:1.55;">';
    $html .= '<strong>' . htmlspecialchars($label, ENT_QUOTES, 'UTF-8') . '</strong><br>';
    $html .= 'Créneau : <code>' . htmlspecialchars($when, ENT_QUOTES, 'UTF-8') . '</code><br>';
    $html .= '<span style="font-size:12px;color:#666;">Fuseau Europe/Paris (heure du calendrier La Forge)</span></p>';
    $html .= '<p><a href="' . htmlspecialchars($calendarUrl, ENT_QUOTES, 'UTF-8') . '" style="display:inline-block;background:#ffb400;color:#1a1200;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:999px;">Ouvrir le calendrier</a></p>';
    $html .= '<p style="font-size:12px;color:#888;">Tu reçois aussi une alerte sur la page Calendrier si tu es connecté.</p>';
    $html .= '</div></div>';

    $sent = brevoApiRequest('POST', '/smtp/email', [
        'sender' => ['name' => $senderName, 'email' => $senderEmail],
        'to' => [['email' => $email]],
        'subject' => $subject,
        'htmlContent' => $html,
    ]);

    // Brevo renvoie messageId, pas ok. Sans ce drapeau l'API répond 502
    // alors que le mail est parti, et le VPS renvoie le rappel à chaque tick.
    return [
        'ok' => true,
        'messageId' => (string) ($sent['messageId'] ?? ''),
        'brevo' => $sent,
    ];
}

/**
 * Rappel live collectif — campagne Brevo liste accompagnement (4h / 1h).
 */
function brevoSendCollectiveLiveReminder(array $context): array
{
    if (!brevoIsConfigured()) {
        return ['ok' => false, 'skipped' => true, 'reason' => 'brevo_not_configured'];
    }

    $listIds = [];
    $acc = brevoListId('accompagnement');
    if ($acc > 0) {
        $listIds[] = $acc;
    }
    $listIds = array_values(array_unique(array_filter($listIds)));
    if ($listIds === []) {
        return ['ok' => false, 'skipped' => true, 'reason' => 'no_list_ids', 'listIds' => []];
    }

    $date = trim((string) ($context['date'] ?? ''));
    $start = trim((string) ($context['start'] ?? ''));
    $end = trim((string) ($context['end'] ?? ''));
    $label = trim((string) ($context['label'] ?? 'Live collectif'));
    $hoursBefore = (int) ($context['hoursBefore'] ?? 0);
    if ($hoursBefore !== 1 && $hoursBefore !== 4) {
        $hoursBefore = 1;
    }
    $channel = trim((string) ($context['channel'] ?? ''));
    $url = trim((string) ($context['url'] ?? ''));
    $calendarUrl = trim((string) ($context['calendarUrl'] ?? 'https://app.torinvest-trading.com/calendar.html'));

    $senderEmail = trim((string) brevoConfigValue('brevo_sender_email', 'contact@torinvest-trading.com'));
    $senderName = trim((string) brevoConfigValue('brevo_sender_name', 'TORINVEST'));

    $when = trim($date . ' · ' . $start . ($end !== '' ? '–' . $end : ''));
    $subject = $hoursBefore === 4
        ? 'TORINVEST — Live collectif dans 4 h'
        : 'TORINVEST — Live collectif dans 1 h';

    $html = '<div style="font-family:system-ui,sans-serif;color:#1a1a1a;max-width:560px;margin:0 auto;">';
    $html .= '<div style="background:linear-gradient(135deg,#2dd4bf,#ffb400);padding:18px 22px;border-radius:12px 12px 0 0;">';
    $html .= '<strong style="color:#0a1a18;font-size:18px;">TORINVEST — Live collectif</strong></div>';
    $html .= '<div style="border:1px solid #eee;border-top:none;padding:22px;border-radius:0 0 12px 12px;">';
    $html .= '<p>Rappel : le <strong>live collectif</strong> commence dans <strong>' . $hoursBefore . ' heure' . ($hoursBefore > 1 ? 's' : '') . '</strong>.</p>';
    $html .= '<p style="background:#ecfeff;border:1px solid #99f6e4;border-radius:10px;padding:14px;line-height:1.55;">';
    $html .= '<strong>' . htmlspecialchars($label, ENT_QUOTES, 'UTF-8') . '</strong><br>';
    $html .= 'Créneau : <code>' . htmlspecialchars($when, ENT_QUOTES, 'UTF-8') . '</code><br>';
    if ($channel !== '') {
        $html .= 'Canal : ' . htmlspecialchars($channel, ENT_QUOTES, 'UTF-8') . '<br>';
    }
    $html .= '<span style="font-size:12px;color:#666;">Fuseau Europe/Paris</span></p>';
    if ($url !== '') {
        $html .= '<p><a href="' . htmlspecialchars($url, ENT_QUOTES, 'UTF-8') . '" style="display:inline-block;background:#2dd4bf;color:#0a1a18;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:999px;">Rejoindre le live</a></p>';
    }
    $html .= '<p><a href="' . htmlspecialchars($calendarUrl, ENT_QUOTES, 'UTF-8') . '" style="display:inline-block;background:#ffb400;color:#1a1200;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:999px;">Ouvrir le calendrier</a></p>';
    $html .= '</div></div>';

    $campaignName = 'Collective ' . $hoursBefore . 'h ' . gmdate('Y-m-d H:i') . ' — ' . substr($label, 0, 60);
    try {
        $create = brevoApiRequest('POST', '/emailCampaigns', [
            'name' => $campaignName,
            'subject' => $subject,
            'sender' => ['name' => $senderName, 'email' => $senderEmail],
            'htmlContent' => $html,
            'recipients' => ['listIds' => $listIds],
        ]);
        $campaignId = isset($create['id']) ? (int) $create['id'] : 0;
        if ($campaignId < 1) {
            return ['ok' => false, 'error' => 'campaign_id_missing', 'create' => $create, 'listIds' => $listIds];
        }
        $send = brevoApiRequest('POST', '/emailCampaigns/' . $campaignId . '/sendNow');
        return [
            'ok' => true,
            'campaignId' => $campaignId,
            'create' => $create,
            'send' => $send,
            'listIds' => $listIds,
        ];
    } catch (Throwable $e) {
        return ['ok' => false, 'error' => $e->getMessage(), 'listIds' => $listIds];
    }
}

/**
 * HTML bilan hebdo — chiffres perso + prochaines actions concrètes.
 *
 * @param array<string,mixed> $person
 * @param array<string,mixed> $shared
 */
function brevoWeeklyDigestHtml(array $person, array $shared): string
{
    $weekKey = trim((string) ($shared['weekKey'] ?? ''));
    $firstName = trim((string) ($person['firstName'] ?? ''));
    $formationDone = (int) ($person['formationDone'] ?? 0);
    $formationTotal = (int) ($person['formationTotal'] ?? 0);
    $formationNext = trim((string) ($person['formationNext'] ?? ''));
    $formationInProgress = trim((string) ($person['formationInProgress'] ?? ''));
    $cryptoDone = (int) ($person['cryptoDone'] ?? 0);
    $cryptoTotal = (int) ($person['cryptoTotal'] ?? 0);
    $cryptoNext = trim((string) ($person['cryptoNext'] ?? ''));
    $journalWeek = (int) ($person['journalWeek'] ?? 0);
    $journalTotal = (int) ($person['journalTotal'] ?? 0);
    $nextCoaching = trim((string) ($person['nextCoaching'] ?? ''));
    $nextLive = trim((string) ($person['nextLive'] ?? ($shared['nextLive'] ?? '')));
    $actions = is_array($person['actions'] ?? null) ? $person['actions'] : [];

    $dashboardUrl = trim((string) ($shared['dashboardUrl'] ?? 'https://app.torinvest-trading.com/dashboard.html'));
    $cryptoUrl = trim((string) ($shared['cryptoUrl'] ?? 'https://app.torinvest-trading.com/crypto/index.html'));
    $journalUrl = trim((string) ($shared['journalUrl'] ?? 'https://app.torinvest-trading.com/journal.html'));
    $calendarUrl = trim((string) ($shared['calendarUrl'] ?? 'https://app.torinvest-trading.com/calendar.html'));
    $courseUrl = trim((string) ($shared['courseUrl'] ?? 'https://app.torinvest-trading.com/course/index.html'));

    $html = '<div style="font-family:system-ui,sans-serif;color:#1a1a1a;max-width:560px;margin:0 auto;">';
    $html .= '<div style="background:linear-gradient(135deg,#ffb400,#7c3aed);padding:18px 22px;border-radius:12px 12px 0 0;">';
    $html .= '<strong style="color:#1a1200;font-size:18px;">TORINVEST — Bilan de la semaine</strong></div>';
    $html .= '<div style="border:1px solid #eee;border-top:none;padding:22px;border-radius:0 0 12px 12px;">';
    $html .= '<p>Bonjour' . ($firstName !== '' ? ' <strong>' . htmlspecialchars($firstName, ENT_QUOTES, 'UTF-8') . '</strong>' : '') . ',</p>';
    $html .= '<p>Voici ton <strong>bilan La Forge</strong>' . ($weekKey !== '' ? ' (' . htmlspecialchars($weekKey, ENT_QUOTES, 'UTF-8') . ')' : '') . ' — chiffres réels de ton compte.</p>';

    $html .= '<table style="width:100%;border-collapse:collapse;margin:14px 0;font-size:14px;">';
    $html .= '<tr><td style="padding:10px 12px;border:1px solid #eee;background:#fffaf0;"><strong>Formation</strong><br>';
    $html .= htmlspecialchars((string) $formationDone, ENT_QUOTES, 'UTF-8') . ' / ' . htmlspecialchars((string) $formationTotal, ENT_QUOTES, 'UTF-8') . ' modules validés';
    if ($formationInProgress !== '') {
        $html .= '<br><span style="color:#555;">En cours : ' . htmlspecialchars($formationInProgress, ENT_QUOTES, 'UTF-8') . '</span>';
    } elseif ($formationNext !== '') {
        $html .= '<br><span style="color:#555;">Prochain : ' . htmlspecialchars($formationNext, ENT_QUOTES, 'UTF-8') . '</span>';
    }
    $html .= '</td></tr>';
    $html .= '<tr><td style="padding:10px 12px;border:1px solid #eee;background:#f0fdfa;"><strong>Crypto</strong><br>';
    $html .= htmlspecialchars((string) $cryptoDone, ENT_QUOTES, 'UTF-8') . ' / ' . htmlspecialchars((string) $cryptoTotal, ENT_QUOTES, 'UTF-8') . ' modules validés';
    if ($cryptoNext !== '') {
        $html .= '<br><span style="color:#555;">Prochain ouvert : ' . htmlspecialchars($cryptoNext, ENT_QUOTES, 'UTF-8') . '</span>';
    }
    $html .= '</td></tr>';
    $html .= '<tr><td style="padding:10px 12px;border:1px solid #eee;background:#f8fafc;"><strong>Journal</strong><br>';
    $html .= htmlspecialchars((string) $journalWeek, ENT_QUOTES, 'UTF-8') . ' entrée(s) sur 7 jours · ' . htmlspecialchars((string) $journalTotal, ENT_QUOTES, 'UTF-8') . ' au total</td></tr>';
    $html .= '</table>';

    if ($nextCoaching !== '' || $nextLive !== '') {
        $html .= '<p style="background:#fff8e8;border:1px solid #ffd27a;border-radius:10px;padding:14px;line-height:1.55;">';
        if ($nextCoaching !== '') {
            $html .= '<strong>Prochain coaching 1:1</strong><br>' . htmlspecialchars($nextCoaching, ENT_QUOTES, 'UTF-8');
        }
        if ($nextLive !== '') {
            if ($nextCoaching !== '') {
                $html .= '<br><br>';
            }
            $html .= '<strong>Prochain live collectif</strong><br>' . htmlspecialchars($nextLive, ENT_QUOTES, 'UTF-8');
        }
        $html .= '</p>';
    }

    if ($actions !== []) {
        $html .= '<p style="margin-bottom:6px;"><strong>Priorités cette semaine</strong></p><ol style="line-height:1.7;padding-left:1.2rem;margin-top:0;">';
        foreach ($actions as $action) {
            $line = trim((string) $action);
            if ($line === '') {
                continue;
            }
            $html .= '<li>' . htmlspecialchars($line, ENT_QUOTES, 'UTF-8') . '</li>';
        }
        $html .= '</ol>';
    }

    $html .= '<p>';
    $html .= '<a href="' . htmlspecialchars($dashboardUrl, ENT_QUOTES, 'UTF-8') . '" style="display:inline-block;background:#ffb400;color:#1a1200;text-decoration:none;font-weight:700;padding:10px 16px;border-radius:999px;margin:4px;">Dashboard</a> ';
    $html .= '<a href="' . htmlspecialchars($courseUrl, ENT_QUOTES, 'UTF-8') . '" style="display:inline-block;background:#1a1a1a;color:#fff;text-decoration:none;font-weight:700;padding:10px 16px;border-radius:999px;margin:4px;">Formation</a> ';
    $html .= '<a href="' . htmlspecialchars($cryptoUrl, ENT_QUOTES, 'UTF-8') . '" style="display:inline-block;background:#0f766e;color:#fff;text-decoration:none;font-weight:700;padding:10px 16px;border-radius:999px;margin:4px;">Crypto</a> ';
    $html .= '<a href="' . htmlspecialchars($journalUrl, ENT_QUOTES, 'UTF-8') . '" style="display:inline-block;background:#334155;color:#fff;text-decoration:none;font-weight:700;padding:10px 16px;border-radius:999px;margin:4px;">Journal</a> ';
    $html .= '<a href="' . htmlspecialchars($calendarUrl, ENT_QUOTES, 'UTF-8') . '" style="display:inline-block;background:#7c3aed;color:#fff;text-decoration:none;font-weight:700;padding:10px 16px;border-radius:999px;margin:4px;">Calendrier</a>';
    $html .= '</p>';
    $html .= '<p style="font-size:12px;color:#888;">Bilan calculé depuis ta progression La Forge — une étape claire vaut mieux que dix onglets ouverts.</p>';
    $html .= '</div></div>';

    return $html;
}

/**
 * Bilan hebdo dimanche — mails transactionnels personnalisés (sinon campagne liste).
 */
function brevoSendWeeklyDigest(array $context): array
{
    if (!brevoIsConfigured()) {
        return ['ok' => false, 'skipped' => true, 'reason' => 'brevo_not_configured'];
    }

    $weekKey = trim((string) ($context['weekKey'] ?? ''));
    $nextLive = trim((string) ($context['nextLive'] ?? ''));
    $shared = [
        'weekKey' => $weekKey,
        'nextLive' => $nextLive,
        'dashboardUrl' => trim((string) ($context['dashboardUrl'] ?? 'https://app.torinvest-trading.com/dashboard.html')),
        'cryptoUrl' => trim((string) ($context['cryptoUrl'] ?? 'https://app.torinvest-trading.com/crypto/index.html')),
        'journalUrl' => trim((string) ($context['journalUrl'] ?? 'https://app.torinvest-trading.com/journal.html')),
        'calendarUrl' => trim((string) ($context['calendarUrl'] ?? 'https://app.torinvest-trading.com/calendar.html')),
        'courseUrl' => trim((string) ($context['courseUrl'] ?? 'https://app.torinvest-trading.com/course/index.html')),
    ];

    $senderEmail = trim((string) brevoConfigValue('brevo_sender_email', 'contact@torinvest-trading.com'));
    $senderName = trim((string) brevoConfigValue('brevo_sender_name', 'TORINVEST'));
    $subject = 'TORINVEST — Ton bilan hebdo La Forge';

    $recipients = is_array($context['recipients'] ?? null) ? $context['recipients'] : [];
    $personal = [];
    foreach ($recipients as $row) {
        if (!is_array($row)) {
            continue;
        }
        $email = strtolower(trim((string) ($row['email'] ?? '')));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            continue;
        }
        $row['email'] = $email;
        $personal[] = $row;
    }

    // Cap sécurité anti-boucle / rate limit
    if (count($personal) > 400) {
        $personal = array_slice($personal, 0, 400);
    }

    if ($personal !== []) {
        $sent = 0;
        $failed = 0;
        $errors = [];
        $messageIds = [];
        foreach ($personal as $person) {
            $email = (string) $person['email'];
            $html = brevoWeeklyDigestHtml($person, $shared);
            try {
                $resp = brevoApiRequest('POST', '/smtp/email', [
                    'sender' => ['name' => $senderName, 'email' => $senderEmail],
                    'to' => [['email' => $email, 'name' => trim((string) ($person['firstName'] ?? '')) ?: $email]],
                    'subject' => $subject,
                    'htmlContent' => $html,
                ]);
                $mid = (string) ($resp['messageId'] ?? '');
                if ($mid !== '') {
                    $messageIds[] = $mid;
                }
                $sent++;
            } catch (Throwable $e) {
                $failed++;
                if (count($errors) < 8) {
                    $errors[] = $email . ': ' . $e->getMessage();
                }
            }
        }

        return [
            'ok' => $sent > 0,
            'mode' => 'personal',
            'sent' => $sent,
            'failed' => $failed,
            'errors' => $errors,
            'messageIds' => array_slice($messageIds, 0, 5),
            'weekKey' => $weekKey,
        ];
    }

    // Fallback campagne liste (si aucun destinataire perso côté VPS)
    $listIds = [];
    $acc = brevoListId('accompagnement');
    if ($acc > 0) {
        $listIds[] = $acc;
    }
    $listIds = array_values(array_unique(array_filter($listIds)));
    if ($listIds === []) {
        return ['ok' => false, 'skipped' => true, 'reason' => 'no_recipients', 'listIds' => []];
    }

    $fallbackPerson = [
        'firstName' => '',
        'formationDone' => 0,
        'formationTotal' => 0,
        'cryptoDone' => 0,
        'cryptoTotal' => 0,
        'journalWeek' => 0,
        'journalTotal' => 0,
        'nextLive' => $nextLive,
        'actions' => [
            'Ouvre ton Dashboard pour voir ta progression réelle.',
            'Valide ton prochain lot Formation / Crypto.',
            'Journalise au moins 1 trade cette semaine.',
        ],
    ];
    $html = brevoWeeklyDigestHtml($fallbackPerson, $shared);
    $campaignName = 'Weekly digest ' . ($weekKey !== '' ? $weekKey : gmdate('Y-m-d'));
    try {
        $create = brevoApiRequest('POST', '/emailCampaigns', [
            'name' => $campaignName,
            'subject' => $subject,
            'sender' => ['name' => $senderName, 'email' => $senderEmail],
            'htmlContent' => $html,
            'recipients' => ['listIds' => $listIds],
        ]);
        $campaignId = isset($create['id']) ? (int) $create['id'] : 0;
        if ($campaignId < 1) {
            return ['ok' => false, 'error' => 'campaign_id_missing', 'create' => $create, 'listIds' => $listIds];
        }
        $send = brevoApiRequest('POST', '/emailCampaigns/' . $campaignId . '/sendNow');
        return [
            'ok' => true,
            'mode' => 'campaign',
            'campaignId' => $campaignId,
            'create' => $create,
            'send' => $send,
            'listIds' => $listIds,
        ];
    } catch (Throwable $e) {
        return ['ok' => false, 'error' => $e->getMessage(), 'listIds' => $listIds];
    }
}

/**
 * Alerte admin KRM / coaching → contact@ (ou krm_admin_notify_email).
 * Events : usdc_pack_paid | coaching_krm_paid | coaching_stripe_paid
 *
 * @return array{ok:bool,skipped?:bool,reason?:string,error?:string}
 */
function brevoSendKrmAdminNotify(array $context): array
{
    if (!brevoIsConfigured()) {
        return ['ok' => false, 'skipped' => true, 'reason' => 'brevo_not_configured'];
    }

    $to = strtolower(trim((string) (
        $context['to']
        ?? brevoConfigValue('krm_admin_notify_email', '')
        ?? ''
    )));
    if ($to === '') {
        $to = 'contact@torinvest-trading.com';
    }
    if (!filter_var($to, FILTER_VALIDATE_EMAIL)) {
        return ['ok' => false, 'skipped' => true, 'reason' => 'invalid_admin_email'];
    }

    $event = trim((string) ($context['event'] ?? 'krm_event'));
    $labels = [
        'usdc_pack_paid' => 'Pack KRM payé en USDC',
        'coaching_krm_paid' => 'Coaching payé en KRM',
        'coaching_stripe_paid' => 'Coaching payé en Stripe (EUR)',
    ];
    $label = $labels[$event] ?? ('KRM / coaching — ' . $event);

    $memberEmail = strtolower(trim((string) ($context['member_email'] ?? '')));
    $orderId = trim((string) ($context['order_id'] ?? ''));
    $signature = trim((string) ($context['signature'] ?? ''));
    $amountLabel = trim((string) ($context['amount_label'] ?? ''));
    $wallet = trim((string) ($context['client_wallet'] ?? ''));
    $network = trim((string) ($context['network'] ?? ''));
    $actionHint = trim((string) ($context['action_hint'] ?? ''));
    $solscan = trim((string) ($context['solscan_url'] ?? ''));
    $adminUrl = trim((string) ($context['admin_url'] ?? 'https://www.torinvest-trading.com/admin-krm-coaching.html'));

    $senderEmail = trim((string) brevoConfigValue('brevo_sender_email', 'contact@torinvest-trading.com'));
    $senderName = trim((string) brevoConfigValue('brevo_sender_name', 'TORINVEST'));

    $h = static function (string $s): string {
        return htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
    };

    $html = '<div style="font-family:system-ui,sans-serif;color:#1a1a1a;max-width:560px;margin:0 auto;">';
    $html .= '<div style="background:linear-gradient(135deg,#ffb400,#ff4b5c);padding:18px 22px;border-radius:12px 12px 0 0;">';
    $html .= '<strong style="color:#1a1200;font-size:18px;">TORINVEST — Alerte KRM / Coaching</strong></div>';
    $html .= '<div style="border:1px solid #eee;border-top:none;padding:22px;border-radius:0 0 12px 12px;">';
    $html .= '<p style="font-size:16px;margin:0 0 12px;"><strong>' . $h($label) . '</strong></p>';
    $html .= '<table style="width:100%;border-collapse:collapse;font-size:14px;">';
    if ($memberEmail !== '') {
        $html .= '<tr><td style="padding:6px 0;color:#666;">Membre</td><td style="padding:6px 0;"><code>' . $h($memberEmail) . '</code></td></tr>';
    }
    if ($orderId !== '') {
        $html .= '<tr><td style="padding:6px 0;color:#666;">Order</td><td style="padding:6px 0;"><code>' . $h($orderId) . '</code></td></tr>';
    }
    if ($amountLabel !== '') {
        $html .= '<tr><td style="padding:6px 0;color:#666;">Montant</td><td style="padding:6px 0;"><strong>' . $h($amountLabel) . '</strong></td></tr>';
    }
    if ($wallet !== '') {
        $html .= '<tr><td style="padding:6px 0;color:#666;">Wallet client</td><td style="padding:6px 0;word-break:break-all;"><code>' . $h($wallet) . '</code></td></tr>';
    }
    if ($network !== '') {
        $html .= '<tr><td style="padding:6px 0;color:#666;">Réseau</td><td style="padding:6px 0;">' . $h($network) . '</td></tr>';
    }
    if ($signature !== '') {
        $html .= '<tr><td style="padding:6px 0;color:#666;">Tx</td><td style="padding:6px 0;word-break:break-all;"><code>' . $h($signature) . '</code></td></tr>';
    }
    $html .= '</table>';
    if ($actionHint !== '') {
        $html .= '<p style="margin:16px 0 8px;padding:12px;background:#fff8e6;border:1px solid #ffd666;border-radius:8px;">';
        $html .= '<strong>Action :</strong> ' . $h($actionHint) . '</p>';
    }
    if ($solscan !== '') {
        $html .= '<p><a href="' . $h($solscan) . '">Voir la transaction sur Solscan</a></p>';
    }
    if ($adminUrl !== '') {
        $html .= '<p><a href="' . $h($adminUrl) . '" style="display:inline-block;background:#ffb400;color:#1a1200;text-decoration:none;font-weight:700;padding:10px 16px;border-radius:999px;">Ouvrir admin KRM coaching</a></p>';
    }
    $html .= '<p style="font-size:12px;color:#888;margin-top:18px;">Alerte automatique Brevo — ne pas répondre à ce message.</p>';
    $html .= '</div></div>';

    $subject = '[KRM] ' . $label;
    if ($memberEmail !== '') {
        $subject .= ' — ' . $memberEmail;
    }

    try {
        brevoApiRequest('POST', '/smtp/email', [
            'sender' => ['name' => $senderName, 'email' => $senderEmail],
            'to' => [['email' => $to, 'name' => 'TORINVEST']],
            'subject' => $subject,
            'htmlContent' => $html,
        ]);
        return ['ok' => true, 'to' => $to, 'event' => $event];
    } catch (Throwable $e) {
        return ['ok' => false, 'error' => $e->getMessage(), 'to' => $to, 'event' => $event];
    }
}
