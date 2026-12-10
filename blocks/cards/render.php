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
// Columns from lg: 2, 3 (default) or 4. Only the icon style takes the choice; the numbered row is always three.
// Modal: each card shows only its icon and title with a "Read more" button; the content and link open in a dialog.
// Logo size: a wider, taller image area for organisation logos, stacked above the title.
$logos   = $use_icons && 'logo' === ( $attributes['iconSize'] ?? 'icon' );
// An icon is a one-colour mask in brand teal; in logo mode the image is shown as is, so colour logos stay in colour.
$icon_html = static function ( $url ) use ( $logos ) {
	// Root-relative so the mask isn't a cross-origin fetch on a second hostname.
	$url = wp_make_link_relative( $url );
	return $logos
		? '<img class="cards__logo" src="' . esc_url( $url ) . '" alt="" loading="lazy">'
		: '<span class="cards__icon" style="--icon-url: url(\'' . esc_url( $url ) . '\')" aria-hidden="true"></span>';
};
$modal   = $use_icons && ! empty( $attributes['modal'] );
$columns = ( $use_icons && in_array( $attributes['columns'] ?? '3', array( '2', '4' ), true ) ) ? $attributes['columns'] : '3';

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
		'class' => 'cards' . ( ! empty( $attributes['paddingTop'] ) ? ' cards--pt' : '' ) . ( ! empty( $attributes['paddingBottom'] ) ? ' cards--pb' : '' ) . ( '3' !== $columns ? ' cards--cols-' . $columns : '' ) . ( $logos ? ' cards--logos' : '' ),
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
					$has_modal  = $modal && $card_text;
					$dialog_id  = $has_modal ? wp_unique_id( 'cards-modal-' ) : '';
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
									echo $icon_html( $icon_url ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in $icon_html().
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
						if ( $has_modal ) {
							?>
							<div class="cards__body">
								<p class="block-link cards__more-wrap">
									<button type="button" class="link-arrow cards__more" data-dialog-target="<?php echo esc_attr( $dialog_id ); ?>">
										<?php esc_html_e( 'Read more', 'cb-istp2027' ); ?><span class="screen-reader-text"> <?php echo esc_html( sprintf( /* translators: %s: card title */ __( 'about %s', 'cb-istp2027' ), $card_title ) ); ?></span><?php echo cb_istp2027_link_arrow_icon(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
									</button>
								</p>
							</div>
							<dialog id="<?php echo esc_attr( $dialog_id ); ?>" class="person-modal cards-modal" aria-labelledby="<?php echo esc_attr( $dialog_id ); ?>-title">
								<button type="button" class="person-modal__close" data-dialog-close aria-label="<?php esc_attr_e( 'Close', 'cb-istp2027' ); ?>">
									<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
								</button>
								<div class="person-modal__inner">
									<div class="cards-modal__head">
										<?php
										if ( $icon_url ) {
											echo $icon_html( $icon_url ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in $icon_html().
										}
										?>
										<h2 class="person-modal__name" id="<?php echo esc_attr( $dialog_id ); ?>-title"><?php echo esc_html( $card_title ); ?></h2>
									</div>
									<div class="person-modal__bio"><?php echo do_shortcode( wpautop( wp_kses_post( $card_text ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- kses-filtered; shortcode output is trusted. ?></div>
									<?php
									if ( $card_link ) {
										echo $card_link; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in cb_istp2027_block_link().
									}
									?>
								</div>
							</dialog>
							<?php
						} elseif ( $card_text || $card_link ) {
							?>
							<div class="cards__body">
								<?php
								if ( $card_text ) {
									?>
									<div class="cards__text"><?php echo do_shortcode( wpautop( wp_kses_post( $card_text ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- kses-filtered; shortcode output is trusted. ?></div>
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
