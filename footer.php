
<?php
// Site-wide CTA (Site-Wide Settings → Footer). Same markup/CSS as the Landing CTA block.
// Not shown on the one-off landing page template, nor on a page that already has its own CTA block.
$cta_title = cb_istp2027_get_setting( 'cta_title' );
$cta_text  = cb_istp2027_get_setting( 'cta_link_text' );
$cta_raw   = cb_istp2027_get_setting( 'cta_link_url' );
$cta_url   = $cta_raw ? ( preg_match( '#^(https?:)?//#', $cta_raw ) ? $cta_raw : home_url( '/' . ltrim( $cta_raw, '/' ) ) ) : '';
$cta_new   = (bool) cb_istp2027_get_setting( 'cta_new_tab' );

// The page whose blocks are on screen: the queried page, or the posts page (which renders its own blocks).
$cta_source_id = is_home() ? (int) get_option( 'page_for_posts' ) : ( is_singular() ? get_queried_object_id() : 0 );
$page_has_cta  = $cta_source_id && has_block( 'cb-istp2027/landing-cta', $cta_source_id );

if ( ! cb_istp2027_is_portal() && ! is_page_template( 'template-landing.php' ) && ! $page_has_cta && ( $cta_title || ( $cta_text && $cta_url ) ) ) {
	?>
<section class="cta cta--site has-teal-background-color">
	<div class="container">
		<div class="cta__inner">
			<?php
			if ( $cta_title ) {
				?>
				<h2 class="cta__title"><?php echo esc_html( $cta_title ); ?></h2>
				<?php
			}

			if ( $cta_text && $cta_url ) {
				?>
				<a class="btn btn-primary" href="<?php echo esc_url( $cta_url ); ?>"<?php echo $cta_new ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>><?php echo cb_istp2027_is_external_url( $cta_url ) ? cb_istp2027_external_link_icon() : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?><?php echo esc_html( $cta_text ); ?></a>
				<?php
			}
			?>
		</div>
	</div>
</section>
	<?php
}
?>
<?php
// Delegate portal pages use their own footer menus and add the portal Contact page to the colophon stack.
// Signed out (the login screen) only the colophon shows.
$in_portal      = cb_istp2027_is_portal();
$menu_prefix    = $in_portal ? 'portal-footer' : 'footer';
$show_menus     = ! $in_portal || cb_istp2027_portal_authorised();
$portal_contact = $in_portal ? cb_istp2027_portal_contact_link() : null;
?>
</main>

<footer id="footer">
	<div class="container">
		<div class="footer__inner">
			<?php
			echo cb_istp2027_footer_logos_html( 'footer__logos' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in the helper.
			?>
			<div class="footer__meta">
				<?php
				if ( $show_menus ) {
					foreach ( array( 1, 2 ) as $menu_number ) {
						wp_nav_menu(
							array(
								'theme_location' => $menu_prefix . '-' . $menu_number,
								'container'      => false,
								'menu_class'     => 'footer__nav',
								'items_wrap'     => '<ul class="%2$s">%3$s</ul>',
								'depth'          => 1,
								'fallback_cb'    => false,
							)
						);
					}
				}

				// Third column: the colophon, from Site-Wide Settings (plus the portal Contact page in the portal).
				?>
				<div class="footer__colophon">
					<ul class="footer__links">
						<?php
						if ( $portal_contact ) {
							?>
							<li><a href="<?php echo esc_url( $portal_contact['url'] ); ?>"><?php echo esc_html( $portal_contact['title'] ); ?></a></li>
							<?php
						}

						$footer_links = cb_istp2027_get_repeater_setting( 'footer_links' );
						if ( ! $footer_links ) {
							$footer_links = array(
								array(
									'label' => 'Cookies',
									'url'   => '/cookie-policy/',
								),
							);
						}
						foreach ( $footer_links as $footer_link ) {
							$footer_file = ! empty( $footer_link['file'] ) ? wp_get_attachment_url( absint( $footer_link['file'] ) ) : '';
							$footer_raw  = $footer_file ? $footer_file : ( $footer_link['url'] ?? '' );
							if ( empty( $footer_link['label'] ) || empty( $footer_raw ) ) {
								continue;
							}
							$footer_new = ! empty( $footer_link['new_tab'] );
							$footer_url = preg_match( '#^(https?:)?//#', $footer_raw ) ? $footer_raw : home_url( '/' . ltrim( $footer_raw, '/' ) );
							?>
							<li><a href="<?php echo esc_url( $footer_url ); ?>"<?php echo $footer_new ? ' target="_blank" rel="noopener"' : ''; ?>><?php echo esc_html( $footer_link['label'] ); ?></a></li>
							<?php
						}
						?>
					</ul>
				</div>
			</div>
		</div>
	</div>
</footer>

<?php wp_footer(); ?>
</body>
</html>
