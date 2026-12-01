<?php
/**
 * The posts page (Settings → Reading → "Posts page", i.e. News).
 *
 * WordPress would normally run the blog loop here. This theme is block-built,
 * so the posts page behaves like any other page instead: it outputs its own
 * block content (Hero, Featured, News Listing, Banner…), and the News Listing
 * block does the querying, filtering and paging itself. The main blog query is
 * trimmed to a single post in inc/news.php, since nothing here uses it.
 *
 * @package cb-istp2027
 */

get_header();

$cb_istp2027_posts_page = get_queried_object();

if ( $cb_istp2027_posts_page instanceof WP_Post ) {
	// Make the posts page "the current post" so blocks that read get_the_ID() (breadcrumbs, etc.) work.
	global $post;
	$post = $cb_istp2027_posts_page; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- standard template pattern.
	setup_postdata( $post );
	the_content();
	wp_reset_postdata();
}

get_footer();
