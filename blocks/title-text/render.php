<?php
/**
 * Block template for Title & Text.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$eyebrow   = $attributes['eyebrow'] ?? '';
$title     = $attributes['title'] ?? '';
$link_html = cb_istp2027_block_link( $attributes );

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'title-text' ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<div class="row">
			<div class="col-12 col-lg-6 reveal">
				<?php
				if ( $eyebrow ) {
					?>
					<p class="eyebrow"><?php echo esc_html( $eyebrow ); ?></p>
					<?php
				}

				if ( $title ) {
					?>
					<h2 class="title-text__title"><?php echo esc_html( $title ); ?></h2>
					<?php
				}
				?>
			</div>
			<div class="col-12 col-lg-6 title-text__body reveal" style="--reveal-delay: 0.12s">
				<?php
				if ( trim( $content ) ) {
					echo wp_kses_post( $content );
				}

				if ( $link_html ) {
					echo $link_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in cb_istp2027_block_link().
				}
				?>
			</div>
		</div>
	</div>
</section>
