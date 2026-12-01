<?php
/**
 * Block template for Explore — a title and a grid of link cards (icon,
 * label, optional intro text, arrow). Each card is one link; the label is the link title.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$title = $attributes['title'] ?? '';
$level = 'h3' === ( $attributes['headingLevel'] ?? 'h2' ) ? 'h3' : 'h2';

if ( 'manual' === ( $attributes['source'] ?? 'auto' ) ) {
	$items = array_values(
		array_filter(
			(array) ( $attributes['items'] ?? array() ),
			static function ( $item ) {
				return ! empty( $item['linkText'] ) && ! empty( $item['link'] );
			}
		)
	);
} else {
	// Automatic, from the page hierarchy: a parent lists its children; a child
	// lists its parent, then its siblings, never itself.
	$items   = array();
	$current = get_post( get_the_ID() );

	if ( $current && 'page' === $current->post_type ) {
		$pages_of = static function ( $parent_id ) {
			return get_posts(
				array(
					'post_type'      => 'page',
					'post_status'    => 'publish',
					'post_parent'    => $parent_id,
					'posts_per_page' => -1,
					'orderby'        => array(
						'menu_order' => 'ASC',
						'title'      => 'ASC',
					),
				)
			);
		};

		$related = $pages_of( $current->ID );

		if ( ! $related && $current->post_parent ) {
			$parent  = get_post( $current->post_parent );
			$related = array_filter(
				$pages_of( $current->post_parent ),
				static function ( $page ) use ( $current ) {
					return $page->ID !== $current->ID;
				}
			);

			if ( $parent && 'publish' === $parent->post_status ) {
				array_unshift( $related, $parent );
			}
		}

		foreach ( $related as $page ) {
			$items[] = array(
				'linkText' => get_the_title( $page ),
				'link'     => get_permalink( $page ),
				'icon'     => (int) get_post_meta( $page->ID, 'cb_istp2027_icon', true ),
			);
		}
	}
}

if ( ! $title && ! $items ) {
	return;
}

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'explore' ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<?php
		if ( $title ) {
			?>
			<<?php echo esc_attr( $level ); ?> class="explore__title reveal"><?php echo esc_html( $title ); ?></<?php echo esc_attr( $level ); ?>>
			<?php
		}

		if ( $items ) {
			?>
			<ul class="explore__list">
				<?php
				foreach ( $items as $index => $item ) {
					$icon_id  = absint( $item['icon'] ?? 0 );
					$icon_url = $icon_id ? wp_get_attachment_url( $icon_id ) : '';
					$target   = ! empty( $item['linkTarget'] ) ? ' target="_blank" rel="noopener noreferrer"' : '';
					?>
					<li class="reveal" style="--reveal-delay: <?php echo esc_attr( min( $index % 3, 5 ) * 0.1 ); ?>s">
						<a class="explore__card" href="<?php echo esc_url( $item['link'] ); ?>"<?php echo $target; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static attributes. ?>>
							<?php
							if ( $icon_url ) {
								// Root-relative so the mask isn't a cross-origin fetch on a second hostname.
								?>
								<span class="explore__icon" aria-hidden="true"><span class="explore__glyph" style="--icon-url: url('<?php echo esc_url( wp_make_link_relative( $icon_url ) ); ?>')"></span></span>
								<?php
							}
							?>
							<span class="explore__text">
								<span class="explore__label"><?php echo esc_html( $item['linkText'] ); ?></span>
								<?php
								if ( ! empty( $item['intro'] ) ) {
									?>
									<span class="explore__intro"><?php echo esc_html( $item['intro'] ); ?></span>
									<?php
								}
								?>
							</span>
							<?php echo cb_istp2027_link_arrow_icon(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
						</a>
					</li>
					<?php
				}
				?>
			</ul>
			<?php
		}
		?>
	</div>
</section>
