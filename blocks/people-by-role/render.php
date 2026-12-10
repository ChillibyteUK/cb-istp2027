<?php
/**
 * Block template for People by Role — the People list grouped under each
 * role (Person Role taxonomy). Each card opens a biography modal; markup from
 * cb_istp2027_person_card( $id, true ). Order within a role is the People
 * menu order (Post Types Order plugin), then title.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$level = 'h3' === ( $attributes['headingLevel'] ?? 'h2' ) ? 'h3' : 'h2';

// The chosen roles in the chosen order, or every role (oldest first) when none are chosen.
$role_ids = array_values( array_filter( array_map( 'absint', (array) ( $attributes['roles'] ?? array() ) ) ) );
$roles    = $role_ids
	? array_filter( array_map( static fn( $id ) => get_term( $id, 'person_role' ), $role_ids ), static fn( $term ) => $term instanceof WP_Term )
	: get_terms(
		array(
			'taxonomy'   => 'person_role',
			'hide_empty' => false,
			'orderby'    => 'term_id',
			'order'      => 'ASC',
		)
	);

// Roles whose heading is hidden on screen. The heading stays in the page for screen readers, so the group keeps its name.
$hidden_role_ids = array_map( 'absint', (array) ( $attributes['hiddenRoles'] ?? array() ) );

$groups = '';
if ( ! is_wp_error( $roles ) ) {
	foreach ( $roles as $role ) {
		$people = get_posts(
			array(
				'post_type'        => 'person',
				'post_status'      => 'publish',
				'numberposts'      => -1,
				'orderby'          => array(
					'menu_order' => 'ASC',
					'title'      => 'ASC',
				),
				'tax_query'        => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- small, cached taxonomy lookup.
					array(
						'taxonomy' => 'person_role',
						'field'    => 'term_id',
						'terms'    => $role->term_id,
					),
				),
				'fields'           => 'ids',
				'suppress_filters' => false,
			)
		);

		$cards = '';
		foreach ( $people as $person_id ) {
			$card = cb_istp2027_person_card( $person_id, true );
			if ( $card ) {
				$cards .= '<li class="people__item">' . $card . '</li>';
			}
		}

		if ( ! $cards ) {
			continue;
		}

		$is_hidden = in_array( (int) $role->term_id, $hidden_role_ids, true );
		$heading   = '<' . $level . ' class="people__title ' . ( $is_hidden ? 'screen-reader-text' : 'reveal' ) . '">' . esc_html( $role->name ) . '</' . $level . '>';
		$groups .= '<div class="people__group">' . $heading . '<ul class="people__list">' . $cards . '</ul></div>';
	}
}

if ( ! $groups ) {
	return;
}

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'people people--by-role' ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<?php echo $groups; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above and in cb_istp2027_person_card(). ?>
	</div>
</section>
