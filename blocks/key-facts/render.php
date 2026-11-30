<?php
/**
 * Block template for Key Facts — the when / city / host strip under the hero.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$items = array_values(
	array_filter(
		(array) ( $attributes['items'] ?? array() ),
		static function ( $item ) {
			return ! empty( $item['label'] ) || ! empty( $item['value'] );
		}
	)
);

if ( ! $items ) {
	return;
}

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'key-facts' ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<ul class="key-facts__list" style="--facts-count: <?php echo (int) count( $items ); ?>">
			<?php
			foreach ( $items as $item ) {
				$icon_id  = absint( $item['icon'] ?? 0 );
				$icon_url = $icon_id ? wp_get_attachment_url( $icon_id ) : '';
				?>
				<li class="key-facts__item">
					<?php
					if ( $icon_url ) {
						// Root-relative so the mask isn't a cross-origin fetch on a second hostname.
						?>
						<span class="key-facts__icon" style="--icon-url: url('<?php echo esc_url( wp_make_link_relative( $icon_url ) ); ?>')" aria-hidden="true"></span>
						<?php
					}

					// DOM order is label then value, so it reads "When: 9–11 March". CSS puts the value above the label on desktop.
					if ( ! empty( $item['label'] ) ) {
						?>
						<span class="key-facts__label"><?php echo esc_html( $item['label'] ); ?></span>
						<?php
					}

					if ( ! empty( $item['value'] ) ) {
						?>
						<strong class="key-facts__value"><?php echo esc_html( $item['value'] ); ?></strong>
						<?php
					}
					?>
				</li>
				<?php
			}
			?>
		</ul>
	</div>
</section>
