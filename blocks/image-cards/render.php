<?php
/**
 * Block template for Image Cards — outlined cards in two or three columns:
 * image, optional "meta · meta", title, optional subtitle, short intro.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$title   = $attributes['title'] ?? '';
$level   = 'h3' === ( $attributes['headingLevel'] ?? 'h2' ) ? 'h3' : 'h2';
// Card titles sit one level under the block's title; with no block title they are the h2s themselves.
$card_level = $title ? ( 'h3' === $level ? 'h4' : 'h3' ) : 'h2';
$columns    = '2' === ( $attributes['columns'] ?? '3' ) ? 2 : 3;

$cards = array_values(
	array_filter(
		(array) ( $attributes['cards'] ?? array() ),
		static function ( $card ) {
			return ! empty( $card['title'] ) || ! empty( $card['intro'] );
		}
	)
);

// With no cards the block shows the "nothing here yet" text instead of the grid, if one is set.
$empty_text = trim( (string) ( $attributes['emptyText'] ?? '' ) );

if ( ! $title && ! $cards && '' === $empty_text ) {
	return;
}

$wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => 'image-cards image-cards--' . $columns . ( ! empty( $attributes['paddingTop'] ) ? ' image-cards--pt' : '' ) . ( ! empty( $attributes['paddingBottom'] ) ? ' image-cards--pb' : '' ),
	)
);
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<?php
		if ( $title ) {
			?>
			<<?php echo esc_attr( $level ); ?> class="image-cards__title reveal"><?php echo esc_html( $title ); ?></<?php echo esc_attr( $level ); ?>>
			<?php
		}

		if ( $cards ) {
			?>
			<ul class="image-cards__list">
				<?php
				foreach ( $cards as $card ) {
					$image_id = absint( $card['image'] ?? 0 );
					$meta     = array_values( array_filter( array_map( 'trim', preg_split( '/\R/', (string) ( $card['meta'] ?? '' ) ) ) ) );
					$subtitle = trim( (string) ( $card['subtitle'] ?? '' ) );
					$intro    = trim( (string) ( $card['intro'] ?? '' ) );
					?>
					<li class="image-cards__card<?php echo $image_id ? '' : ' image-cards__card--no-image'; ?>">
						<?php
						if ( $image_id ) {
							?>
							<div class="image-cards__media"><?php echo wp_get_attachment_image( $image_id, 'medium_large', false, array( 'alt' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core output. ?></div>
							<?php
						}
						?>
						<div class="image-cards__body">
							<?php
							if ( $meta ) {
								?>
								<p class="image-cards__meta"><?php echo implode( '<span class="image-cards__dot" aria-hidden="true"></span>', array_map( 'esc_html', $meta ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?></p>
								<?php
							}
							if ( ! empty( $card['title'] ) ) {
								?>
								<<?php echo esc_attr( $card_level ); ?> class="image-cards__card-title"><?php echo esc_html( $card['title'] ); ?></<?php echo esc_attr( $card_level ); ?>>
								<?php
							}
							if ( $subtitle ) {
								?>
								<p class="image-cards__subtitle"><?php echo esc_html( $subtitle ); ?></p>
								<?php
							}
							if ( $intro ) {
								?>
								<p class="image-cards__intro"><?php echo esc_html( $intro ); ?></p>
								<?php
							}
							?>
						</div>
					</li>
					<?php
				}
				?>
			</ul>
			<?php
		} elseif ( '' !== $empty_text ) {
			?>
			<p class="image-cards__empty"><?php echo esc_html( $empty_text ); ?></p>
			<?php
		}
		?>
	</div>
</section>
