<?php
/**
 * Block template for Text & Media.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$title      = $attributes['title'] ?? '';
$link_html  = cb_istp2027_block_link( $attributes );
$image_id   = (int) ( $attributes['imageId'] ?? 0 );
$side       = 'left' === ( $attributes['imageSide'] ?? 'right' ) ? 'left' : 'right';
$middle     = 'middle' === ( $attributes['textAlign'] ?? 'top' );

$aspects = array( '3-2', '16-9', '4-3', '1-1', '4-5', 'native' );
$aspect  = in_array( $attributes['aspect'] ?? '3-2', $aspects, true ) ? $attributes['aspect'] : '3-2';

$has_content = (bool) trim( $content );

if ( ! $title && ! $has_content && ! $link_html && ! $image_id ) {
	return;
}

$wrapper_attributes = get_block_wrapper_attributes(
	array( 'class' => 'text-media text-media--image-' . $side . ( $middle ? ' text-media--align-middle' : '' ) . ( $image_id ? '' : ' text-media--no-image' ) )
);
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<div class="text-media__row">
			<div class="text-media__text reveal">
				<?php
				if ( $title ) {
					?>
					<h2 class="text-media__title"><?php echo esc_html( $title ); ?></h2>
					<?php
				}

				if ( $has_content ) {
					?>
					<div class="text-media__content"><?php echo wp_kses_post( $content ); ?></div>
					<?php
				}

				if ( $link_html ) {
					echo $link_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in cb_istp2027_block_link().
				}
				?>
			</div>
			<?php
			if ( $image_id ) {
				?>
				<div class="text-media__media text-media__media--<?php echo esc_attr( $aspect ); ?> reveal" style="--reveal-delay: 0.12s">
					<?php echo wp_get_attachment_image( $image_id, 'large', false, array( 'class' => 'text-media__img' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core output. ?>
				</div>
				<?php
			}
			?>
		</div>
	</div>
</section>
