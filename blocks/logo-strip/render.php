<?php
/**
 * Block template for Logo Strip — the footer's partner logos, same order, in their colour versions on white.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$logos = cb_istp2027_footer_logos_html( 'logo-strip__list', true );

if ( ! $logos ) {
	return;
}

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'logo-strip' ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<?php echo $logos; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in cb_istp2027_footer_logos_html(). ?>
	</div>
</section>
