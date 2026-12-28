<?php
/**
 * What visitors get: block, shortcode and pasted link share one renderer.
 *
 * @package Blablagues
 */

defined( 'ABSPATH' ) || exit;

/**
 * Build the place of a card. The script of the plugin (block/card.js) asks
 * api.blablagues.net for a joke and draws it there.
 *
 * @param array $settings   Settings of this card.
 * @param bool  $with_looks Whether the site-wide look completes them.
 * @return string
 */
function blablagues_card( $settings, $with_looks = true ) {
	// Scripts do not run in feeds: print nothing rather than an empty shell.
	if ( is_feed() ) {
		return '';
	}

	$settings = blablagues_clean( $settings );
	if ( $with_looks ) {
		$settings += blablagues_options()['look'];
	}
	if ( isset( $settings['bouton'] ) && 'non' === $settings['bouton'] ) {
		unset( $settings['bouton'] );
	}

	wp_enqueue_script( 'blablagues-card' );

	$html = '<div data-blablagues="1"';
	foreach ( $settings as $key => $value ) {
		$html .= ' data-' . esc_attr( $key ) . '="' . esc_attr( $value ) . '"';
	}
	return $html . '></div>';
}

/**
 * Block.
 *
 * @param array $attributes Block attributes.
 * @return string
 */
function blablagues_render_block( $attributes ) {
	// "draw": the chosen sections, minus those with no category left.
	if ( ! empty( $attributes['draw'] ) ) {
		$attributes['rub'] = $attributes['draw'];
	}
	$card = blablagues_card( $attributes );
	return '' === $card ? '' : '<div ' . get_block_wrapper_attributes() . '>' . $card . '</div>';
}

/**
 * Shortcode: [blablague rub="blagues" bouton="de"].
 *
 * @param array|string $atts Shortcode attributes.
 * @return string
 */
function blablagues_shortcode( $atts ) {
	$card = blablagues_card( is_array( $atts ) ? $atts : array() );
	return '' === $card ? '' : '<div class="blablagues-shortcode">' . $card . '</div>';
}

/**
 * Pasted link: https://api.blablagues.net/widget?...
 *
 * WordPress already embeds it, in a sandboxed frame where videos cannot play.
 * Here it becomes the same card as the block. The link carries its own look,
 * chosen on blablagues.net, so the site-wide one is not applied.
 *
 * @param array  $matches Regex matches.
 * @param array  $attr    Embed attributes.
 * @param string $url     Pasted address.
 * @return string|false False hands the link back to the WordPress embed.
 */
function blablagues_embed( $matches, $attr, $url ) {
	$query = array();
	wp_parse_str( (string) wp_parse_url( $url, PHP_URL_QUERY ), $query );
	if ( is_feed() || ! empty( $query['adu'] ) ) {
		return false;
	}
	return '<div class="blablagues-embed">' . blablagues_card( $query, false ) . '</div>';
}

/**
 * Register everything.
 */
function blablagues_init() {
	wp_register_script(
		'blablagues-card',
		plugins_url( 'block/card.js', BLABLAGUES_FILE ),
		array(),
		// The date of the file: a replaced script is never served from a cache.
		BLABLAGUES_VERSION . '.' . filemtime( BLABLAGUES_DIR . 'block/card.js' ),
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);
	register_block_type( BLABLAGUES_DIR . 'block', array( 'render_callback' => 'blablagues_render_block' ) );

	$handle = generate_block_asset_handle( 'blablagues/blablague', 'editorScript' );
	wp_set_script_translations( $handle, 'blablagues' );
	wp_add_inline_script(
		$handle,
		'window.blablaguesLook = ' . wp_json_encode( (object) blablagues_options()['look'] ) . ';window.blablaguesIcon = ' . wp_json_encode( plugins_url( 'block/icon.png', BLABLAGUES_FILE ) . '?ver=' . BLABLAGUES_VERSION ) . ';',
		'before'
	);

	add_shortcode( 'blablague', 'blablagues_shortcode' );
	wp_embed_register_handler( 'blablagues', '#^https://api\.blablagues\.net/widget(\?.*)?$#i', 'blablagues_embed' );
}
add_action( 'init', 'blablagues_init' );
