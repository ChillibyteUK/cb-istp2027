<?php
/**
 * Delegate portal login — shown in place of any portal page until the shared
 * password has been entered (see inc/portal.php).
 *
 * @package cb-istp2027
 */

get_header();

$cb_istp2027_error  = $GLOBALS['cb_istp2027_portal_error'] ?? '';
$cb_istp2027_email  = cb_istp2027_get_setting( 'email' );
$cb_istp2027_notice = array(
	'wrong'   => 'That password is not correct.',
	'locked'  => 'Too many incorrect attempts. Please wait a few minutes and try again.',
	'expired' => 'Your session expired. Please try again.',
);
$cb_istp2027_contact = $cb_istp2027_email ? 'mailto:' . antispambot( $cb_istp2027_email ) : '';
?>
<section class="portal-login">
	<div class="container">
		<div class="portal-login__box">
			<a class="portal-login__back" href="<?php echo esc_url( home_url( '/' ) ); ?>">
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
				Back to ISTP 2027
			</a>
			<span class="portal-login__icon" aria-hidden="true">
				<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
			</span>
			<h1 class="portal-login__title">Delegate area</h1>
			<p class="portal-login__intro">Enter the shared password you received from your accreditation contact to see venue, accommodation, school visit and programme information.</p>
			<?php
			if ( $cb_istp2027_error && isset( $cb_istp2027_notice[ $cb_istp2027_error ] ) ) {
				?>
				<p class="portal-login__error" role="alert" id="portal-error">
					<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
					<span>
						<?php echo esc_html( $cb_istp2027_notice[ $cb_istp2027_error ] ); ?>
						<?php
						if ( 'wrong' === $cb_istp2027_error && $cb_istp2027_contact ) {
							?>
							If you don’t have the password, <a href="<?php echo esc_url( $cb_istp2027_contact ); ?>">contact the organisers</a>.
							<?php
						}
						?>
					</span>
				</p>
				<?php
			}
			?>
			<form class="portal-login__form" method="post" action="<?php echo esc_url( get_permalink( get_queried_object_id() ) ); ?>">
				<label for="portal-password">Password</label>
				<input id="portal-password" type="password" name="cb_portal_password" placeholder="Enter password" autocomplete="current-password" required<?php echo $cb_istp2027_error ? ' aria-describedby="portal-error" aria-invalid="true"' : ''; ?>>
				<?php wp_nonce_field( 'cb_portal_login', 'cb_portal_nonce' ); ?>
				<button type="submit" class="btn btn-primary">Enter</button>
			</form>
			<?php
			if ( $cb_istp2027_contact ) {
				?>
				<p class="portal-login__help">Don’t have the password? <a href="<?php echo esc_url( $cb_istp2027_contact ); ?>">Contact the organisers</a></p>
				<?php
			}
			?>
		</div>
	</div>
</section>
<?php
get_footer();
