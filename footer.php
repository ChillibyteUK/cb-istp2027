</main>

<?php
$footer_logos = cb_istp2027_get_repeater_setting( 'footer_logos' );
$footer_email = cb_istp2027_get_setting( 'email' );

// Site-wide CTA (Site-Wide Settings → Footer). Same markup/CSS as the Landing CTA block.
// Not shown on the one-off landing page template.
$cta_title = cb_istp2027_get_setting( 'cta_title' );
$cta_text  = cb_istp2027_get_setting( 'cta_link_text' );
$cta_raw   = cb_istp2027_get_setting( 'cta_link_url' );
$cta_url   = $cta_raw ? ( preg_match( '#^(https?:)?//#', $cta_raw ) ? $cta_raw : home_url( '/' . ltrim( $cta_raw, '/' ) ) ) : '';
$cta_new   = (bool) cb_istp2027_get_setting( 'cta_new_tab' );

if ( ! is_page_template( 'template-landing.php' ) && ( $cta_title || ( $cta_text && $cta_url ) ) ) {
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
<footer id="footer">
	<div class="container">
		<?php
		wp_nav_menu(
			array(
				'theme_location' => 'footer',
				'menu_class'     => 'navbar-nav',
				'container'      => false,
				'fallback_cb'    => false,
			)
		);
		?>
		<div class="footer__inner">
			<ul class="footer__logos">
				<?php
				foreach ( $footer_logos as $footer_logo ) {
					$logo_id = absint( $footer_logo['logo'] ?? 0 );
					if ( ! $logo_id ) {
						continue;
					}
					?>
					<li>
						<?php
						echo wp_get_attachment_image(
							$logo_id,
							'medium',
							false,
							array( 'alt' => $footer_logo['name'] ?? '' )
						);
						?>
					</li>
					<?php
				}
				?>
			</ul>
			<div class="footer__meta">
				<?php
				if ( $footer_email ) {
					?>
					<a class="footer__email" href="mailto:<?php echo esc_attr( antispambot( $footer_email ) ); ?>">
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></svg>
						<?php echo esc_html( antispambot( $footer_email ) ); ?>
					</a>
					<?php
				}
				?>
				<ul class="footer__links">
					<?php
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
</footer>

<?php wp_footer(); ?>
</body>
</html>
