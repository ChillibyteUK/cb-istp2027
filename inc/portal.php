<?php
/**
 * Delegate portal: everything under the "portal" page (/portal/) sits behind
 * one shared password (Site-Wide Settings → Portal), not user accounts.
 *
 * - The gate is by page hierarchy: the portal page and every descendant. A new
 *   portal page is protected automatically; nothing needs to be switched on.
 * - A correct password sets a signed, expiring cookie. Changing the password
 *   in settings signs everyone out.
 * - Not signed in, any portal URL shows the login form at that same URL.
 * - Logged-in WordPress users who can edit pages pass straight through, so
 *   editors can build and preview it.
 * - Portal pages are kept out of search engines, sitemaps, caches and the
 *   public REST API.
 *
 * Portal header/footer: header.php and footer.php branch on
 * cb_istp2027_is_portal(). Login form: portal-login.php.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

const CB_ISTP2027_PORTAL_COOKIE   = 'cb_istp2027_portal';
const CB_ISTP2027_PORTAL_ATTEMPTS = 5;   // Wrong passwords allowed…
const CB_ISTP2027_PORTAL_LOCKOUT  = 900; // …per this many seconds, per IP.

/**
 * The portal's root page ID (the page with the slug "portal"), or 0.
 *
 * @return int
 */
function cb_istp2027_portal_root_id() {
	static $id = null;
	if ( null === $id ) {
		$page = get_page_by_path( 'portal' );
		$id   = $page ? (int) $page->ID : 0;
	}

	return $id;
}

/**
 * Is a page (default: the current one) the portal root or one of its descendants?
 *
 * @param int|WP_Post|null $post Post or ID; defaults to the queried page.
 * @return bool
 */
function cb_istp2027_is_portal( $post = null ) {
	$root = cb_istp2027_portal_root_id();
	if ( ! $root ) {
		return false;
	}

	if ( null === $post ) {
		if ( ! is_page() ) {
			return false;
		}
		$post = get_queried_object_id();
	}

	$post = get_post( $post );
	if ( ! $post || 'page' !== $post->post_type ) {
		return false;
	}

	return (int) $post->ID === $root || in_array( $root, array_map( 'intval', get_post_ancestors( $post ) ), true );
}

/**
 * IDs of every portal page (root and descendants), any status.
 *
 * @return int[]
 */
function cb_istp2027_portal_page_ids() {
	$root = cb_istp2027_portal_root_id();
	if ( ! $root ) {
		return array();
	}

	$children = get_pages(
		array(
			'child_of'    => $root,
			'post_status' => array( 'publish', 'draft', 'pending', 'private', 'future' ),
		)
	);

	return array_merge( array( $root ), wp_list_pluck( $children, 'ID' ) );
}

/**
 * The shared password from Site-Wide Settings.
 *
 * @return string
 */
function cb_istp2027_portal_password() {
	return (string) cb_istp2027_get_setting( 'portal_password' );
}

/**
 * Signature for a cookie expiring at $expires. Tied to the current password,
 * so changing the password invalidates every existing session.
 *
 * @param int $expires Unix time.
 * @return string
 */
function cb_istp2027_portal_signature( $expires ) {
	return hash_hmac( 'sha256', $expires . '|' . cb_istp2027_portal_password(), wp_salt( 'auth' ) );
}

/**
 * Has this visitor unlocked the portal?
 *
 * @return bool
 */
function cb_istp2027_portal_authorised() {
	if ( current_user_can( 'edit_pages' ) ) {
		return true;
	}

	if ( '' === cb_istp2027_portal_password() || empty( $_COOKIE[ CB_ISTP2027_PORTAL_COOKIE ] ) ) {
		return false;
	}

	$parts = explode( '|', sanitize_text_field( wp_unslash( $_COOKIE[ CB_ISTP2027_PORTAL_COOKIE ] ) ) );
	if ( 2 !== count( $parts ) || ! ctype_digit( $parts[0] ) ) {
		return false;
	}

	return (int) $parts[0] > time() && hash_equals( cb_istp2027_portal_signature( (int) $parts[0] ), $parts[1] );
}

/**
 * Set or clear the portal cookie.
 *
 * @param bool $on True to sign in, false to sign out.
 * @return void
 */
function cb_istp2027_portal_set_cookie( $on ) {
	$days    = max( 1, (int) cb_istp2027_get_setting( 'portal_session_days', 7 ) );
	$expires = $on ? time() + $days * DAY_IN_SECONDS : time() - YEAR_IN_SECONDS;
	$value   = $on ? $expires . '|' . cb_istp2027_portal_signature( $expires ) : '';

	setcookie(
		CB_ISTP2027_PORTAL_COOKIE,
		$value,
		array(
			'expires'  => $expires,
			'path'     => COOKIEPATH,
			'domain'   => COOKIE_DOMAIN,
			'secure'   => is_ssl(),
			'httponly' => true,
			'samesite' => 'Lax',
		)
	);

	if ( $on ) {
		$_COOKIE[ CB_ISTP2027_PORTAL_COOKIE ] = $value;
	} else {
		unset( $_COOKIE[ CB_ISTP2027_PORTAL_COOKIE ] );
	}
}

