<?php
/**
 * Block template for People — a grid of hand-picked people (plain cards, no
 * biography modal; that is for the by-role section). Markup from cb_istp2027_person_card().
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$title = $attributes['title'] ?? '';
$level     = 'h3' === ( $attributes['headingLevel'] ?? 'h2' ) ? 'h3' : 'h2';
$link_html = cb_istp2027_block_link( $attributes );

$cards = '';
foreach ( array_unique( array_filter( array_map( 'absint', (array) ( $attributes['people'] ?? array() ) ) ) ) as $person_id ) {
	$card = cb_istp2027_person_card( $person_id );
	if ( $card ) {
		$cards .= '<li class="people__item">' . $card . '</li>';
	}
}

if ( ! $title && ! $cards && ! $link_html ) {
	return;
}

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'people' ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<?php
		if ( $title ) {
			?>
			<<?php echo esc_attr( $level ); ?> class="people__title reveal"><?php echo esc_html( $title ); ?></<?php echo esc_attr( $level ); ?>>
			<?php
		}

		if ( $cards ) {
			?>
			<ul class="people__list"><?php echo $cards; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in cb_istp2027_person_card(). ?></ul>
			<?php
		}

		if ( $link_html ) {
			?>
			<div class="people__link"><?php echo $link_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in cb_istp2027_block_link(). ?></div>
			<?php
		}
		?>
	</div>
</section>
