<?php
/**
 * Plugin Name: EGC – Prévisualisation
 * Description: Fournit au site public (Next.js) le contenu non publié d'un article, d'une page ou d'un contenu personnalisé (titre, texte et champs ACF), pour le bouton « Prévisualiser ». Complète l'extension « Headless WordPress Preview », qui construit le lien.
 * Version: 1.0.0
 * Author: Next Impact
 * License: GPL v2 or later
 *
 * Point d'accès : GET /wp-json/egc/v1/preview/{id}
 * Protection : en-tête « X-Preview-Secret », égal au secret de prévisualisation
 * (constante WP_PREVIEW_SECRET ou réglage de l'extension Headless Preview).
 */

if (!defined('ABSPATH')) {
    exit;
}

function egc_preview_secret() {
    if (defined('WP_PREVIEW_SECRET') && WP_PREVIEW_SECRET) {
        return WP_PREVIEW_SECRET;
    }
    return (string) get_option('headless_preview_secret', '');
}

add_action('rest_api_init', function () {
    register_rest_route('egc/v1', '/preview/(?P<id>\d+)', [
        'methods' => 'GET',
        'callback' => 'egc_preview_get',
        'permission_callback' => function (WP_REST_Request $request) {
            $secret = egc_preview_secret();
            $given = (string) $request->get_header('x-preview-secret');
            return $secret !== '' && $given !== '' && hash_equals($secret, $given);
        },
        'args' => [
            'id' => ['validate_callback' => function ($value) {
                return is_numeric($value) && (int) $value > 0;
            }],
        ],
    ]);
});

function egc_preview_get(WP_REST_Request $request) {
    $post = get_post((int) $request['id']);
    if (!$post || in_array($post->post_status, ['trash', 'auto-draft', 'inherit'], true)) {
        return new WP_Error('egc_preview_not_found', 'Contenu introuvable', ['status' => 404]);
    }

    // Dernière sauvegarde automatique (créée par le bouton « Prévisualiser ») plus récente que le contenu
    $source = $post;
    $autosave = wp_get_post_autosave($post->ID);
    if ($autosave && strtotime($autosave->post_modified_gmt) >= strtotime($post->post_modified_gmt)) {
        $source = $autosave;
    }

    // Champs ACF : ACF enregistre les valeurs de prévisualisation sur la sauvegarde automatique
    $acf = null;
    if (function_exists('get_fields')) {
        $acf = $source->ID !== $post->ID ? get_fields($source->ID) : null;
        if (empty($acf)) {
            $acf = get_fields($post->ID);
        }
    }

    $slug = $post->post_name ?: sanitize_title($source->post_title);
    if ($slug === '') {
        $slug = 'apercu-' . $post->ID;
    }

    $embedded = [];
    $thumbnail_id = get_post_thumbnail_id($post->ID);
    if ($thumbnail_id) {
        $embedded['wp:featuredmedia'] = [[
            'id' => $thumbnail_id,
            'source_url' => wp_get_attachment_url($thumbnail_id),
            'alt_text' => (string) get_post_meta($thumbnail_id, '_wp_attachment_image_alt', true),
        ]];
    }
    $taxonomies = get_object_taxonomies($post->post_type);
    $terms = [];
    foreach ($taxonomies as $taxonomy) {
        $list = get_the_terms($post->ID, $taxonomy);
        if (is_array($list)) {
            $terms[] = array_map(function ($term) {
                return ['id' => $term->term_id, 'name' => $term->name, 'slug' => $term->slug, 'taxonomy' => $term->taxonomy];
            }, $list);
        }
    }
    if ($terms) {
        $embedded['wp:term'] = $terms;
    }

    setup_postdata($GLOBALS['post'] = $post);
    $content = apply_filters('the_content', $source->post_content);
    wp_reset_postdata();

    return rest_ensure_response([
        'id' => $post->ID,
        'type' => $post->post_type,
        'status' => $post->post_status,
        'slug' => $slug,
        'link' => get_permalink($post),
        'date' => mysql_to_rfc3339($post->post_date),
        'modified' => mysql_to_rfc3339($source->post_modified),
        'title' => ['rendered' => get_the_title($source)],
        'content' => ['rendered' => $content],
        'excerpt' => ['rendered' => apply_filters('the_excerpt', $source->post_excerpt)],
        'featured_media' => (int) $thumbnail_id,
        'acf' => $acf ?: new stdClass(),
        '_embedded' => $embedded ?: new stdClass(),
    ]);
}
