<?php
/**
 * Settings > Blablagues, and the suggested privacy policy text.
 *
 * @package Blablagues
 */

defined( 'ABSPATH' ) || exit;

/**
 * Choices offered for each site-wide setting. An empty value means "as drawn
 * by blablagues.net".
 *
 * @return array<string,array{0:string,1:array<string,string>}>
 */
function blablagues_look_fields() {
	$colors = array(
		'ffffff' => __( 'White', 'blablagues' ),
		'fcf4bb' => __( 'Pale yellow', 'blablagues' ),
		'f4d400' => __( 'Blablagues yellow', 'blablagues' ),
		'f3f5f9' => __( 'Very light grey', 'blablagues' ),
		'e6e7eb' => __( 'Light grey', 'blablagues' ),
		'333333' => __( 'Charcoal', 'blablagues' ),
		'000000' => __( 'Black', 'blablagues' ),
		'280b4d' => __( 'Night purple', 'blablagues' ),
		'7c43bd' => __( 'Purple', 'blablagues' ),
		'5472d3' => __( 'Blue', 'blablagues' ),
		'e35183' => __( 'Pink', 'blablagues' ),
		'14ad84' => __( 'Green', 'blablagues' ),
	);
	return array(
		'fond'    => array(
			__( 'Background', 'blablagues' ),
			array( '' => __( 'White (default)', 'blablagues' ), 'transparent' => __( 'Transparent', 'blablagues' ) ) + $colors + array( 'custom' => __( 'Custom colour', 'blablagues' ) ),
		),
		'texte'   => array(
			__( 'Text colour', 'blablagues' ),
			array( '' => __( 'Automatic (default)', 'blablagues' ) ) + $colors + array( 'custom' => __( 'Custom colour', 'blablagues' ) ),
		),
		'bordure' => array(
			__( 'Border colour', 'blablagues' ),
			array( '' => __( 'Same as the text (default)', 'blablagues' ) ) + $colors + array( 'custom' => __( 'Custom colour', 'blablagues' ) ),
		),
		'theme'   => array(
			__( 'Theme behind the card', 'blablagues' ),
			array(
				''       => __( 'Detected (default)', 'blablagues' ),
				'clair'  => __( 'Light', 'blablagues' ),
				'sombre' => __( 'Dark', 'blablagues' ),
			),
		),
		'bord'    => array(
			__( 'Border', 'blablagues' ),
			array(
				''  => __( 'Thick (default)', 'blablagues' ),
				'1' => __( 'Thin', 'blablagues' ),
				'0' => __( 'None', 'blablagues' ),
			),
		),
		'arrondi' => array( __( 'Rounded corners (0 to 30 pixels, 14 by default)', 'blablagues' ), array() ),
		'ombre'   => array(
			__( 'Shadow', 'blablagues' ),
			array(
				''      => __( 'Yellow (default)', 'blablagues' ),
				'grise' => __( 'Grey', 'blablagues' ),
				'non'   => __( 'None', 'blablagues' ),
			),
		),
		'bouton'  => array(
			__( '“Une autre” button (another joke)', 'blablagues' ),
			array(
				'de'      => __( '🎲 Une autre (default)', 'blablagues' ),
				'recycle' => '♻️ Une autre',
				'rire'    => '😂 Une autre',
				'fleches' => '🔄 Une autre',
				'texte'   => 'Une autre',
				'non'     => __( 'No button', 'blablagues' ),
			),
		),
		'anim'    => array(
			__( 'Animation of the button', 'blablagues' ),
			array(
				''       => __( 'Playing card (default)', 'blablagues' ),
				'fondu'  => __( 'Fade', 'blablagues' ),
				'glisse' => __( 'Slide', 'blablagues' ),
				'aucune' => __( 'None', 'blablagues' ),
			),
		),
	);
}

/**
 * Clean the submitted options.
 *
 * @param mixed $input Submitted values.
 * @return array
 */
function blablagues_sanitize_options( $input ) {
	$input = is_array( $input ) ? $input : array();
	$look  = isset( $input['look'] ) && is_array( $input['look'] ) ? $input['look'] : array();
	foreach ( array( 'fond', 'texte', 'bordure' ) as $key ) {
		if ( isset( $look[ $key ] ) && 'custom' === $look[ $key ] ) {
			$look[ $key ] = isset( $look[ $key . '_custom' ] ) ? $look[ $key . '_custom' ] : '';
		}
	}
	return array(
		'look' => array_intersect_key( blablagues_clean( $look ), array_flip( blablagues_look_keys() ) ),
	);
}

