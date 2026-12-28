<?php
/**
 * Plugin Name:       Blablagues – Blagues, images et vidéos drôles
 * Plugin URI:        https://www.blablagues.net/api.html
 * Description:       Show a random French joke, funny picture, video or odd news story from blablagues.net, with a block, a shortcode or a simple link.
 * Version:           1.0.0
 * Requires at least: 6.8
 * Requires PHP:      7.4
 * Author:            blablagues.net
 * Author URI:        https://www.blablagues.net/
 * License:           GPLv2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       blablagues
 *
 * @package Blablagues
 */

defined( 'ABSPATH' ) || exit;

define( 'BLABLAGUES_VERSION', '1.0.0' );
define( 'BLABLAGUES_FILE', __FILE__ );
define( 'BLABLAGUES_DIR', plugin_dir_path( __FILE__ ) );

require_once BLABLAGUES_DIR . 'includes/settings.php';
require_once BLABLAGUES_DIR . 'includes/render.php';

if ( is_admin() ) {
	require_once BLABLAGUES_DIR . 'includes/admin.php';
}
