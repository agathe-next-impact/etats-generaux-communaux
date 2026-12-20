<?php
/**
 * Plugin Name: EGC – Prévisualisation
 * Description: Fournit au site public (Next.js) le contenu non publié d'un article, d'une page ou d'un contenu personnalisé (titre, texte et champs ACF), pour le bouton « Prévisualiser ». Complète l'extension « Headless WordPress Preview », qui construit le lien.
 * Version: 1.1.0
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

/**
 * Bouton « Prévisualiser » : WordPress ne crée pas de sauvegarde automatique quand seuls des
 * champs ACF changent, et les valeurs saisies seraient perdues. On les enregistre donc à part,
 * sous l'identifiant ACF « egc_preview_{ID} » (table des options), le temps de la prévisualisation.
 */
function egc_preview_acf_id($post_id) {
    return 'egc_preview_' . (int) $post_id;
}

add_action('admin_init', function () {
    if (($_POST['wp-preview'] ?? '') !== 'dopreview' || empty($_POST['acf']) || !function_exists('acf_save_post')) {
        return;
    }
    $post_id = (int) ($_POST['post_ID'] ?? 0);
    if (!$post_id || !current_user_can('edit_post', $post_id)) {
        return;
    }
    if (!wp_verify_nonce($_POST['_wpnonce'] ?? '', 'update-post_' . $post_id)) {
        return;
    }
    egc_preview_clear($post_id);
    acf_save_post(egc_preview_acf_id($post_id), wp_unslash($_POST['acf']));
    update_option('egc_preview_time_' . $post_id, time(), false);
});

/** Supprime les valeurs de prévisualisation d'un contenu. */
function egc_preview_clear($post_id) {
    global $wpdb;
    $prefix = egc_preview_acf_id($post_id) . '_';
    $wpdb->query($wpdb->prepare(
        "DELETE FROM {$wpdb->options} WHERE option_name LIKE %s OR option_name LIKE %s",
        $wpdb->esc_like($prefix) . '%',
        $wpdb->esc_like('_' . $prefix) . '%'
    ));
    delete_option('egc_preview_time_' . $post_id);
}

// Enregistrement normal (publier, mettre à jour) : les valeurs de prévisualisation n'ont plus lieu d'être
add_action('save_post', function ($post_id) {
    if (wp_is_post_revision($post_id) || wp_is_post_autosave($post_id) || (($_POST['wp-preview'] ?? '') === 'dopreview')) {
        return;
    }
    if (get_option('egc_preview_time_' . $post_id)) {
        egc_preview_clear($post_id);
    }
});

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

    // Champs ACF : valeurs saisies au clic sur « Prévisualiser », sinon sauvegarde automatique, sinon contenu publié
    $acf = null;
    if (function_exists('get_fields')) {
        $preview_time = (int) get_option('egc_preview_time_' . $post->ID);
        if ($preview_time && $preview_time >= strtotime($post->post_modified_gmt . ' UTC')) {
            $acf = get_fields(egc_preview_acf_id($post->ID));
        }
        if (empty($acf) && $source->ID !== $post->ID) {
            $acf = get_fields($source->ID);
        }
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