/**
 * Register the option.
 */
function blablagues_admin_init() {
	register_setting(
		'blablagues',
		'blablagues_options',
		array(
			'type'              => 'array',
			'sanitize_callback' => 'blablagues_sanitize_options',
		)
	);

	$text  = '<p>' . __( 'This site shows jokes provided by blablagues.net. When a page contains one, your browser contacts api.blablagues.net and www.blablagues.net, which receive your IP address and your browser details, as with any website. The address of this site is counted in usage statistics; no visitor is identified in them. Videos are played by YouTube or another video host.', 'blablagues' ) . '</p>';
	$text .= '<p><a href="https://www.blablagues.net/mentions.html#confidentialite">' . __( 'Privacy policy of blablagues.net', 'blablagues' ) . '</a></p>';
	wp_add_privacy_policy_content( 'Blablagues', wp_kses_post( $text ) );
}
add_action( 'admin_init', 'blablagues_admin_init' );

/**
 * Menu entry.
 */
function blablagues_admin_menu() {
	add_options_page( 'Blablagues', 'Blablagues', 'manage_options', 'blablagues', 'blablagues_settings_page' );
}
add_action( 'admin_menu', 'blablagues_admin_menu' );

/**
 * Script of the settings page.
 *
 * @param string $hook Current screen.
 */
function blablagues_admin_scripts( $hook ) {
	if ( 'settings_page_blablagues' === $hook ) {
		wp_enqueue_script( 'blablagues-admin', plugins_url( 'includes/admin.js', BLABLAGUES_FILE ), array(), BLABLAGUES_VERSION, true );
	}
}
add_action( 'admin_enqueue_scripts', 'blablagues_admin_scripts' );

/**
 * "Settings" link in the plugin list.
 *
 * @param string[] $links Existing links.
 * @return string[]
 */
function blablagues_action_links( $links ) {
	array_unshift( $links, '<a href="' . esc_url( admin_url( 'options-general.php?page=blablagues' ) ) . '">' . esc_html__( 'Settings', 'blablagues' ) . '</a>' );
	return $links;
}
add_filter( 'plugin_action_links_' . plugin_basename( BLABLAGUES_FILE ), 'blablagues_action_links' );

/**
 * Settings page.
 */
function blablagues_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$options = blablagues_options();
	?>
	<div class="wrap">
		<h1>Blablagues</h1>
		<p><?php esc_html_e( 'To add a joke, open a post or a page and insert the “Blablagues” block. In a classic editor or a page builder, use the shortcode:', 'blablagues' ); ?> <code>[blablague]</code></p>
		<form action="options.php" method="post">
			<?php settings_fields( 'blablagues' ); ?>
			<h2><?php esc_html_e( 'Default look', 'blablagues' ); ?></h2>
			<p><?php esc_html_e( 'Applied to every block and shortcode that does not set its own look.', 'blablagues' ); ?></p>
			<table class="form-table" role="presentation">
			<?php
			foreach ( blablagues_look_fields() as $key => $field ) {
				list( $label, $choices ) = $field;
				$value  = isset( $options['look'][ $key ] ) ? $options['look'][ $key ] : '';
				$name   = 'blablagues_options[look][' . $key . ']';
				$custom = isset( $choices['custom'] ) && ! isset( $choices[ $value ] );
				echo '<tr><th scope="row"><label for="blablagues-' . esc_attr( $key ) . '">' . esc_html( $label ) . '</label></th><td>';
				if ( ! $choices ) {
					echo '<input type="number" min="0" max="30" class="small-text" id="blablagues-' . esc_attr( $key ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $value ) . '" placeholder="14">';
				} else {
					echo '<select id="blablagues-' . esc_attr( $key ) . '" name="' . esc_attr( $name ) . '">';
					foreach ( $choices as $choice => $text ) {
						$selected = $custom ? 'custom' === $choice : (string) $choice === $value;
						echo '<option value="' . esc_attr( $choice ) . '"' . selected( $selected, true, false ) . '>' . esc_html( $text ) . '</option>';
					}
					echo '</select>';
				}
				if ( isset( $choices['custom'] ) ) {
					echo ' <label class="blablagues-custom" data-for="' . esc_attr( 'blablagues-' . $key ) . '">' . esc_html__( 'Custom colour:', 'blablagues' ) . ' <input type="color" name="' . esc_attr( 'blablagues_options[look][' . $key . '_custom]' ) . '" value="#' . esc_attr( $custom ? $value : 'ffffff' ) . '"></label>';
				}
				echo '</td></tr>';
			}
			?>
			</table>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}
