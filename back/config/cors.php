<?php

return [
    // CORS = Cross-Origin Resource Sharing.
    // Le frontend Angular tourne sur http://localhost:4200, le backend sur http://localhost:8000 :
    // ce sont deux "origines" différentes, le navigateur bloque donc les requêtes par défaut.
    // Cette configuration autorise les échanges vers l'API depuis n'importe quelle origine.

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => ['*'],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    // false car on utilise l'authentification par token (Bearer) et non les cookies de session.
    'supports_credentials' => false,
];
