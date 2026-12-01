<?php
/**
 * Header template.
 *
 * @package cb-istp2027
 */

?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<?php wp_head(); ?>
</head>

<body <?php body_class(); ?>>
<a class="skip-link" href="#main">Skip to content</a>
<?php wp_body_open(); ?>

<?php
// The delegate portal has its own header: signed out it's just the logo (login screen); signed in it has the portal menu.
$cb_istp2027_in_portal   = cb_istp2027_is_portal();
$cb_istp2027_portal_open = $cb_istp2027_in_portal && cb_istp2027_portal_authorised();
?>
<!-- HEADER-NAV:START -->
<header id="masthead">
	<nav class="navbar container" aria-label="Primary navigation">
		<a href="<?php echo esc_url( $cb_istp2027_in_portal ? get_permalink( cb_istp2027_portal_root_id() ) : home_url( '/' ) ); ?>" class="navbar-brand">
			<img src="<?php echo esc_url( add_query_arg( 'v', filemtime( get_theme_file_path( 'img/istp-logo.svg' ) ), get_theme_file_uri( 'img/istp-logo.svg' ) ) ); ?>" alt="<?php echo esc_attr( get_bloginfo( 'name' ) ); ?>" width="629" height="224">
			<?php
			if ( $cb_istp2027_in_portal ) {
				?>
				<span class="navbar-brand__area">Delegate area</span>
				<?php
			}
			?>
		</a>

		<?php
		if ( ! $cb_istp2027_in_portal || $cb_istp2027_portal_open ) {
			?>
			<button class="navbar-toggler" type="button" aria-expanded="false" aria-controls="primary-menu" aria-label="Toggle navigation">
				<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
					<path d="M2 5h16M2 10h16M2 15h16" />
				</svg>
			</button>

			<div class="navbar-collapse" id="primary-menu">
				<?php
				wp_nav_menu(
					array(
						'theme_location' => $cb_istp2027_in_portal ? 'portal' : 'primary',
						'menu_class'     => 'navbar-nav',
						'container'      => false,
						'fallback_cb'    => false,
						'walker'         => new CB_ISTP_2027_Nav_Walker(),
						'cb_portal_logout' => $cb_istp2027_in_portal,
					)
				);
				?>
			</div>
		<?php
		}
		?>
	</nav>
</header>
<!-- HEADER-NAV:END -->


<main id="main">
