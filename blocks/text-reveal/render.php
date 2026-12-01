<?php
/**
 * Block template for Title & Text Reveal — Title & Text (50:50) with extra
 * content hidden under a "Read more" link that becomes "Show less" when open.
 * The hidden part is a bold lead-in and an icon list. Without JavaScript the
 * hidden part is simply shown and the toggle is not (see src/js/text-reveal.js).
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$badge       = $attributes['badge'] ?? '';
$badge_style = 'chip' === ( $attributes['badgeStyle'] ?? 'tag' ) ? 'chip' : 'tag';
$title       = $attributes['title'] ?? '';
$reveal_hd   = $attributes['revealTitle'] ?? '';
$items       = array_values( array_filter( array_map( 'trim', preg_split( '/\R/', $attributes['revealList'] ?? '' ) ) ) );
$more        = $attributes['moreLabel'] ?? '' ? $attributes['moreLabel'] : 'Read more';
$less        = $attributes['lessLabel'] ?? '' ? $attributes['lessLabel'] : 'Show less';
$has_reveal  = $reveal_hd || $items;
$panel_id    = 'text-reveal-' . wp_unique_id();

// List icons: inline, take the text colour. Question mark is the Figma FAQ icon.
$icons = array(
	'question' => '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M14.5 8C14.5 4.41255 11.5874 1.5 8 1.5C4.41255 1.5 1.5 4.41255 1.5 8C1.5 11.5874 4.41255 14.5 8 14.5C11.5874 14.5 14.5 11.5874 14.5 8V8M0 8C0 3.58468 3.58468 0 8 0C12.4153 0 16 3.58468 16 8C16 12.4153 12.4153 16 8 16C3.58468 16 0 12.4153 0 8V8M5.30625 5.16563C5.55312 4.46875 6.21563 4 6.95625 4H8.77812C9.86875 4 10.75 4.88438 10.75 5.97188C10.75 6.67813 10.3719 7.33125 9.75937 7.68437L8.75 8.2625C8.74375 8.66875 8.40938 9 8 9C7.58437 9 7.25 8.66562 7.25 8.25V7.82812C7.25 7.55937 7.39375 7.3125 7.62813 7.17812L9.0125 6.38438C9.15938 6.3 9.25 6.14375 9.25 5.975C9.25 5.7125 9.0375 5.50313 8.77812 5.50313H6.95625C6.85 5.50313 6.75625 5.56875 6.72188 5.66875L6.70937 5.70625C6.57188 6.09688 6.14062 6.3 5.75313 6.1625C5.36563 6.025 5.15938 5.59375 5.29688 5.20625L5.30937 5.16875L5.30625 5.16563M7 11C7 10.4481 7.44808 10 8 10C8.55192 10 9 10.4481 9 11C9 11.5519 8.55192 12 8 12C7.44808 12 7 11.5519 7 11V11"/></svg>',
	'bullet'   => '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="8" cy="8" r="3"/></svg>',
	'check'    => '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8.5 3.2 3.2L13 4.8"/></svg>',
);
$icon  = $icons[ $attributes['listIcon'] ?? 'question' ] ?? $icons['question'];

if ( ! $title && ! trim( $content ) && ! $has_reveal ) {
	return;
}

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'text-reveal' ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<div class="row">
			<div class="col-12 col-lg-6 reveal">
				<div class="text-reveal__heading text-reveal__heading--<?php echo esc_attr( $badge_style ); ?>">
					<?php
					if ( $badge ) {
						?>
						<span class="text-reveal__badge"><?php echo esc_html( $badge ); ?></span>
						<?php
					}

					if ( $title ) {
						?>
						<h2 class="text-reveal__title<?php echo 'chip' === $badge_style ? ' h3' : ''; ?>"><?php echo esc_html( $title ); ?></h2>
						<?php
					}
					?>
				</div>
			</div>
			<div class="col-12 col-lg-6 text-reveal__body reveal" style="--reveal-delay: 0.12s">
				<?php
				if ( trim( $content ) ) {
					?>
					<div class="text-reveal__content"><?php echo wp_kses_post( $content ); ?></div>
					<?php
				}

				if ( $has_reveal ) {
					?>
					<div class="text-reveal__panel" id="<?php echo esc_attr( $panel_id ); ?>">
						<?php
						if ( $reveal_hd ) {
							?>
							<p class="text-reveal__lead"><?php echo esc_html( $reveal_hd ); ?></p>
							<?php
						}

						if ( $items ) {
							?>
							<ul class="text-reveal__list">
								<?php
								foreach ( $items as $item ) {
									?>
									<li><?php echo $icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?><span><?php echo esc_html( $item ); ?></span></li>
									<?php
								}
								?>
							</ul>
							<?php
						}
						?>
					</div>
					<button type="button" class="text-reveal__toggle" aria-expanded="false" aria-controls="<?php echo esc_attr( $panel_id ); ?>" data-more="<?php echo esc_attr( $more ); ?>" data-less="<?php echo esc_attr( $less ); ?>">
						<span class="text-reveal__toggle-label"><?php echo esc_html( $more ); ?></span>
						<svg class="text-reveal__toggle-more" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
						<svg class="text-reveal__toggle-less" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>
					</button>
					<?php
				}
				?>
			</div>
		</div>
	</div>
</section>
