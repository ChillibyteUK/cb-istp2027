<?php
/**
 * Block template for Latest News — the three most recent posts as cards
 * (image, category • date, title, optional excerpt) plus an "All news" button
 * to the posts page.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$title        = $attributes['title'] ?? '';
$level        = 'h3' === ( $attributes['headingLevel'] ?? 'h2' ) ? 'h3' : 'h2';
$show_excerpt = ! empty( $attributes['showExcerpt'] );

$news = new WP_Query(
	array(
		'post_type'           => 'post',
		'post_status'         => 'publish',
		'posts_per_page'      => 3,
		'ignore_sticky_posts' => true,
		'no_found_rows'       => true,
		'fields'              => 'all',
	)
);

if ( ! $news->have_posts() ) {
	wp_reset_postdata();
	return;
}

$posts_page = (int) get_option( 'page_for_posts' );
$all_news   = $posts_page ? get_permalink( $posts_page ) : '';

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'latest-news' ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<?php
		if ( $title ) {
			?>
			<<?php echo esc_attr( $level ); ?> class="latest-news__title reveal"><?php echo esc_html( $title ); ?></<?php echo esc_attr( $level ); ?>>
			<?php
		}
		?>
		<ul class="latest-news__list">
			<?php
			foreach ( $news->posts as $news_post ) {
				echo cb_istp2027_news_card( $news_post->ID, array( 'excerpt' => $show_excerpt ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in the helper.
			}
			?>
		</ul>
		<?php
		if ( $all_news ) {
			?>
			<div class="latest-news__link reveal">
				<p class="block-link"><a class="btn" href="<?php echo esc_url( $all_news ); ?>">All news</a></p>
			</div>
			<?php
		}
		?>
	</div>
</section>
