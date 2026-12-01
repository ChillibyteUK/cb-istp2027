<?php
/**
 * Block template for FAQ Jump Links — a "Jump to a topic" row of anchor links
 * to the FAQ blocks on the current page, in page order. Nothing to maintain:
 * it reads the page's own blocks (cb_istp2027_faq_topics()).
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$label  = $attributes['label'] ?? '';
$topics = cb_istp2027_faq_topics( get_the_ID() );

if ( ! $topics ) {
	return;
}

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'faq-jump' ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<nav class="faq-jump__nav" aria-label="<?php echo esc_attr( $label ? $label : 'FAQ topics' ); ?>">
			<?php
			if ( $label ) {
				?>
				<p class="eyebrow faq-jump__label"><?php echo esc_html( $label ); ?></p>
				<?php
			}
			?>
			<ul class="faq-jump__list">
				<?php
				foreach ( $topics as $topic ) {
					?>
					<li><a href="#<?php echo esc_attr( $topic['id'] ); ?>"><?php echo esc_html( $topic['title'] ); ?></a></li>
					<?php
				}
				?>
			</ul>
		</nav>
	</div>
</section>
