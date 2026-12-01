<?php
/**
 * Single-article support: what editors can use in a post, share links and
 * related articles. Template: single.php.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

/**
 * Keep the post editor simple: paragraphs, h2/h3 headings, images, lists,
 * quotes (the pull quote), files (related downloads) and the Vimeo block.
 * Everywhere else, drop the WordPress video block — video is only ever served
 * from Vimeo, via the Vimeo block.
 *
 * @param bool|string[]            $allowed Allowed block types (true = all).
 * @param WP_Block_Editor_Context $context Editor context.
 * @return bool|string[]
 */
function cb_istp2027_allowed_blocks( $allowed, $context ) {
	if ( ! empty( $context->post ) && 'post' === $context->post->post_type ) {
		return array(
			'core/paragraph',
			'core/heading',
			'core/image',
			'core/list',
			'core/list-item',
			'core/quote',
			'core/file',
			'cb-istp2027/vimeo',
		);
	}

	if ( true === $allowed ) {
		$allowed = array_keys( WP_Block_Type_Registry::get_instance()->get_all_registered() );
	}

	return is_array( $allowed ) ? array_values( array_diff( $allowed, array( 'core/video' ) ) ) : $allowed;
}
add_filter( 'allowed_block_types_all', 'cb_istp2027_allowed_blocks', 10, 2 );

/**
 * Headings in a post body start at h2 (the title is the h1); h4 and below aren't offered.
 *
 * @param array  $args Block type args.
 * @param string $name Block name.
 * @return array
 */
function cb_istp2027_heading_levels( $args, $name ) {
	if ( 'core/heading' === $name ) {
		$args['attributes']['levelOptions']['default'] = array( 2, 3 );
		$args['attributes']['level']['default']        = 2;
	}

	return $args;
}
add_filter( 'register_block_type_args', 'cb_istp2027_heading_levels', 10, 2 );

/**
 * Related articles: the latest posts in the same category first, topped up with the latest overall.
 *
 * @param int $post_id Current post.
 * @param int $count   How many.
 * @return int[] Post IDs.
 */
function cb_istp2027_related_news_ids( $post_id, $count = 3 ) {
	$ids  = array();
	$base = array(
		'post_type'           => 'post',
		'post_status'         => 'publish',
		'posts_per_page'      => $count,
		'fields'              => 'ids',
		'no_found_rows'       => true,
		'ignore_sticky_posts' => true,
	);

	$terms = wp_get_post_categories( $post_id );
	if ( $terms ) {
		$ids = get_posts( array_merge( $base, array( 'post__not_in' => array( $post_id ), 'category__in' => $terms ) ) );
	}

	if ( count( $ids ) < $count ) {
		$more = get_posts(
			array_merge(
				$base,
				array(
					'posts_per_page' => $count - count( $ids ),
					'post__not_in'   => array_merge( array( $post_id ), $ids ),
				)
			)
		);
		$ids  = array_merge( $ids, $more );
	}

	return array_map( 'intval', $ids );
}

/**
 * Share row: LinkedIn, X, email and a copy-link button (src/js/share-copy.js).
 *
 * @param string $url   Page URL.
 * @param string $title Page title.
 * @return string Escaped HTML.
 */
function cb_istp2027_share_links_html( $url, $title ) {
	$svg = static function ( $path ) {
		return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . $path . '</svg>';
	};

	$items = array(
		array(
			'label' => 'Share on LinkedIn',
			'href'  => 'https://www.linkedin.com/sharing/share-offsite/?url=' . rawurlencode( $url ),
			'icon'  => $svg( '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/>' ),
		),
		array(
			'label' => 'Share on X',
			'href'  => 'https://twitter.com/intent/tweet?url=' . rawurlencode( $url ) . '&text=' . rawurlencode( $title ),
			'icon'  => $svg( '<path d="M4 4l16 16M20 4L4 20"/>' ),
		),
		array(
			'label' => 'Share by email',
			'href'  => 'mailto:?subject=' . rawurlencode( $title ) . '&body=' . rawurlencode( $url ),
			'icon'  => $svg( '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>' ),
		),
	);

	$html = '<div class="article__share"><span class="article__share-label">Share</span><ul>';
	foreach ( $items as $item ) {
		$external = 0 === strpos( $item['href'], 'http' ) ? ' target="_blank" rel="noopener noreferrer"' : '';
		$html    .= '<li><a href="' . esc_url( $item['href'] ) . '" aria-label="' . esc_attr( $item['label'] ) . '"' . $external . '>' . $item['icon'] . '</a></li>';
	}
	$html .= '<li><button type="button" data-copy-link="' . esc_url( $url ) . '" aria-label="Copy link">' . $svg( '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>' ) . '</button></li>';
	$html .= '</ul><span class="screen-reader-text" role="status" aria-live="polite" data-copy-status></span></div>';

	return $html;
}
