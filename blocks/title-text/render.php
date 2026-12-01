<?php
/**
 * Block template for Title & Text.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$eyebrow   = $attributes['eyebrow'] ?? '';
$title     = $attributes['title'] ?? '';
$link_html = cb_istp2027_block_link( $attributes );

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'title-text' . ( ! empty( $attributes['lineAbove'] ) ? ' title-text--line' : '' ) ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<?php
		if ( ! empty( $attributes['lineAbove'] ) ) {
			?>
			<hr class="title-text__line">
			<?php
		}
		?>
		<div class="row">
			<div class="col-12 col-lg-6 reveal">
				<?php
				if ( ! empty( $attributes['showIcons'] ) ) {
					$tiles = '';
					foreach ( (array) ( $attributes['icons'] ?? array() ) as $icon ) {
						$icon_url = ! empty( $icon['icon'] ) ? wp_get_attachment_url( absint( $icon['icon'] ) ) : '';
						if ( $icon_url ) {
							// Root-relative so the mask isn't a cross-origin fetch on a second hostname.
							$tiles .= '<li class="icon-tile" style="--icon-url: url(\'' . esc_url( wp_make_link_relative( $icon_url ) ) . '\')" aria-hidden="true"></li>';
						}
					}
					if ( $tiles ) {
						echo '<ul class="icon-tiles">' . $tiles . '</ul>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
					}
				}

				if ( $eyebrow ) {
					?>
					<p class="eyebrow"><?php echo esc_html( $eyebrow ); ?></p>
					<?php
				}

				if ( $title ) {
					?>
					<h2 class="title-text__title<?php echo 'h3' === ( $attributes['titleStyle'] ?? 'h2' ) ? ' h3' : ''; ?>"><?php echo esc_html( $title ); ?></h2>
					<?php
				}
				?>
			</div>
			<div class="col-12 col-lg-6 title-text__body reveal" style="--reveal-delay: 0.12s">
				<?php
				if ( trim( $content ) ) {
					echo wp_kses_post( $content );
				}

				if ( $link_html ) {
					echo $link_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in cb_istp2027_block_link().
				}
				?>
			</div>
		</div>
	</div>
</section>
