<?php
/**
 * Block template for Delegate Notices — a title beside a list of dated notices
 * (bell icon, date, short message): undated notices first, then newest first.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$eyebrow = $attributes['eyebrow'] ?? '';
$title   = $attributes['title'] ?? '';
$items   = array_values(
	array_filter(
		(array) ( $attributes['items'] ?? array() ),
		static function ( $item ) {
			return ! empty( $item['message'] );
		}
	)
);

// Undated notices first, then the rest newest first. usort() isn't stable on older PHP, so ties keep their entered order via the index.
foreach ( $items as $position => $item ) {
	$items[ $position ]['_position'] = $position;
	$items[ $position ]['_time']     = ! empty( $item['date'] ) ? (int) strtotime( $item['date'] ) : PHP_INT_MAX;
}
usort(
	$items,
	static function ( $a, $b ) {
		return $b['_time'] <=> $a['_time'] ?: $a['_position'] <=> $b['_position'];
	}
);

// With no notices the block shows the "no notices" text instead of the list, if one is set.
$empty_text = trim( (string) ( $attributes['emptyText'] ?? '' ) );

if ( ! $title && ! $items && '' === $empty_text ) {
	return;
}

$bell = '<svg class="delegate-notices__bell" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';

// More than this many and the rest are tucked behind a "Show all" button (src/js/delegate-notices.js). Without JS they all show.
$limit    = 4;
$collapse = count( $items ) > $limit;
$list_id  = wp_unique_id( 'delegate-notices-' );

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'delegate-notices' ) );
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
					<h2 class="delegate-notices__title"><?php echo esc_html( $title ); ?></h2>
					<?php
				}
				?>
			</div>
			<?php
			if ( $items ) {
				?>
				<div class="col-12 col-lg-6 reveal" style="--reveal-delay: 0.12s">
					<ul class="delegate-notices__list" id="<?php echo esc_attr( $list_id ); ?>"<?php echo $collapse ? ' data-limit="' . (int) $limit . '"' : ''; ?>>
						<?php
						foreach ( $items as $item ) {
							$timestamp = ! empty( $item['date'] ) ? strtotime( $item['date'] ) : false;
							?>
							<li class="delegate-notices__item">
								<p class="delegate-notices__meta">
									<?php echo $bell; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
									<?php
									if ( $timestamp ) {
										?>
										<time datetime="<?php echo esc_attr( gmdate( 'Y-m-d', $timestamp ) ); ?>"><?php echo esc_html( gmdate( 'j M Y', $timestamp ) ); ?></time>
										<?php
									}
									?>
								</p>
								<p class="delegate-notices__message"><?php echo esc_html( $item['message'] ); ?></p>
							</li>
							<?php
						}
						?>
					</ul>
					<?php
					if ( $collapse ) {
						?>
						<button type="button" class="delegate-notices__toggle link-arrow" aria-expanded="false" aria-controls="<?php echo esc_attr( $list_id ); ?>" data-more="Show all <?php echo (int) count( $items ); ?> notices" data-less="Show fewer" hidden>
							<span>Show all <?php echo (int) count( $items ); ?> notices</span>
							<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
						</button>
						<?php
					}
					?>
				</div>
				<?php
			} elseif ( '' !== $empty_text ) {
				?>
				<div class="col-12 col-lg-6 reveal" style="--reveal-delay: 0.12s">
					<p class="delegate-notices__empty"><?php echo esc_html( $empty_text ); ?></p>
				</div>
				<?php
			}
			?>
		</div>
	</div>
</section>
