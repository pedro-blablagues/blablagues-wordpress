<?php
/**
 * The card settings: names, accepted values, site-wide defaults.
 *
 * The names are those of the blablagues.net service (data-* attributes of its
 * script, parameters of its widget address), so that a value means the same
 * thing in the block, in the shortcode and in a pasted link.
 *
 * @package Blablagues
 */

defined( 'ABSPATH' ) || exit;

/**
 * Accepted settings, each with the pattern its value must match.
 *
 * Adult content (the "adu" setting of the service) is left out on purpose:
 * without it, the service never returns any.
 *
 * @return array<string,string>
 */
function blablagues_patterns() {
	return array(
		'rub'        => '/^[a-z,]{1,40}$/',
		'cat'        => '/^[a-z0-9+,_-]{1,400}$/',
		'cat_ex'     => '/^[a-z0-9+,_-]{1,400}$/',
		'day'        => '/^[0-9]{1,4}$/',
		'max_width'  => '/^[0-9]{1,4}$/',
		'max_height' => '/^[0-9]{1,4}$/',
		'bord'       => '/^[0-3]$/',
		'arrondi'    => '/^([0-9]|[12][0-9]|30)$/',
		'ombre'      => '/^(jaune|grise|non)$/',
		'fond'       => '/^([0-9a-f]{6}|transparent)$/',
		'texte'      => '/^[0-9a-f]{6}$/',
		'bordure'    => '/^[0-9a-f]{6}$/',
		'theme'      => '/^(clair|sombre)$/',
		'bouton'     => '/^(de|recycle|rire|fleches|texte|non)$/',
		'anim'       => '/^(carte|fondu|glisse|aucune)$/',
	);
}

/**
 * The settings that can be given a default value for the whole site.
 *
 * @return string[]
 */
function blablagues_look_keys() {
	return array( 'bord', 'arrondi', 'ombre', 'fond', 'texte', 'bordure', 'theme', 'bouton', 'anim' );
}

/**
 * Keep the known settings whose value is valid, drop everything else.
 *
 * @param mixed $source Raw settings.
 * @return array<string,string>
 */
function blablagues_clean( $source ) {
	$clean = array();
	if ( ! is_array( $source ) ) {
		return $clean;
	}
	foreach ( blablagues_patterns() as $key => $pattern ) {
		if ( ! isset( $source[ $key ] ) || ! is_scalar( $source[ $key ] ) ) {
			continue;
		}
		$value = strtolower( trim( (string) $source[ $key ] ) );
		if ( 'fond' === $key || 'texte' === $key || 'bordure' === $key ) {
			$value = ltrim( $value, '#' );
		}
		if ( 'rub' === $key || 'cat' === $key || 'cat_ex' === $key ) {
			// "a, b c" becomes "a,b+c": the service writes spaces as plus signs.
			$value = preg_replace( array( '/\s*,\s*/', '/\s+/' ), array( ',', '+' ), $value );
		}
		if ( '' !== $value && preg_match( $pattern, $value ) ) {
			$clean[ $key ] = $value;
		}
	}
	return $clean;
}

/**
 * Site-wide options.
 *
 * @return array{look:array<string,string>}
 */
function blablagues_options() {
	$saved = get_option( 'blablagues_options', array() );
	$saved = is_array( $saved ) ? $saved : array();
	$look  = isset( $saved['look'] ) ? blablagues_clean( $saved['look'] ) : array();
	// The button is on unless the site turns it off.
	$look += array( 'bouton' => 'de' );
	return array(
		'look' => array_intersect_key( $look, array_flip( blablagues_look_keys() ) ),
	);
}
