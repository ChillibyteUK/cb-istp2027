<?php
/**
 * Block template for Map — a title and an address beside a Google map (50:50).
 * Only a Google Maps embed link is accepted; anything else shows no map.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$title     = $attributes['title'] ?? '';
$address   = $attributes['address'] ?? '';
$map_title = trim( (string) ( $attributes['mapTitle'] ?? '' ) );

// The embed link, or the src of a pasted <iframe> snippet. Only Google's own embed address is allowed.
$embed = trim( (string) ( $attributes['embedUrl'] ?? '' ) );
if ( preg_match( '/src\s*=\s*["\']([^"\']+)["\']/i', $embed, $found ) ) {
	$embed = $found[1];
}
$embed = html_entity_decode( $embed, ENT_QUOTES );
$embed = 0 === strpos( $embed, 'https://www.google.com/maps/embed' ) ? esc_url( $embed ) : '';

if ( ! $title && ! $address && ! $embed ) {
	return;
}

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'map-block' ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<div class="row">
			<div class="col-12 col-lg-6 map-block__text reveal">
				<?php
				if ( $title ) {
					?>
					<h2 class="map-block__title"><?php echo esc_html( $title ); ?></h2>
					<?php
				}

				if ( $address ) {
					?>
					<address class="map-block__address"><?php echo wp_kses_post( $address ); ?></address>
					<?php
				}
				?>
			</div>
			<?php
			if ( $embed ) {
				?>
				<div class="col-12 col-lg-6 map-block__map reveal" style="--reveal-delay: 0.12s">
					<iframe src="<?php echo $embed; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- esc_url() above. ?>" title="<?php echo esc_attr( $map_title ? $map_title : ( $title ? $title : __( 'Map', 'cb-istp2027' ) ) ); ?>" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
				</div>
				<?php
			}
			?>
		</div>
	</div>
</section>
