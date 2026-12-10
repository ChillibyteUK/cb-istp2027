<?php
/**
 * Block template for Title, Text & Card — a title with text under it on the
 * left and one outlined card on the right (e.g. "Press enquiries" and the
 * "Press office" contact card).
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$title      = $attributes['title'] ?? '';
$card_title = $attributes['cardTitle'] ?? '';
$card_text  = $attributes['cardText'] ?? '';
$icon_id    = absint( $attributes['cardIcon'] ?? 0 );
$icon_url   = $icon_id ? wp_get_attachment_url( $icon_id ) : '';
$link_text  = $attributes['linkText'] ?? '';
$link_url   = $attributes['linkUrl'] ?? '';
$has_card   = $card_title || $card_text || $icon_url || ( $link_text && $link_url );
$has_text   = (bool) trim( $content );

if ( ! $title && ! $has_text && ! $has_card ) {
	return;
}

// The card's title is an h3 under the block's h2 title; with no block title it is the h2.
$card_tag = $title ? 'h3' : 'h2';

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'text-card' ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<div class="text-card__row">
			<div class="text-card__main reveal">
				<?php
				if ( $title ) {
					?>
					<h2 class="text-card__title"><?php echo esc_html( $title ); ?></h2>
					<?php
				}

				if ( $has_text ) {
					?>
					<div class="text-card__text"><?php echo wp_kses_post( $content ); ?></div>
					<?php
				}
				?>
			</div>
			<?php
			if ( $has_card ) {
				?>
				<div class="text-card__card reveal" style="--reveal-delay: 0.12s">
					<?php
					if ( $icon_url ) {
						// Root-relative so the mask isn't a cross-origin fetch on a second hostname.
						?>
						<span class="text-card__icon-box" aria-hidden="true"><span class="text-card__icon" style="--icon-url: url('<?php echo esc_url( wp_make_link_relative( $icon_url ) ); ?>')"></span></span>
						<?php
					}

					if ( $card_title ) {
						?>
						<<?php echo esc_attr( $card_tag ); ?> class="text-card__card-title"><?php echo esc_html( $card_title ); ?></<?php echo esc_attr( $card_tag ); ?>>
						<?php
					}

					if ( $card_text ) {
						?>
						<div class="text-card__card-text"><?php echo do_shortcode( wpautop( wp_kses_post( $card_text ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- kses-filtered; shortcode output is trusted. ?></div>
						<?php
					}

					if ( $link_text && $link_url ) {
						// An email or phone link is just the underlined address; any other URL gets the arrow.
						$is_contact = (bool) preg_match( '#^(mailto|tel):#i', $link_url );
						?>
						<p class="text-card__link"><a<?php echo $is_contact ? '' : ' class="link-arrow"'; ?> href="<?php echo esc_url( $link_url ); ?>"<?php echo ! empty( $attributes['linkTarget'] ) ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>><?php echo esc_html( $link_text ); ?><?php echo $is_contact ? '' : cb_istp2027_link_arrow_icon(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></a></p>
						<?php
					}
					?>
				</div>
				<?php
			}
			?>
		</div>
	</div>
</section>
