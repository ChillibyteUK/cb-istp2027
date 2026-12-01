<?php
/**
 * News: the shared news card, the featured (pinned) post, the filtered/paged
 * listing results and the REST endpoint that lets the News Listing block update
 * without a page load.
 *
 * Used by blocks/latest-news, blocks/news-featured and blocks/news-listing, so
 * every news card is the same markup. The listing works without JavaScript
 * (filters and pages are plain links with ?news_cat= and ?news_page=) and
 * src/js/news-listing.js upgrades them to fetch results from the endpoint below.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

/**
 * The posts page shows only its own blocks, so the blog loop's query is trimmed
 * to the minimum (no count query, one post).
 *
 * @param WP_Query $query Query being set up.
 * @return void
 */
function cb_istp2027_trim_posts_page_query( $query ) {
	if ( ! is_admin() && $query->is_main_query() && $query->is_home() ) {
		$query->set( 'posts_per_page', 1 );
		$query->set( 'no_found_rows', true );
		$query->set( 'ignore_sticky_posts', true );
	}
}
add_action( 'pre_get_posts', 'cb_istp2027_trim_posts_page_query' );

/**
 * The featured post: the newest published "sticky" (pinned) post.
 *
 * @return int Post ID, or 0 if none is pinned.
 */
function cb_istp2027_featured_news_id() {
	$sticky = array_filter( array_map( 'absint', (array) get_option( 'sticky_posts', array() ) ) );
	if ( ! $sticky ) {
		return 0;
	}

	$found = get_posts(
		array(
			'post_type'           => 'post',
			'post_status'         => 'publish',
			'post__in'            => $sticky,
			'orderby'             => 'date',
			'order'               => 'DESC',
			'numberposts'         => 1,
			'fields'              => 'ids',
			'ignore_sticky_posts' => true,
		)
	);

	return $found ? (int) $found[0] : 0;
}

/**
 * Categories to offer as filters: those with published posts, minus "Uncategorized".
 *
 * @return WP_Term[]
 */
function cb_istp2027_news_categories() {
	$exclude       = array();
	$uncategorised = get_term_by( 'slug', 'uncategorized', 'category' );
	if ( $uncategorised ) {
		$exclude[] = $uncategorised->term_id;
	}

	$terms = get_terms(
		array(
			'taxonomy'   => 'category',
			'hide_empty' => true,
			'exclude'    => $exclude,
		)
	);

	return is_wp_error( $terms ) ? array() : $terms;
}

/**
 * One news card: image, "Category • date", title (the whole card is the link),
 * optional excerpt. Returns a list item.
 *
 * @param int   $post_id Post ID.
 * @param array $args    excerpt (bool), tag (heading tag, default h3), reveal (scroll-reveal class, default true).
 * @return string Escaped HTML.
 */
function cb_istp2027_news_card( $post_id, $args = array() ) {
	$args = wp_parse_args(
		$args,
		array(
			'excerpt' => false,
			'tag'     => 'h3',
			'reveal'  => true,
		)
	);

	$post = get_post( $post_id );
	if ( ! $post ) {
		return '';
	}

	$tag        = in_array( $args['tag'], array( 'h2', 'h3', 'h4' ), true ) ? $args['tag'] : 'h3';
	$categories = get_the_category( $post->ID );
	$category   = $categories ? $categories[0]->name : '';
	$thumb      = has_post_thumbnail( $post ) ? get_the_post_thumbnail( $post, 'medium_large', array( 'alt' => '' ) ) : '';
	$excerpt    = $args['excerpt'] ? cb_istp2027_content_excerpt( $post, 25 ) : '';

	ob_start();
	?>
	<li class="news-card<?php echo $args['reveal'] ? ' reveal' : ''; ?>">
		<div class="news-card__media"><?php echo $thumb; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core output; decorative, the title link names the card. ?></div>
		<div class="news-card__body">
			<p class="news-card__meta">
				<?php
				if ( $category ) {
					?>
					<span class="news-card__category"><?php echo esc_html( $category ); ?></span>
					<span class="news-card__dot" aria-hidden="true"></span>
					<?php
				}
				?>
				<time datetime="<?php echo esc_attr( get_the_date( 'c', $post ) ); ?>"><?php echo esc_html( get_the_date( 'j M Y', $post ) ); ?></time>
			</p>
			<<?php echo esc_attr( $tag ); ?> class="news-card__title"><a href="<?php echo esc_url( get_permalink( $post ) ); ?>"><?php echo esc_html( get_the_title( $post ) ); ?></a></<?php echo esc_attr( $tag ); ?>>
			<?php
			if ( $excerpt ) {
				?>
				<p class="news-card__excerpt"><?php echo esc_html( $excerpt ); ?></p>
				<?php
			}
			?>
		</div>
	</li>
	<?php
	return ob_get_clean();
}