/**
 * Transient key for the wrong-password counter of this visitor's IP.
 *
 * @return string
 */
function cb_istp2027_portal_attempt_key() {
	$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';

	return 'cb_portal_try_' . md5( $ip );
}

/**
 * Log-out URL (nonce-protected).
 *
 * @return string
 */
function cb_istp2027_portal_logout_url() {
	$root = cb_istp2027_portal_root_id();

	return add_query_arg(
		array(
			'cb_portal_logout' => '1',
			'_wpnonce'         => wp_create_nonce( 'cb_portal_logout' ),
		),
		$root ? get_permalink( $root ) : home_url( '/' )
	);
}

/**
 * Error message for the login form, set while handling a login attempt.
 *
 * @var string
 */
$GLOBALS['cb_istp2027_portal_error'] = '';

/**
 * Handle log-out and login attempts, and make portal pages uncacheable.
 * Runs before the template is chosen, so nothing portal-related is output first.
 *
 * @return void
 */
function cb_istp2027_portal_request() {
	if ( ! cb_istp2027_is_portal() ) {
		return;
	}

	// Portal pages must never be cached by page-cache plugins, proxies or the browser.
	if ( ! defined( 'DONOTCACHEPAGE' ) ) {
		define( 'DONOTCACHEPAGE', true );
	}
	nocache_headers();
	header( 'X-Robots-Tag: noindex, nofollow, noarchive', true );

	// Log out.
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- verified on the next line.
	if ( isset( $_GET['cb_portal_logout'] ) ) {
		if ( isset( $_GET['_wpnonce'] ) && wp_verify_nonce( sanitize_text_field( wp_unslash( $_GET['_wpnonce'] ) ), 'cb_portal_logout' ) ) {
			cb_istp2027_portal_set_cookie( false );
		}
		wp_safe_redirect( get_permalink( cb_istp2027_portal_root_id() ) );
		exit;
	}

	// Log in.
	if ( 'POST' === ( $_SERVER['REQUEST_METHOD'] ?? '' ) && isset( $_POST['cb_portal_password'] ) ) {
		$key      = cb_istp2027_portal_attempt_key();
		$attempts = (int) get_transient( $key );

		if ( ! isset( $_POST['cb_portal_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['cb_portal_nonce'] ) ), 'cb_portal_login' ) ) {
			$GLOBALS['cb_istp2027_portal_error'] = 'expired';
		} elseif ( $attempts >= CB_ISTP2027_PORTAL_ATTEMPTS ) {
			$GLOBALS['cb_istp2027_portal_error'] = 'locked';
		} elseif ( '' !== cb_istp2027_portal_password() && hash_equals( cb_istp2027_portal_password(), trim( wp_unslash( $_POST['cb_portal_password'] ) ) ) ) { // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- compared, never output.
			delete_transient( $key );
			cb_istp2027_portal_set_cookie( true );
			wp_safe_redirect( get_permalink( get_queried_object_id() ) );
			exit;
		} else {
			set_transient( $key, $attempts + 1, CB_ISTP2027_PORTAL_LOCKOUT );
			$GLOBALS['cb_istp2027_portal_error'] = 'wrong';
		}
	}
}
add_action( 'template_redirect', 'cb_istp2027_portal_request', 1 );

/**
 * Show the login form in place of any portal page until unlocked.
 *
 * @param string $template Template about to load.
 * @return string
 */
function cb_istp2027_portal_template( $template ) {
	if ( cb_istp2027_is_portal() && ! cb_istp2027_portal_authorised() ) {
		if ( ! empty( $GLOBALS['cb_istp2027_portal_error'] ) ) {
			status_header( 401 );
		}

		return get_theme_file_path( 'portal-login.php' );
	}

	return $template;
}
add_filter( 'template_include', 'cb_istp2027_portal_template', 99 );

/**
 * Body class for portal pages (portal-specific styling).
 *
 * @param string[] $classes Body classes.
 * @return string[]
 */
function cb_istp2027_portal_body_class( $classes ) {
	if ( cb_istp2027_is_portal() ) {
		$classes[] = 'is-portal';
	}

	return $classes;
}
add_filter( 'body_class', 'cb_istp2027_portal_body_class' );

/**
 * Keep portal pages out of search engines (WordPress's robots meta, and Yoast's).
 *
 * @param array $robots Robots directives.
 * @return array
 */
function cb_istp2027_portal_robots( $robots ) {
	if ( cb_istp2027_is_portal() ) {
		$robots = array(
			'noindex'   => true,
			'nofollow'  => true,
			'noarchive' => true,
		);
	}

	return $robots;
}
add_filter( 'wp_robots', 'cb_istp2027_portal_robots', 99 );
add_filter(
	'wpseo_robots_array',
	static function ( $robots ) {
		return cb_istp2027_is_portal() ? array_merge( (array) $robots, array( 'index' => 'noindex', 'follow' => 'nofollow' ) ) : $robots;
	}
);

/**
 * Keep portal pages out of the XML sitemaps (Yoast's and WordPress's).
 *
 * @param int[] $ids IDs excluded by Yoast.
 * @return int[]
 */
function cb_istp2027_portal_exclude_from_yoast_sitemap( $ids ) {
	return array_merge( (array) $ids, cb_istp2027_portal_page_ids() );
}
add_filter( 'wpseo_exclude_from_sitemap_by_post_ids', 'cb_istp2027_portal_exclude_from_yoast_sitemap' );

add_filter(
	'wp_sitemaps_posts_query_args',
	static function ( $args, $post_type ) {
		if ( 'page' === $post_type ) {
			$args['post__not_in'] = array_merge( (array) ( $args['post__not_in'] ?? array() ), cb_istp2027_portal_page_ids() );
		}

		return $args;
	},
	10,
	2
);

/**
 * Block the public REST API from handing out portal pages: collections skip
 * them, and a direct request for one is refused, unless unlocked.
 */
add_filter(
	'rest_page_query',
	static function ( $args ) {
		if ( ! cb_istp2027_portal_authorised() ) {
			$args['post__not_in'] = array_merge( (array) ( $args['post__not_in'] ?? array() ), cb_istp2027_portal_page_ids() );
		}

		return $args;
	}
);
add_filter(
	'rest_post_search_query',
	static function ( $args ) {
		if ( ! cb_istp2027_portal_authorised() ) {
			$args['post__not_in'] = array_merge( (array) ( $args['post__not_in'] ?? array() ), cb_istp2027_portal_page_ids() );
		}

		return $args;
	}
);
add_filter(
	'rest_pre_dispatch',
	static function ( $result, $server, $request ) {
		if ( null === $result && ! cb_istp2027_portal_authorised() && preg_match( '#^/wp/v2/pages/(\d+)#', $request->get_route(), $m ) && cb_istp2027_is_portal( (int) $m[1] ) ) {
			return new WP_Error( 'rest_forbidden', 'Sorry, you are not allowed to do that.', array( 'status' => 401 ) );
		}

		return $result;
	},
	10,
	3
);

/**
 * Add the Log-out button to the end of the portal menu in the header (wp_nav_menu arg cb_portal_logout).
 *
 * @param string   $items Menu items HTML.
 * @param stdClass $args  wp_nav_menu() args.
 * @return string
 */
function cb_istp2027_portal_menu_logout( $items, $args ) {
	if ( ! empty( $args->cb_portal_logout ) ) {
		$items .= '<li class="nav-item"><a class="btn btn-outline" href="' . esc_url( cb_istp2027_portal_logout_url() ) . '">'
			. '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>'
			. 'Log-out</a></li>';
	}

	return $items;
}
add_filter( 'wp_nav_menu_items', 'cb_istp2027_portal_menu_logout', 10, 2 );

/**
 * Don't let SEO plugin meta tags (descriptions, social cards, schema) carry
 * portal page text to people who haven't entered the password.
 */
foreach ( array( 'wpseo_metadesc', 'wpseo_opengraph_desc', 'wpseo_twitter_description' ) as $cb_istp2027_portal_hook ) {
	add_filter(
		$cb_istp2027_portal_hook,
		static function ( $value ) {
			return cb_istp2027_is_portal() && ! cb_istp2027_portal_authorised() ? '' : $value;
		}
	);
}
add_filter(
	'wpseo_json_ld_output',
	static function ( $output ) {
		return cb_istp2027_is_portal() && ! cb_istp2027_portal_authorised() ? false : $output;
	}
);

/**
 * The portal's Contact page as a footer link (joins the colophon stack in the
 * portal footer, ahead of the Site-Wide Settings links).
 *
 * @return array|null { title, url }, or null if there is no published portal/contact page.
 */
function cb_istp2027_portal_contact_link() {
	$page = get_page_by_path( 'portal/contact' );

	return $page && 'publish' === $page->post_status
		? array(
			'title' => get_the_title( $page ),
			'url'   => get_permalink( $page ),
		)
		: null;
}
