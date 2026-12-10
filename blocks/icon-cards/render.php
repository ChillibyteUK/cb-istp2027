<?php
/**
 * Block template for Icon Cards.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$title = $attributes['title'] ?? '';
$cards = array_values(
	array_filter(
		(array) ( $attributes['cards'] ?? array() ),
		static function ( $card ) {
			return ! empty( $card['title'] ) || ! empty( $card['content'] ) || ! empty( $card['icon'] );
		}
	)
);

if ( ! $title && ! $cards ) {
	return;
}

// Three to a row for 3, 5 or 6+ cards; two to a row for 1, 2 or 4.
$count     = count( $cards );
$per_row   = ( 0 === $count % 3 || $count >= 5 ) ? 3 : 2;
$col_class = 3 === $per_row ? 'col-12 col-lg-4' : 'col-12 col-md-6';

// Card titles are h3 under the block's h2 title; with no block title they are the page's
// h2s instead, so the heading outline never skips a level. Styling is by class, so they look the same.
$card_tag = $title ? 'h3' : 'h2';

// "above": icon stacked over the text in an outlined card (e.g. contact details); default "beside".
$above = 'above' === ( $attributes['cardLayout'] ?? 'beside' );

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'icon-cards' . ( $above ? ' icon-cards--above' : '' ) ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<?php
		if ( $title ) {
			?>
			<h2 class="icon-cards__title reveal"><?php echo esc_html( $title ); ?></h2>
			<?php
		}

		if ( $cards ) {
			?>
			<div class="row icon-cards__row">
				<?php
				foreach ( $cards as $index => $card ) {
					$icon_id    = absint( $card['icon'] ?? 0 );
					$card_title = $card['title'] ?? '';
					$card_text  = $card['content'] ?? '';
					?>
					<div class="<?php echo esc_attr( $col_class ); ?>">
						<div class="icon-cards__card reveal" style="--reveal-delay: <?php echo esc_attr( min( $index, 5 ) * 0.1 ); ?>s">
							<?php
							$icon_url = $icon_id ? wp_get_attachment_url( $icon_id ) : '';
							if ( $icon_url ) {
								// Root-relative so the mask isn't a cross-origin fetch on a second hostname.
								$icon_span = '<span class="icon-cards__icon" style="--icon-url: url(\'' . esc_url( wp_make_link_relative( $icon_url ) ) . '\')" aria-hidden="true"></span>';
								echo $above ? '<span class="icon-cards__icon-box" aria-hidden="true">' . $icon_span . '</span>' : $icon_span; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped above.
							}
							?>
							<div class="icon-cards__body">
								<?php
								if ( $card_title ) {
									?>
									<<?php echo esc_attr( $card_tag ); ?> class="icon-cards__card-title"><?php echo esc_html( $card_title ); ?></<?php echo esc_attr( $card_tag ); ?>>
									<?php
								}

								if ( $card_text ) {
									echo do_shortcode( wpautop( wp_kses_post( $card_text ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- kses-filtered; shortcode output is trusted.
								}

								// Optional per-card link (repeater `link` field: linkText, link, linkTarget).
								// An email or phone link is just the underlined address; any other URL gets the arrow.
								$link_text = $card['linkText'] ?? '';
								$link_url  = $card['link'] ?? '';
								if ( $link_text && $link_url ) {
									$is_contact = (bool) preg_match( '#^(mailto|tel):#i', $link_url );
									?>
									<p class="icon-cards__link"><a<?php echo $is_contact ? '' : ' class="link-arrow"'; ?> href="<?php echo esc_url( $link_url ); ?>"<?php echo ! empty( $card['linkTarget'] ) ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>><?php echo esc_html( $link_text ); ?><?php echo $is_contact ? '' : cb_istp2027_link_arrow_icon(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></a></p>
									<?php
								}
								?>
							</div>
						</div>
					</div>
					<?php
				}
				?>
			</div>
			<?php
		}
		?>
	</div>
</section>
