<?php
/**
 * Block template for Vimeo Video — a responsive 16:9 Vimeo player, lazy-loaded,
 * Do Not Track on.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$embed = cb_istp2027_get_vimeo_embed_url( $attributes['url'] ?? '' );
if ( ! $embed ) {
	return;
}

// The helper builds an autoplay URL (for the dialog player); an in-page video shouldn't autoplay.
$embed   = str_replace( 'autoplay=1&', '', $embed );
$video   = $attributes['videoTitle'] ?? '';
$caption = $attributes['caption'] ?? '';

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'vimeo-video' ) );
?>
<figure <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="vimeo-video__frame">
		<iframe src="<?php echo esc_url( $embed ); ?>" title="<?php echo esc_attr( $video ? $video : 'Video' ); ?>" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen></iframe>
	</div>
	<?php
	if ( $caption ) {
		?>
		<figcaption><?php echo esc_html( $caption ); ?></figcaption>
		<?php
	}
	?>
</figure>
