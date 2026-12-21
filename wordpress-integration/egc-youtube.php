<?php
/**
 * Plugin Name: EGC – Vidéos YouTube
 * Description: Liste complète des vidéos d'une chaîne YouTube pour la vidéothèque du site, via l'API YouTube Data v3. La clé API se saisit dans Réglages > Vidéos YouTube ; elle reste dans WordPress et n'est jamais transmise au site public. Sans clé, le site se contente des 15 dernières vidéos (flux public de YouTube).
 * Version: 1.0.0
 * Author: Next Impact
 * Requires PHP: 7.4
 */

if (!defined('ABSPATH')) {
    exit;
}

const EGC_YT_OPTION = 'egc_youtube_api_key';
const EGC_YT_MAX = 500;      // vidéos au plus par playlist
const EGC_YT_CACHE = 3600;   // mise en cache d'une liste (secondes)

/* ---------- Réglage : Réglages > Vidéos YouTube ---------- */

add_action('admin_init', function () {
    register_setting('egc_youtube', EGC_YT_OPTION, array(
        'type' => 'string',
        'sanitize_callback' => function ($value) {
            // Nouvelle clé : on vide le cache pour que la liste soit relue avec elle
            egc_yt_flush_cache();
            return sanitize_text_field((string) $value);
        },
        'show_in_rest' => false,
        'default' => '',
    ));
});

add_action('admin_menu', function () {
    add_options_page('Vidéos YouTube', 'Vidéos YouTube', 'manage_options', 'egc-youtube', 'egc_yt_settings_page');
});

function egc_yt_settings_page() {
    $key = (string) get_option(EGC_YT_OPTION, '');
    ?>
    <div class="wrap">
        <h1>Vidéos YouTube</h1>
        <p>Avec une clé API YouTube, la vidéothèque du site affiche <strong>toutes</strong> les vidéos de la chaîne.
            Sans clé, elle n'affiche que les 15 dernières (limite du flux public de YouTube).</p>
        <p>Créer la clé : <a href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" target="_blank" rel="noopener">Google Cloud</a>,
            activer « YouTube Data API v3 », puis Identifiants &gt; Créer une clé API, restreinte à cette seule API.
            Usage gratuit (quota quotidien largement suffisant).</p>
        <form method="post" action="options.php">
            <?php settings_fields('egc_youtube'); ?>
            <table class="form-table" role="presentation">
                <tr>
                    <th scope="row"><label for="egc_youtube_api_key">Clé API YouTube</label></th>
                    <td>
                        <input type="password" id="egc_youtube_api_key" name="<?php echo esc_attr(EGC_YT_OPTION); ?>"
                               value="<?php echo esc_attr($key); ?>" class="regular-text" autocomplete="off">
                        <p class="description">
                            <?php echo $key === '' ? 'Aucune clé : le site utilise le flux public (15 vidéos).' : 'Clé enregistrée : le site affiche toute la chaîne. Videz le champ pour revenir au flux public.'; ?>
                        </p>
                    </td>
                </tr>
            </table>
            <?php submit_button(); ?>
        </form>
    </div>
    <?php
}

function egc_yt_flush_cache() {
    global $wpdb;
    $wpdb->query("DELETE FROM {$wpdb->options} WHERE option_name LIKE '\\_transient\\_egc\\_yt\\_%' OR option_name LIKE '\\_transient\\_timeout\\_egc\\_yt\\_%'");
}

/* ---------- Endpoint : /wp-json/egc/v1/youtube-playlist?playlist=…&limit=… ---------- */

add_action('rest_api_init', function () {
    register_rest_route('egc/v1', '/youtube-playlist', array(
        'methods' => 'GET',
        'permission_callback' => '__return_true',
        'args' => array(
            'playlist' => array('required' => true, 'validate_callback' => function ($v) {
                return is_string($v) && preg_match('/^[\w-]{10,64}$/', $v);
            }),
            'limit' => array('default' => EGC_YT_MAX),
        ),
        'callback' => 'egc_yt_playlist',
    ));
});

function egc_yt_playlist(WP_REST_Request $request) {
    $key = trim((string) get_option(EGC_YT_OPTION, ''));
    // Pas de clé saisie : l'API n'est pas utilisée, le site lit le flux public
    if ($key === '') {
        return rest_ensure_response(array('enabled' => false, 'videos' => array()));
    }

    $playlist = $request->get_param('playlist');
    $limit = max(1, min(EGC_YT_MAX, (int) $request->get_param('limit')));
    $cache_key = 'egc_yt_' . md5($playlist);

    $videos = get_transient($cache_key);
    if (!is_array($videos)) {
        $videos = egc_yt_fetch($playlist, $key);
        if ($videos === null) {
            return rest_ensure_response(array('enabled' => true, 'error' => true, 'videos' => array()));
        }
        set_transient($cache_key, $videos, EGC_YT_CACHE);
    }

    return rest_ensure_response(array('enabled' => true, 'videos' => array_slice($videos, 0, $limit)));
}

/** Toute la playlist, page par page (1 unité de quota par page de 50). null en cas d'échec. */
function egc_yt_fetch($playlist, $key) {
    $videos = array();
    $token = '';
    do {
        $args = array(
            'part' => 'snippet',
            'playlistId' => $playlist,
            'maxResults' => 50,
            'fields' => 'nextPageToken,items(snippet(title,resourceId/videoId))',
            'key' => $key,
        );
        if ($token !== '') {
            $args['pageToken'] = $token;
        }
        $response = wp_remote_get(add_query_arg($args, 'https://www.googleapis.com/youtube/v3/playlistItems'), array('timeout' => 10));
        if (is_wp_error($response) || wp_remote_retrieve_response_code($response) !== 200) {
            return $videos ? $videos : null;
        }
        $data = json_decode(wp_remote_retrieve_body($response), true);
        foreach ((array) ($data['items'] ?? array()) as $item) {
            $id = $item['snippet']['resourceId']['videoId'] ?? '';
            $title = $item['snippet']['title'] ?? '';
            if (preg_match('/^[\w-]{11}$/', $id) && !in_array($title, array('Private video', 'Deleted video'), true)) {
                $videos[] = array('videoId' => $id, 'title' => $title);
            }
        }
        $token = (string) ($data['nextPageToken'] ?? '');
    } while ($token !== '' && count($videos) < EGC_YT_MAX);

    return $videos;
}
