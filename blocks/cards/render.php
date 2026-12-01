<?php
/**
 * Block template for Cards — a three-column row of outlined white cards, each
 * with a number or icon beside its title, a rule, then its content.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$title      = $attributes['title'] ?? '';
$level      = 'h3' === ( $attributes['headingLevel'] ?? 'h2' ) ? 'h3' : 'h2';
// Card titles sit one level under the block's title; with no block title they are the h2s themselves,
// so the heading outline never skips a level. Styling is by class, so they look the same.
$card_level = $title ? ( 'h3' === $level ? 'h4' : 'h3' ) : 'h2';
// Visual size of the title: its own choice, otherwise it follows the heading level.
$title_style = in_array( $attributes['titleStyle'] ?? '', array( 'h2', 'h3' ), true ) ? $attributes['titleStyle'] : $level;
$use_icons  = 'icons' === ( $attributes['cardStyle'] ?? 'numbers' );
$link_html  = cb_istp2027_block_link( $attributes );

$cards = array_values(
	array_filter(
		(array) ( $attributes['cards'] ?? array() ),
		static function ( $card ) {
			return ! empty( $card['title'] ) || ! empty( $card['content'] );
		}
	)
);

if ( ! $title && ! $cards && ! $link_html ) {
	return;
}

$wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => 'cards' . ( ! empty( $attributes['paddingTop'] ) ? ' cards--pt' : '' ) . ( ! empty( $attributes['paddingBottom'] ) ? ' cards--pb' : '' ),
	)
);
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<?php
		if ( $title ) {
			?>
			<<?php echo esc_attr( $level ); ?> class="cards__title <?php echo esc_attr( $title_style ); ?> reveal"><?php echo esc_html( $title ); ?></<?php echo esc_attr( $level ); ?>>
			<?php
		}

		if ( $cards ) {
			?>
			<ul class="cards__list">
				<?php
				foreach ( $cards as $index => $card ) {
					$icon_id    = absint( $card['icon'] ?? 0 );
					$icon_url   = ( $use_icons && $icon_id ) ? wp_get_attachment_url( $icon_id ) : '';
					$card_title = $card['title'] ?? '';
					$card_text  = $card['content'] ?? '';
					// Optional per-card text link (repeater `link` field: linkText, link, linkTarget).
					$card_link  = cb_istp2027_block_link(
						array(
							'linkText'   => $card['linkText'] ?? '',
							'linkUrl'    => $card['link'] ?? '',
							'linkTarget' => ! empty( $card['linkTarget'] ),
							'linkStyle'  => 'link',
						)
					);
					?>
					<li class="cards__card reveal" style="--reveal-delay: <?php echo esc_attr( min( $index % 3, 5 ) * 0.1 ); ?>s">
						<div class="cards__head">
							<?php
							if ( $use_icons ) {
								if ( $icon_url ) {
									// Root-relative so the mask isn't a cross-origin fetch on a second hostname.
									?>
									<span class="cards__icon" style="--icon-url: url('<?php echo esc_url( wp_make_link_relative( $icon_url ) ); ?>')" aria-hidden="true"></span>
									<?php
								}
							} else {
								?>
								<span class="cards__number" aria-hidden="true"><?php echo (int) ( $index + 1 ); ?></span>
								<?php
							}

							if ( $card_title ) {
								?>
								<<?php echo esc_attr( $card_level ); ?> class="cards__card-title"><?php echo esc_html( $card_title ); ?></<?php echo esc_attr( $card_level ); ?>>
								<?php
							}
							?>
						</div>
						<?php
						if ( $card_text || $card_link ) {
							?>
							<div class="cards__body">
								<?php
								if ( $card_text ) {
									?>
									<div class="cards__text"><?php echo wp_kses_post( wpautop( esc_html( $card_text ) ) ); ?></div>
									<?php
								}

								if ( $card_link ) {
									?>
									<div class="cards__card-link"><?php echo $card_link; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in cb_istp2027_block_link(). ?></div>
									<?php
								}
								?>
							</div>
							<?php
						}
						?>
					</li>
					<?php
				}
				?>
			</ul>
			<?php
		}

		if ( $link_html ) {
			?>
			<div class="cards__link reveal"><?php echo $link_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in cb_istp2027_block_link(). ?></div>
			<?php
		}
		?>
	</div>
</section>