/**
 * URL for a listing state: the base page with ?news_cat= and ?news_page= as needed.
 *
 * @param string $base     Page URL.
 * @param string $category Category slug ('' for all).
 * @param int    $page     Page number.
 * @return string
 */
function cb_istp2027_news_url( $base, $category = '', $page = 1 ) {
	$url = remove_query_arg( array( 'news_cat', 'news_page' ), $base );
	if ( $category ) {
		$url = add_query_arg( 'news_cat', $category, $url );
	}
	if ( $page > 1 ) {
		$url = add_query_arg( 'news_page', $page, $url );
	}

	return $url;
}

/**
 * The listing's results for a category and page: cards, pagination and a status line.
 *
 * @param array $args category (slug), page, per_page, exclude (post ID), base (page URL), excerpt (bool).
 * @return array { cards: string, pagination: string, status: string, found: int, pages: int, page: int }
 */
function cb_istp2027_news_results( $args ) {
	$args = wp_parse_args(
		$args,
		array(
			'category' => '',
			'page'     => 1,
			'per_page' => 6,
			'exclude'  => 0,
			'base'     => '',
			'excerpt'  => false,
		)
	);

	$per_page = max( 1, min( 24, (int) $args['per_page'] ) );
	$term     = $args['category'] ? get_term_by( 'slug', sanitize_title( $args['category'] ), 'category' ) : false;
	$category = $term ? $term->slug : '';
	$exclude  = absint( $args['exclude'] );
	$base     = $args['base'] ? $args['base'] : home_url( '/' );

	$run = static function ( $page ) use ( $per_page, $term, $exclude ) {
		return new WP_Query(
			array(
				'post_type'           => 'post',
				'post_status'         => 'publish',
				'posts_per_page'      => $per_page,
				'paged'               => max( 1, (int) $page ),
				'ignore_sticky_posts' => true,
				'post__not_in'        => $exclude ? array( $exclude ) : array(),
				'cat'                 => $term ? $term->term_id : 0,
			)
		);
	};

	$page  = max( 1, (int) $args['page'] );
	$query = $run( $page );
	if ( $page > 1 && ! $query->posts ) {
		// Out of range (WP skips the count for an empty page): count on page 1 and use the last page.
		$count = $run( 1 );
		$page  = max( 1, (int) $count->max_num_pages );
		$query = $page > 1 ? $run( $page ) : $count;
	}

	$cards = '';
	foreach ( $query->posts as $found_post ) {
		$cards .= cb_istp2027_news_card(
			$found_post->ID,
			array(
				'excerpt' => ! empty( $args['excerpt'] ),
				'reveal'  => false,
			)
		);
	}

	$pages      = (int) $query->max_num_pages;
	$pagination = '';

	if ( $pages > 1 ) {
		// Prev, numbers (all of them up to 7 pages, otherwise a window with ends), next.
		$numbers = range( 1, $pages );
		if ( $pages > 7 ) {
			$numbers = array_values( array_unique( array_merge( array( 1 ), range( max( 2, $page - 1 ), min( $pages - 1, $page + 1 ) ), array( $pages ) ) ) );
		}

		$link = static function ( $n, $label, $extra = '' ) use ( $base, $category ) {
			return '<a class="news-listing__page" data-news-link data-news-cat="' . esc_attr( $category ) . '" data-news-page="' . (int) $n . '" href="' . esc_url( cb_istp2027_news_url( $base, $category, $n ) ) . '"' . $extra . '>' . $label . '</a>';
		};

		$items = '';
		if ( $page > 1 ) {
			$items .= '<li>' . $link( $page - 1, '<span aria-hidden="true">‹</span>', ' rel="prev" aria-label="Previous page"' ) . '</li>';
		}

		$previous = 0;
		foreach ( $numbers as $n ) {
			if ( $previous && $n > $previous + 1 ) {
				$items .= '<li class="news-listing__gap" aria-hidden="true">…</li>';
			}
			$current = $n === $page;
			$items  .= '<li>' . $link( $n, (string) $n, $current ? ' aria-current="page"' : ' aria-label="Page ' . (int) $n . '"' ) . '</li>';
			$previous = $n;
		}

		if ( $page < $pages ) {
			$items .= '<li>' . $link( $page + 1, '<span aria-hidden="true">›</span>', ' rel="next" aria-label="Next page"' ) . '</li>';
		}

		$pagination = '<nav class="news-listing__pagination" aria-label="News pages"><ul>' . $items . '</ul></nav>';
	}

	$found  = (int) $query->found_posts;
	$status = $found
		? sprintf( /* translators: 1: articles shown, 2: total articles. */ _n( 'Showing %1$d of %2$d article', 'Showing %1$d of %2$d articles', $found, 'cb-istp2027' ), count( $query->posts ), $found )
		: __( 'No articles found', 'cb-istp2027' );

	return array(
		'cards'      => $cards,
		'pagination' => $pagination,
		'status'     => $status,
		'found'      => $found,
		'pages'      => $pages,
		'page'       => $page,
	);
}

