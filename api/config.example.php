<?php
/**
 * Copiez ce fichier en config.local.php et renseignez vos valeurs.
 * config.local.php est ignoré par Git et ne doit jamais être commité.
 */
return [
    // Clé API Helius pour le proxy RPC Solana (lecture soldes KRM/ORAX)
    'helius_api_key' => 'VOTRE_CLE_HELIUS_ICI',

    // Code PIN personnel — accès admin AI Access (onglet Admin sur ai-access.html)
    'dev_access_pin' => 'CHANGEZ_MOI',

    // Durée session admin (secondes) — 7 jours par défaut
    'dev_session_ttl' => 604800,

    // Secret HMAC sessions dev-auth (legacy) — vide = dérivé du PIN
    'dev_session_hmac_secret' => '',

    // Session admin accompagnement / Crypto Radar (secondes) — 7 j par défaut
    'accompagnement_access_admin_session_ttl' => 604800,

    // Session client accompagnement (secondes) — 12 h
    'accompagnement_access_session_ttl' => 43200,

    // --- AI Access sécurisé (AITORINVEST.html) ---
    // Secret HMAC sessions (laisser vide = dérivé des PIN ci-dessus)
    'ai_access_hmac_secret' => '',

    // Session client licence (secondes) — 12 h
    'ai_access_client_session_ttl' => 43200,

    // Session admin (secondes) — reprend dev_session_ttl si absent
    'ai_access_admin_session_ttl' => 604800,

    // Limite requêtes /ai/chat via proxy (par heure)
    'ai_access_chat_rate_client' => 80,
    'ai_access_chat_rate_admin' => 300,

    // Secret partagé radar ↔ Worker (POST /ai/chat, /ai/research) — même valeur que wrangler secret AI_CHAT_SECRET
    'ai_chat_secret' => 'CHANGEZ_MOI_LONG_RANDOM',
    // Repli optionnel si ai_chat_secret vide (ex. réutiliser AI_DECISION_SECRET Worker)
    'ai_decision_secret' => '',

    // --- CRM admin-licence (gestion licences VIP + FORGE) ---
    // PIN d'accès à la page /admin-licence/ (distinct du dev_access_pin)
    'licence_crm_pin' => 'CHANGEZ_MOI_CRM',

    // Token admin Worker (Cloudflare → wrangler secret put ADMIN_TOKEN)
    // Usage : /news/update, /discord/report, /telegram/test, /killswitch — PAS TradingView
    'admin_token' => 'VOTRE_ADMIN_TOKEN_WORKER',

    // MARKET_SECRET = wrangler secret put MARKET_SECRET — pour webhooks TradingView (/market/update)

    // Token Worker (signaux / agent / health) — serveur radar uniquement, jamais dans le JS public
    // wrangler secret put COPY_TOKEN + EA MT5 CopyToken
    'copy_token' => 'TOR_COPY_…',

    // URL du Worker (inchangé si morning-hall-d8f6)
    'worker_url' => 'https://morning-hall-d8f6.onzerimes.workers.dev',

    // Session CRM (secondes) — 12 h par défaut ; cookie HttpOnly torinvest_admin_licence
    'licence_crm_session_ttl' => 43200,

    // --- Provision automatique (formulaires activation) ---
    // false en prod : licence créée uniquement par webhook Stripe
    'allow_form_provision' => false,
    // Secret optionnel pour webhook Netlify (header X-Provision-Key)
    'provision_webhook_secret' => '',

    // Webhook Discord admin — alerte à chaque formulaire activation traité
    'provision_notify_discord_webhook' => '',

    // Webhook Discord élèves — annonce « nouvelle analyse swing » (sinon repli provision_notify)
    'swing_notify_discord_webhook' => '',
    // true = inclure aussi la liste VIP Brevo dans l’email d’annonce swing
    'brevo_swing_notify_include_vip' => false,

    // Si true + secret défini : seul le webhook Netlify peut provisionner (navigateur bloqué)
    'require_webhook_provision' => true,

    // Liens accès accompagnement (publics — affichés après validation licence)
    'discord_public_url' => 'https://discord.gg/vwkPp2aeEM',
    'discord_accompagnement_url' => 'https://discord.gg/vwkPp2aeEM',
    'telegram_public_url' => 'https://t.me/+2qMkEX3KnhowNTU0',
    'telegram_vip_url' => 'https://t.me/+2qMkEX3KnhowNTU0',
    'app_formation_login_url' => 'https://app.torinvest-trading.com/login.html',

    // Provision compte formation La Forge (app) après accompagnement Stripe — ≠ membre site
  // Même secret que FORGE_FORMATION_PROVISION_SECRET sur le VPS formation (pm2)
    'formation_provision_secret' => 'CHANGEZ_MOI_LONG_RANDOM_IDENTIQUE_VPS',
    'formation_provision_url' => 'https://app.torinvest-trading.com/api/internal/formation-provision',
    // Login membres www avec le même MDP formation
    'formation_verify_url' => 'https://app.torinvest-trading.com/api/internal/formation-verify',

    // --- Membres du site (inscription / soft gate contenus) ---
    // Secret HMAC dédié (sinon repli ai_access_hmac_secret / PIN)
    'member_hmac_secret' => 'CHANGEZ_MOI_MEMBER_HMAC_LONG',
    // Durée session membre (secondes) — 30 jours par défaut
    'member_session_ttl' => 2592000,

    // --- Discord TorPass (rôles auto selon KRM) ---
    // false tant que bot + OAuth + IDs rôles ne sont pas prêts
    'discord_torpass_enabled' => false,
    'discord_bot_token' => '',
    'discord_client_id' => '',
    'discord_client_secret' => '',
    'discord_guild_id' => '',
    // IDs des rôles Discord (clic droit rôle → Copier l’identifiant)
    'discord_role_community' => '', // ≥ 100 KRM
    'discord_role_academy' => '',   // ≥ 250 KRM
    'discord_role_pro' => '',       // ≥ 500 KRM
    'discord_oauth_redirect' => 'https://radar.torinvest-trading.com/api/discord-torpass.php?action=callback',
    'discord_torpass_success_url' => 'https://www.torinvest-trading.com/torpass?discord=ok',
    'discord_torpass_error_url' => 'https://www.torinvest-trading.com/torpass?discord=error',
    'discord_torpass_hmac_secret' => '',

    // --- Stripe webhook (paiement confirmé → licence) ---
    // Dashboard Stripe → Développeurs → Webhooks → secret de signature (whsec_…)
    // Live (endpoint production)
    'stripe_webhook_secret' => '',
    // Test Mode (endpoint « torinvest-radar-test » ou équivalent) — obligatoire pour les Payment Links test
    'stripe_webhook_secret_test' => '',

    // Slugs Payment Links (buy.stripe.com/XXXX) — repli si metadata absente
    'stripe_payment_link_vip_slugs' => ['eVq14nclt5XV3ka0zFd7q02'],
    'stripe_payment_link_accompagnement_slugs' => ['aFabJ10CLeurf2S827d7q01'],

    // IDs Payment Link Stripe (plink_…) — prioritaire si renseignés
    'stripe_payment_link_vip_ids' => [],
    'stripe_payment_link_accompagnement_ids' => [],

    // IDs Price Stripe (price_…) — si line_items présents dans le webhook
    'stripe_price_vip_ids' => ['price_1TidocGg84cUBNtzjvbNaGTL'],
    'stripe_price_accompagnement_ids' => [],

    // Montants en centimes EUR (repli ultime)
    'stripe_vip_amounts' => [7900],
    'stripe_accompagnement_amounts' => [34900],
    'stripe_vip_days' => 30,
    'stripe_accompagnement_days' => 365,

    // Metadata Payment Link recommandée : torinvest_plan = vip | accompagnement

    // --- Brevo (contacts + emails transactionnels) ---
    'brevo_api_key' => '',
    'brevo_list_accompagnement' => 9,
    'brevo_list_vip' => 10,
    'brevo_list_waitlist' => 5,
    'brevo_sender_email' => 'contact@torinvest-trading.com',
    'brevo_sender_name' => 'TORINVEST',
    // 0 = email HTML intégré ; sinon ID template Brevo transactionnel
    'brevo_template_vip' => 0,
    'brevo_template_accompagnement' => 0,

    // --- Pricing commercial (€) — miroir de assets/torinvest-offers-config.js ---
    // PUBLIC_PROMO | MEMBER_PRICING | REGULAR
    'pricing_mode' => 'PUBLIC_PROMO',
    'robot_regular_price' => 149,
    'robot_promo_price' => 79,
    'robot_member_price' => 79,
    'formation_regular_price' => 499,
    'formation_promo_price' => 349,
    'formation_member_price' => 349,

    // --- Fondamental (appli pédagogique, accès TorPass ACADEMY) ---
    // Seuil KRM en détention (même logique que TORPASS_LEVELS.ACADEMY)
    'fondamental_min_krm' => 250,
    // Durée session cookie HttpOnly torinvest_fondamental (secondes) — 12 h
    'fondamental_access_session_ttl' => 43200,
    // Pont La Forge Premium → Fondamental (secret identique sur VPS formation : FORGE_FONDAMENTAL_BRIDGE_SECRET)
    // Fichiers app hors accès HTTP direct (recommandé : /var/lib/torinvest/applifonda)
    'fondamental_app_dir' => '/var/lib/torinvest/applifonda',

    // --- Trading Journal (hub La Forge Premium, même bridge HMAC) ---
    'journal_access_session_ttl' => 43200,
    'journal_app_dir' => '/var/lib/torinvest/appjournal',

    // --- USA War Atlas (SPA + API Node, Premium La Forge) ---
    'atlas_access_session_ttl' => 43200,
    'atlas_app_dir' => '/var/lib/torinvest/appliatlas',

    // --- KRM Services Treasury (paiements on-chain TorPass 50/100) ---
    // PUBLIC KEY Solana uniquement (jamais de private key).
    // Laisser vide pour désactiver les paiements côté serveur.
    // Doit correspondre à KRM_SERVICES_TREASURY dans assets/torinvest-krm-config.js
    // Historique : souvent aligné sur le wallet COACHING (prestations), pas la trésorerie USDC.
    'krm_services_treasury' => '',

    // --- Module KRM / Coaching / Fidélisation (commerce) ---
    // INTERDICTION : aucune private key / seed Phantom ici ni ailleurs.
    //
    // Activation 1er acheteur KRM (quand prêt) :
    //  1) stripe_webhook_secret_test déjà OK pour les tests €
    //  2) Créer Payment Link Live 25 € + metadata torinvest_plan=coaching_1h
    //     → coller l’URL buy.stripe.com/… dans stripe_coaching_payment_link_url
    //       (remplace le lien Test ; le bloc Accueil + /espace-krm l’utilisent)
    //  3) Vérifier wallets Mainnet Treasury/Coaching ci-dessous
    //  4) krm_commerce_network => 'mainnet'
    //  5) krm_commerce_sales_enabled => true  (kill-switch ON)
    //  6) assets/torinvest-krm-config.js → KRM_COMMERCE.salesEnabled = true
    //  7) Relancer DEPLOY-KRM-COACHING-API.sh
    //
    // Kill-switch : false = aucune vente on-chain réelle (défaut).
    'krm_commerce_sales_enabled' => false,
    // 'devnet' | 'mainnet' — mainnet seulement après validation + 1er acheteur prêt.
    'krm_commerce_network' => 'devnet',
    // RPC optionnel (sinon Helius mainnet/devnet selon network)
    'krm_commerce_rpc_url' => '',

    // Mints Devnet (tokens de test — à renseigner avant essais on-chain)
    'krm_commerce_mint_devnet' => '',
    'krm_commerce_usdc_mint_devnet' => '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU',

    // Mints Mainnet (référence — actifs seulement si sales_enabled + network=mainnet)
    'krm_commerce_mint_mainnet' => 'Cvx4uEQUHgkrNR1apuz8eBSbWVFDwKhPFGFJn3XcBBwA',
    'krm_commerce_usdc_mint_mainnet' => 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',

    // Wallets Devnet de test (ne pas réutiliser les pubkeys Mainnet pour les essais)
    'krm_wallet_treasury_devnet' => '',
    'krm_wallet_coaching_devnet' => '',
    'krm_wallet_reserve_devnet' => '',

    // Wallets Mainnet de référence (commerce uniquement si sales_enabled)
    // Treasury : reçoit USDC des achats KRM
    'krm_wallet_treasury' => 'BibPz3JdqhK8APV2zMMVX9H98scLiKmXJGNAgk3AtCwu',
    // Coaching : reçoit les KRM des prestations
    'krm_wallet_coaching' => 'HVh9oAtjQ9fghqB8mLCauJKqFgjJMorwg8216vQQCzNs',
    // Réserve stratégique : JAMAIS destinataire commercial
    'krm_wallet_reserve' => '52nk3AN5hecfEodtgyRk5NF5bKkmxVubdAvqK1nA54ZK',

    // Stripe coaching 25 € — Payment Link
    // AUJOURD’HUI = Test. Quand tu crées le vrai lien Live :
    //   Stripe Dashboard → Payment Links → 25,00 € → metadata torinvest_plan=coaching_1h
    //   → remplace stripe_coaching_payment_link_url + slug ci-dessous
    //   → sur Live, renseigner aussi stripe_webhook_secret (pas seulement _test)
    // Autoriser Stripe Test même si krm_commerce_sales_enabled=false (défaut true)
    'krm_commerce_stripe_test_allowed' => true,
    'stripe_coaching_payment_link_url' => 'https://buy.stripe.com/test_5kQ8wP0CL0DB7Aqcind7q03',
    // Distinct du VIP (…q02). Metadata recommandée sur le lien : torinvest_plan=coaching_1h
    'stripe_payment_link_coaching_slugs' => ['5kQ8wP0CL0DB7Aqcind7q03'],
    'stripe_payment_link_coaching_ids' => [],
    'stripe_price_coaching_ids' => [],
    'stripe_coaching_amounts' => [2500],
];
