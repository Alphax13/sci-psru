<?php

return [
    'wordpress_enabled' => env('WORDPRESS_NEWS_ENABLED', true),
    'admin_hash' => env('CMS_ADMIN_PASSWORD_HASH', ''),
    'database_admin' => env('CMS_DATABASE_ADMIN', false),
    'frontend_url' => env('FRONTEND_URL', 'https://science.psru.ac.th'),
    'api_prefix' => env('CMS_PUBLIC_PREFIX', '/sci-api'),
    'facebook_token' => env('FACEBOOK_PAGE_ACCESS_TOKEN'),
    'facebook_page_id' => env('FACEBOOK_PAGE_ID'),
    'facebook_graph_version' => env('FACEBOOK_GRAPH_VERSION', 'v27.0'),
    'facebook_auto_sync' => env('FACEBOOK_AUTO_SYNC', false),
    'programs_enabled' => env('PROGRAMS_ENABLED', true),
    'research_enabled' => env('RESEARCH_ENABLED', true),
    'tqf_enabled' => env('SMART_TQF_ENABLED', true),
    'facebook_enabled' => env('FACEBOOK_POSTS_ENABLED', true),
    'album_enabled' => env('FACEBOOK_ALBUM_ENABLED', true),
    'cache_seconds' => max(1,min(86400,(int)env('CONTENT_REVALIDATE_SECONDS',900))),
];