/**
 * REST endpoint for the listing's Ajax updates: GET /wp-json/cb-istp2027/v1/news
 * Public, read-only (published posts only).
 *
 * @return void
 */
function cb_istp2027_register_news_route() {
	register_rest_route(
		'cb-istp2027/v1',
		'/news',
		array(
			'methods'             => 'GET',
			'permission_callback' => '__return_true',
			'args'                => array(
				'category' => array(
					'type'              => 'string',
					'default'           => '',
					'sanitize_callback' => static function ( $value ) {
						return sanitize_title( (string) $value );
					},
				),
				'page'     => array(
					'type'              => 'integer',
					'default'           => 1,
					'sanitize_callback' => static function ( $value ) {
						return absint( $value );
					},
				),
				'per_page' => array(
					'type'              => 'integer',
					'default'           => 6,
					'sanitize_callback' => static function ( $value ) {
						return absint( $value );
					},
				),
				'exclude'  => array(
					'type'              => 'integer',
					'default'           => 0,
					'sanitize_callback' => static function ( $value ) {
						return absint( $value );
					},
				),
				'excerpt'  => array(
					'type'              => 'boolean',
					'default'           => false,
				),
				'base'     => array(
					'type'              => 'string',
					'default'           => '',
					'sanitize_callback' => static function ( $value ) {
						return esc_url_raw( (string) $value );
					},
				),
			),
			'callback'            => static function ( WP_REST_Request $request ) {
				// Only ever link back to this site.
				$base = $request['base'] ? wp_validate_redirect( $request['base'], '' ) : '';

				return rest_ensure_response(
					cb_istp2027_news_results(
						array(
							'category' => $request['category'],
							'page'     => $request['page'],
							'per_page' => $request['per_page'],
							'exclude'  => $request['exclude'],
							'excerpt'  => $request['excerpt'],
							'base'     => $base,
						)
					)
				);
			},
		)
	);
}
add_action( 'rest_api_init', 'cb_istp2027_register_news_route' );
