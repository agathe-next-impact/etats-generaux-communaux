<?php
/**
 * Plugin Name: EGC – Blocs de page
 * Description: Confort d'édition des blocs de page (contenu flexible ACF « blocs ») : le titre de chaque bloc et son état masqué apparaissent dans l'en-tête du bloc, même replié.
 * Version: 1.0.0
 * Author: Next Impact
 * Requires PHP: 7.4
 */

if (!defined('ABSPATH')) {
    exit;
}

add_filter('acf/fields/flexible_content/layout_title/name=blocs', function ($title, $field, $layout, $i) {
    $label = '';
    foreach (array('titre', 'titre_encadre') as $name) {
        $value = get_sub_field($name);
        if (is_string($value) && trim($value) !== '') {
            $label = $value;
            break;
        }
    }
    if ($label !== '') {
        $title .= ' : <em>' . esc_html(wp_trim_words($label, 10, '…')) . '</em>';
    }
    // Case « Afficher » réglée sur Non (une case jamais enregistrée vaut « Oui »)
    if (get_sub_field('afficher') === false) {
        $title .= ' <span style="color:#b32d2e;font-weight:600">(masqué)</span>';
    }
    return $title;
}, 10, 4);
