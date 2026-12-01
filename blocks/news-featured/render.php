<?php
/**
 * Block template for News Featured — the newest pinned (sticky) post as a wide card.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$featured_id = cb_istp2027_featured_news_id();
if ( ! $featured_id ) {
	return;
}

$title      = $attributes['title'] ?? '';
$level      = 'h3' === ( $attributes['headingLevel'] ?? 'h2' ) ? 'h3' : 'h2';
$post_item  = get_post( $featured_id );
$categories = get_the_category( $featured_id );
$category   = $categories ? $categories[0]->name : '';
$excerpt    = cb_istp2027_content_excerpt( $post_item, 40 );
$inner_tag  = 'h3' === $level ? 'h4' : 'h3';

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'news-featured' ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<?php
		if ( $title ) {
			?>
			<<?php echo esc_attr( $level ); ?> class="news-featured__title reveal"><?php echo esc_html( $title ); ?></<?php echo esc_attr( $level ); ?>>
			<?php
		} else {
			$inner_tag = $level;
		}
		?>
		<article class="news-featured__card reveal">
			<div class="news-featured__media">
				<?php
				if ( has_post_thumbnail( $featured_id ) ) {
					echo get_the_post_thumbnail( $featured_id, 'large', array( 'alt' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core output; the headline link names the card.
				}
				?>
			</div>
			<div class="news-featured__body">
				<p class="news-featured__meta">
					<?php
					if ( $category ) {
						?>
						<span><?php echo esc_html( $category ); ?></span>
						<span class="news-featured__dot" aria-hidden="true"></span>
						<?php
					}
					?>
					<time datetime="<?php echo esc_attr( get_the_date( 'c', $post_item ) ); ?>"><?php echo esc_html( get_the_date( 'j M Y', $post_item ) ); ?></time>
				</p>
				<<?php echo esc_attr( $inner_tag ); ?> class="news-featured__headline"><a href="<?php echo esc_url( get_permalink( $post_item ) ); ?>"><?php echo esc_html( get_the_title( $post_item ) ); ?></a></<?php echo esc_attr( $inner_tag ); ?>>
				<?php
				if ( $excerpt ) {
					?>
					<p class="news-featured__excerpt"><?php echo esc_html( $excerpt ); ?></p>
					<?php
				}
				?>
				<span class="news-featured__more link-arrow" aria-hidden="true">Read article<?php echo cb_istp2027_link_arrow_icon(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></span>
			</div>
		</article>
	</div>
</section>
