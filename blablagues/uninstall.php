<?php
/**
 * Leave nothing behind.
 *
 * @package Blablagues
 */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

delete_option( 'blablagues_options' );
