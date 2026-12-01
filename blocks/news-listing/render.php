<?php
/**
 * Block template for News Listing — category filter pills, a grid of news cards
 * and numbered pagination. Filters and pages are real links (?news_cat=, ?news_page=)
 * so it works without JavaScript; src/js/news-listing.js upgrades them to Ajax.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$title        = $attributes['title'] ?? '';
$level        = 'h3' === ( $attributes['headingLevel'] ?? 'h2' ) ? 'h3' : 'h2';
$filter_label = $attributes['filterLabel'] ?? '';
$per_page     = max( 1, min( 24, (int) ( $attributes['perPage'] ?? 6 ) ) );
$show_excerpt = ! empty( $attributes['showExcerpt'] );
$empty_title  = $attributes['emptyTitle'] ?? '';
$empty_text   = $attributes['emptyText'] ?? '';

// The page this block is on (the posts page, or any page).
$page_id  = get_queried_object_id();
$base_url = $page_id ? get_permalink( $page_id ) : home_url( '/' );

// A Featured block on the same page shows the pinned post, so leave it out of the list.
$exclude = ( $page_id && has_block( 'cb-istp2027/news-featured', $page_id ) ) ? cb_istp2027_featured_news_id() : 0;

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'news-listing' ) );

$total = ( new WP_Query(
	array(
		'post_type'           => 'post',
		'post_status'         => 'publish',
		'posts_per_page'      => 1,
		'fields'              => 'ids',
		'no_found_rows'       => true,
		'ignore_sticky_posts' => true,
		'post__not_in'        => $exclude ? array( $exclude ) : array(),
	)
) )->posts;

// Nothing to list: the banner-style notice.
if ( ! $total ) {
	if ( $exclude ) {
		return; // Only the featured post exists; it is already on the page.
	}
	?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<div class="news-listing__empty reveal">
			<div>
				<?php
				if ( $empty_title ) {
					?>
					<p class="news-listing__empty-title"><strong><?php echo esc_html( $empty_title ); ?></strong></p>
					<?php
				}
				if ( $empty_text ) {
					?>
					<p><?php echo esc_html( $empty_text ); ?></p>
					<?php
				}
				?>
			</div>
		</div>
	</div>
</section>
	<?php
	return;
}

// phpcs:disable WordPress.Security.NonceVerification.Recommended -- public, read-only filter state.
$current_cat  = isset( $_GET['news_cat'] ) ? sanitize_title( wp_unslash( $_GET['news_cat'] ) ) : '';
$current_page = isset( $_GET['news_page'] ) ? absint( $_GET['news_page'] ) : 1;
// phpcs:enable

$results    = cb_istp2027_news_results(
	array(
		'category' => $current_cat,
		'page'     => $current_page,
		'per_page' => $per_page,
		'exclude'  => $exclude,
		'base'     => $base_url,
		'excerpt'  => $show_excerpt,
	)
);
$categories = cb_istp2027_news_categories();
$active_cat = $current_cat;
if ( $active_cat && ! in_array( $active_cat, wp_list_pluck( $categories, 'slug' ), true ) ) {
	$active_cat = '';
}
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container" data-news-listing
		data-endpoint="<?php echo esc_url( rest_url( 'cb-istp2027/v1/news' ) ); ?>"
		data-base="<?php echo esc_url( $base_url ); ?>"
		data-per-page="<?php echo (int) $per_page; ?>"
		data-exclude="<?php echo (int) $exclude; ?>"
		data-excerpt="<?php echo $show_excerpt ? '1' : '0'; ?>">
		<?php
		if ( $title ) {
			?>
			<<?php echo esc_attr( $level ); ?> class="news-listing__title reveal"><?php echo esc_html( $title ); ?></<?php echo esc_attr( $level ); ?>>
			<?php
		}

		if ( $categories ) {
			?>
			<div class="news-listing__filters reveal">
				<?php
				if ( $filter_label ) {
					?>
					<p class="news-listing__filters-label" id="news-filter-label"><?php echo esc_html( $filter_label ); ?></p>
					<?php
				}
				?>
				<nav aria-labelledby="<?php echo $filter_label ? 'news-filter-label' : ''; ?>" aria-label="<?php echo $filter_label ? '' : 'Filter news'; ?>">
					<ul class="news-listing__pills">
						<li><a class="news-listing__pill" data-news-link data-news-cat="" data-news-page="1" href="<?php echo esc_url( cb_istp2027_news_url( $base_url ) ); ?>"<?php echo '' === $active_cat ? ' aria-current="true"' : ''; ?>>All</a></li>
						<?php
						foreach ( $categories as $category ) {
							?>
							<li><a class="news-listing__pill" data-news-link data-news-cat="<?php echo esc_attr( $category->slug ); ?>" data-news-page="1" href="<?php echo esc_url( cb_istp2027_news_url( $base_url, $category->slug ) ); ?>"<?php echo $category->slug === $active_cat ? ' aria-current="true"' : ''; ?>><?php echo esc_html( $category->name ); ?></a></li>
							<?php
						}
						?>
					</ul>
				</nav>
			</div>
			<?php
		}
		?>
		<p class="screen-reader-text" role="status" aria-live="polite" data-news-status><?php echo esc_html( $results['status'] ); ?></p>
		<ul class="news-listing__list" data-news-list>
			<?php
			if ( $results['cards'] ) {
				echo $results['cards']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in the helper.
			} else {
				?>
				<li class="news-listing__none">No articles found.</li>
				<?php
			}
			?>
		</ul>
		<div data-news-pagination><?php echo $results['pagination']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in the helper. ?></div>
	</div>
</section>
