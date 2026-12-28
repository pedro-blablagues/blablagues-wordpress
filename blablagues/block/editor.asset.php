<?php
/**
 * Dependencies of editor.js.
 *
 * @package Blablagues
 */

defined( 'ABSPATH' ) || exit;

return array(
	'dependencies' => array( 'blablagues-card', 'wp-block-editor', 'wp-blocks', 'wp-components', 'wp-element', 'wp-i18n' ),
	'version'      => '1.0.0.' . filemtime( __DIR__ . '/editor.js' ),
);
