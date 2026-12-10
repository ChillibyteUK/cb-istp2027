<?php
/**
 * Block template for FAQ — a topic title in the left column and its questions
 * as closed accordions (native <details>) in the right. The section's id is the
 * block's HTML anchor, or one made from the title; the FAQ Jump Links block
 * links to it (cb_istp2027_faq_anchor()).
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$title = $attributes['title'] ?? '';
$items = array_values(
	array_filter(
		(array) ( $attributes['items'] ?? array() ),
		static function ( $item ) {
			return ! empty( $item['question'] );
		}
	)
);

if ( ! $title && ! $items ) {
	return;
}

$extra = array( 'class' => 'faq' );
if ( empty( $attributes['anchor'] ) && $title ) {
	$extra['id'] = cb_istp2027_faq_anchor( $attributes );
}

$wrapper_attributes = get_block_wrapper_attributes( $extra );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<div class="row">
			<div class="col-12 col-lg-6 reveal">
				<?php
				if ( $title ) {
					?>
					<h2 class="faq__title h3"><?php echo esc_html( $title ); ?></h2>
					<?php
				}
				?>
			</div>
			<div class="col-12 col-lg-6 reveal" style="--reveal-delay: 0.12s">
				<div class="faq__list" data-accordion>
					<?php
					foreach ( $items as $item ) {
						?>
						<details class="faq__item">
							<summary>
								<span class="faq__question"><?php echo esc_html( $item['question'] ); ?></span>
								<svg class="faq__chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
							</summary>
							<?php
							if ( ! empty( $item['answer'] ) ) {
								?>
								<div class="faq__answer"><?php echo do_shortcode( wpautop( wp_kses_post( $item['answer'] ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- kses-filtered; shortcode output is trusted. ?></div>
								<?php
							}
							?>
						</details>
						<?php
					}
					?>
				</div>
			</div>
		</div>
	</div>
</section>
