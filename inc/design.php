<?php
/**
 * Design variants — "classic" (the signed-off wireframe styling, the default)
 * and "refined" (css/refined.min.css on top, scoped under body.design-refined).
 *
 * The live choice is Site-Wide Settings → Design. For comparing the two, a
 * visitor can add ?design=classic or ?design=refined to any URL: that is
 * remembered in a session cookie for their browser (?design=default clears it).
 * The override only changes how pages look; such pages are kept out of caches
 * and out of search engines.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

/**
 * The cookie that remembers a ?design= override.
 *
 * @return string
 */
function cb_istp2027_design_cookie_name() {
	return 'cb_istp2027_design';
}

/**
 * Remember (or clear) a ?design= override. Front end only.
 *
 * @return void
 */
function cb_istp2027_design_capture_override() {
	if ( is_admin() || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || ! isset( $_GET['design'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display preference only.
		return;
	}

	$value = sanitize_key( wp_unslash( $_GET['design'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$name  = cb_istp2027_design_cookie_name();

	if ( in_array( $value, array( 'classic', 'refined' ), true ) ) {
		setcookie( $name, $value, 0, COOKIEPATH ? COOKIEPATH : '/', '', is_ssl(), true );
		$_COOKIE[ $name ] = $value;
	} elseif ( 'default' === $value ) {
		setcookie( $name, '', time() - DAY_IN_SECONDS, COOKIEPATH ? COOKIEPATH : '/', '', is_ssl(), true );
		unset( $_COOKIE[ $name ] );
	}
}
add_action( 'init', 'cb_istp2027_design_capture_override', 1 );

/**
 * The override in force for this visitor, or '' for none.
 *
 * @return string 'classic', 'refined' or ''.
 */
function cb_istp2027_design_override() {
	$name = cb_istp2027_design_cookie_name();
	$cookie = isset( $_COOKIE[ $name ] ) ? sanitize_key( wp_unslash( $_COOKIE[ $name ] ) ) : '';
	return in_array( $cookie, array( 'classic', 'refined' ), true ) ? $cookie : '';
}

/**
 * The design to render: 'classic' or 'refined'.
 *
 * @return string
 */
function cb_istp2027_design() {
	$override = cb_istp2027_design_override();
	if ( $override ) {
		return $override;
	}
	return 'refined' === cb_istp2027_get_setting( 'design' ) ? 'refined' : 'classic';
}

/**
 * Whether the refined design is showing.
 *
 * @return bool
 */
function cb_istp2027_is_refined() {
	return 'refined' === cb_istp2027_design();
}

/**
 * Body class, and keep override views out of caches and search engines.
 *
 * @param string[] $classes Body classes.
 * @return string[]
 */
function cb_istp2027_design_body_class( $classes ) {
	$classes[] = 'design-' . cb_istp2027_design();
	return $classes;
}
add_filter( 'body_class', 'cb_istp2027_design_body_class' );

/**
 * Overridden views: no caching, no indexing.
 *
 * @return void
 */
function cb_istp2027_design_override_headers() {
	if ( cb_istp2027_design_override() ) {
		if ( ! defined( 'DONOTCACHEPAGE' ) ) {
			define( 'DONOTCACHEPAGE', true );
		}
		nocache_headers();
		header( 'X-Robots-Tag: noindex, nofollow' );
	}
}
add_action( 'send_headers', 'cb_istp2027_design_override_headers' );

/**
 * The refined stylesheet, after the theme stylesheet.
 *
 * @return void
 */
function cb_istp2027_design_enqueue() {
	if ( ! cb_istp2027_is_refined() ) {
		return;
	}
	$rel = '/css/refined.min.css';
	$abs = get_stylesheet_directory() . $rel;
	if ( file_exists( $abs ) ) {
		wp_enqueue_style( 'cb-istp2027-refined', get_stylesheet_directory_uri() . $rel, array( 'cb-istp2027-theme' ), filemtime( $abs ) );
	}
}
add_action( 'wp_enqueue_scripts', 'cb_istp2027_design_enqueue', 20 );

/**
 * Optional Classic / Refined switch for presenting the two to a client
 * (Site-Wide Settings → Design). Plain links, so it works without JS.
 *
 * @return void
 */
function cb_istp2027_design_switcher() {
	if ( '1' !== (string) cb_istp2027_get_setting( 'design_switcher', '0' ) ) {
		return;
	}
	$current = cb_istp2027_design();
	?>
	<nav class="design-switcher" aria-label="<?php esc_attr_e( 'Design comparison', 'cb-istp2027' ); ?>">
		<span class="design-switcher__label"><?php esc_html_e( 'Design', 'cb-istp2027' ); ?></span>
		<?php
		foreach ( array( 'classic' => 'Classic', 'refined' => 'Refined' ) as $slug => $label ) {
			?>
			<a href="<?php echo esc_url( add_query_arg( 'design', $slug ) ); ?>"<?php echo $slug === $current ? ' aria-current="true"' : ''; ?>><?php echo esc_html( $label ); ?></a>
			<?php
		}
		?>
	</nav>
	<?php
}
add_action( 'wp_footer', 'cb_istp2027_design_switcher' );
