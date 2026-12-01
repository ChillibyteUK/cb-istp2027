<?php
/**
 * Block editor tweaks. Standing per-theme convention for this user — not
 * covered by the lcp-blog-options plugin (which handles comments/tags/emoji
 * site-wide, but not this).
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

/**
 * Load the theme's actual compiled stylesheet into the block editor iframe
 * (fonts, colours, every block's real CSS — full parity with the frontend,
 * not a hand-picked subset), plus a small editor-only stylesheet on top
 * that contains top-level blocks to a page-width column instead of
 * full-bleed. add_editor_style() accepts an array — order matters, since
 * css/editor.css references var(--container-max-width), which only
 * resolves because theme.min.css's :root block loads first in the same
 * iframe document. Relies on the 'editor-styles' support already added in
 * inc/setup.php.
 *
 * @return void
 */
function cb_istp2027_add_editor_styles() {
	add_editor_style( array( 'css/theme.min.css', 'css/editor.min.css' ) );
}
add_action( 'after_setup_theme', 'cb_istp2027_add_editor_styles' );

/**
 * Disable the block editor's fullscreen mode by default.
 *
 * @return void
 */
// phpcs:disable
function cb_istp2027_disable_editor_fullscreen_by_default() {
	$script = "jQuery( window ).load(function() { const isFullscreenMode = wp.data.select( 'core/edit-post' ).isFeatureActive( 'fullscreenMode' ); if ( isFullscreenMode ) { wp.data.dispatch( 'core/edit-post' ).toggleFeature( 'fullscreenMode' ); } });";
	wp_add_inline_script( 'wp-blocks', $script );
}
add_action( 'enqueue_block_editor_assets', 'cb_istp2027_disable_editor_fullscreen_by_default' );
// phpcs:enable

/**
 * Suppress the "Welcome to the editor" guide and the pre-publish checks
 * panel (the extra confirmation sidebar shown when you press Publish).
 *
 * Both are per-user preferences stored by core, so this sets them through
 * the preferences/editor stores on every editor load; the user can't
 * switch them back on while the theme is active.
 *
 * @return void
 */
function cb_istp2027_suppress_editor_nags() {
	$script = "wp.domReady( function () {
		wp.data.dispatch( 'core/preferences' ).set( 'core/edit-post', 'welcomeGuide', false );
		wp.data.dispatch( 'core/preferences' ).set( 'core/edit-post', 'welcomeGuideTemplate', false );
		wp.data.dispatch( 'core/editor' ).disablePublishSidebar();
	} );";
	wp_add_inline_script( 'wp-edit-post', $script );
}
add_action( 'enqueue_block_editor_assets', 'cb_istp2027_suppress_editor_nags' );

/**
 * Disable the block inserter's extra Media/Openverse panel.
 *
 * This theme keeps the editor pared back and does not use WordPress's stock
 * remote media suggestions.
 *
 * @param array $settings Block editor settings.
 * @return array
 */
function cb_istp2027_disable_openverse_media_category( $settings ) {
	$settings['enableOpenverseMediaCategory'] = false;

	return $settings;
}
add_filter( 'block_editor_settings_all', 'cb_istp2027_disable_openverse_media_category' );

/**
 * Remove the block directory upsell from the inserter.
 *
 * This keeps clients out of WordPress's install-more-blocks prompt.
 *
 * @return void
 */
function cb_istp2027_disable_block_directory_inserter() {
	remove_action( 'enqueue_block_editor_assets', 'wp_enqueue_editor_block_directory_assets' );
}
add_action( 'after_setup_theme', 'cb_istp2027_disable_block_directory_inserter' );

/**
 * Enqueue the "Lede" RichText format — a components-popover toolbar
 * button (same selection popover as Bold/Italic/Link), not a block
 * attribute. A block-level Font Size control can't give just the first
 * paragraph of a RichText field its own size, only the whole field.
 * Registered globally (not per-block) since it's a RichText-wide utility,
 * matching every other custom format WordPress ships (bold/italic/etc are
 * global too).
 *
 * Not auto-registered by inc/blocks.php's blocks/*\/block.json glob (this
 * folder has no block.json — it's a format, not a block), so it needs its
 * own explicit enqueue here.
 *
 * @return void
 */
