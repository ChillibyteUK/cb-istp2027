<?php
/**
 * Single news article.
 *
 * Deliberately simple for editors: the post title, category, date, excerpt
 * (the standfirst), featured image (with its caption) and body are all the
 * normal post fields. The body is the block editor, limited to paragraphs,
 * h2/h3 headings, images, lists, quotes (the pull quote), files (related
 * downloads) and the Vimeo block — see inc/article.php. Related articles and
 * share links are added here.
 *
 * @package cb-istp2027
 */

get_header();

$cb_istp2027_posts_page = (int) get_option( 'page_for_posts' );

while ( have_posts() ) {
	the_post();

	$categories = get_the_category();
	$category   = $categories ? $categories[0]->name : '';
	$thumb_id   = get_post_thumbnail_id();
	$caption    = $thumb_id ? wp_get_attachment_caption( $thumb_id ) : '';
	?>
	<article <?php post_class( 'article' ); ?>>
		<div class="article__column">
			<?php
			if ( $cb_istp2027_posts_page ) {
				?>
				<a class="article__back" href="<?php echo esc_url( get_permalink( $cb_istp2027_posts_page ) ); ?>">
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
					Back to <?php echo esc_html( get_the_title( $cb_istp2027_posts_page ) ); ?>
				</a>
				<?php
			}

			if ( $category ) {
				?>
				<p class="article__category"><span class="article__chip"><?php echo esc_html( $category ); ?></span></p>
				<?php
			}
			?>
			<h1 class="article__title"><?php the_title(); ?></h1>
			<p class="article__date"><time datetime="<?php echo esc_attr( get_the_date( 'c' ) ); ?>"><?php echo esc_html( get_the_date( 'j M Y' ) ); ?></time></p>
			<?php
			if ( has_excerpt() ) {
				?>
				<p class="article__standfirst lede"><?php echo esc_html( get_the_excerpt() ); ?></p>
				<?php
			}

			if ( has_post_thumbnail() ) {
				?>
				<figure class="article__image">
					<?php the_post_thumbnail( 'large' ); ?>
					<?php
					if ( $caption ) {
						?>
						<figcaption><?php echo esc_html( $caption ); ?></figcaption>
						<?php
					}
					?>
				</figure>
				<?php
			}
			?>
			<div class="article__content">
				<?php the_content(); ?>
			</div>
			<?php echo cb_istp2027_share_links_html( get_permalink(), get_the_title() ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in the helper. ?>
		</div>
	</article>
	<?php
	$cb_istp2027_related = cb_istp2027_related_news_ids( get_the_ID(), 3 );
	if ( $cb_istp2027_related ) {
		?>
		<section class="latest-news related-news">
			<div class="container">
				<h2 class="latest-news__title">Related articles</h2>
				<ul class="latest-news__list">
					<?php
					foreach ( $cb_istp2027_related as $cb_istp2027_related_id ) {
						echo cb_istp2027_news_card( $cb_istp2027_related_id, array( 'reveal' => false ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in the helper.
					}
					?>
				</ul>
				<?php
				if ( $cb_istp2027_posts_page ) {
					?>
					<div class="latest-news__link">
						<p class="block-link"><a class="btn" href="<?php echo esc_url( get_permalink( $cb_istp2027_posts_page ) ); ?>">All news</a></p>
					</div>
					<?php
				}
				?>
			</div>
		</section>
		<?php
	}
}

get_footer();