function cb_istp2027_enqueue_lede_format() {
	$asset_file = CB_ISTP2027_DIR . '/blocks/_editor-formats/build/index.asset.php';

	if ( ! file_exists( $asset_file ) ) {
		return;
	}

	$asset = require $asset_file;

	wp_enqueue_script(
		'cb-istp2027-editor-formats',
		get_template_directory_uri() . '/blocks/_editor-formats/build/index.js',
		$asset['dependencies'],
		$asset['version'],
		true
	);
}
add_action( 'enqueue_block_editor_assets', 'cb_istp2027_enqueue_lede_format' );

/**
 * Give the editor's stylesheet base URLs a full origin.
 *
 * The block editor rewrites every url() in the theme's editor styles (the
 * @font-face rules in css/theme.min.css) against each stylesheet's baseURL
 * using `new URL()`, which throws on a root-relative base such as
 * "/wp-content/themes/…/theme.min.css". When it throws, the *whole*
 * stylesheet is silently dropped from the editor.
 *
 * Theme URLs are deliberately root-relative on the Azure deployment, which
 * is reached on more than one hostname (the editing host and the public
 * one). So the origin added here is the host serving *this* request, not
 * the one in the siteurl option — fonts then load same-origin from whichever
 * host the editor is open on. Falls back to the admin URL's origin if the
 * Host header is missing or malformed.
 *
 * @param array $settings Block editor settings.
 * @return array
 */
function cb_istp2027_absolute_editor_style_base_urls( $settings ) {
	if ( empty( $settings['styles'] ) || ! is_array( $settings['styles'] ) ) {
		return $settings;
	}

	$admin  = wp_parse_url( admin_url() );
	$host   = isset( $_SERVER['HTTP_HOST'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_HOST'] ) ) : '';
	$origin = preg_match( '/^[a-z0-9.\-]+(:\d+)?$/i', $host )
		? $admin['scheme'] . '://' . $host
		: $admin['scheme'] . '://' . $admin['host'] . ( isset( $admin['port'] ) ? ':' . $admin['port'] : '' );

	foreach ( $settings['styles'] as $index => $style ) {
		if ( isset( $style['baseURL'] ) && 0 === strpos( $style['baseURL'], '/' ) && 0 !== strpos( $style['baseURL'], '//' ) ) {
			$settings['styles'][ $index ]['baseURL'] = $origin . $style['baseURL'];
		}
	}

	return $settings;
}
add_filter( 'block_editor_settings_all', 'cb_istp2027_absolute_editor_style_base_urls' );

/**
 * Page icon: an optional icon per page (page meta cb_istp2027_icon, an
 * attachment ID), edited in the "Page icon" panel of the page editor
 * (blocks/_editor-page-icon) and shown by the Explore block's automatic mode.
 * Pages need custom-fields support for their meta to reach the block editor.
 *
 * @return void
 */
function cb_istp2027_register_page_icon_meta() {
	add_post_type_support( 'page', 'custom-fields' );

	register_post_meta(
		'page',
		'cb_istp2027_icon',
		array(
			'type'              => 'integer',
			'single'            => true,
			'default'           => 0,
			'show_in_rest'      => true,
			'sanitize_callback' => 'absint',
			'auth_callback'     => static function () {
				return current_user_can( 'edit_pages' );
			},
		)
	);
}
add_action( 'init', 'cb_istp2027_register_page_icon_meta' );

/**
 * Enqueue the Page icon panel in the block editor.
 *
 * @return void
 */
function cb_istp2027_enqueue_page_icon_panel() {
	$asset_file = CB_ISTP2027_DIR . '/blocks/_editor-page-icon/build/index.asset.php';

	if ( ! file_exists( $asset_file ) ) {
		return;
	}

	$asset = require $asset_file;

	wp_enqueue_script(
		'cb-istp2027-editor-page-icon',
		get_template_directory_uri() . '/blocks/_editor-page-icon/build/index.js',
		$asset['dependencies'],
		$asset['version'],
		true
	);
}
add_action( 'enqueue_block_editor_assets', 'cb_istp2027_enqueue_page_icon_panel' );

