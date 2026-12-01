<?php
/**
 * Custom Taxonomies Registration
 *
 * Duplicate the register_taxonomy() call below (commented out) as a
 * starting point for a new taxonomy — nothing is registered by default.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

/**
 * Register custom taxonomies for the theme.
 *
 * @return void
 */
function cb_istp2027_register_theme_taxonomies() {

	/*
	register_taxonomy(
		'service',
		array( 'case_study', 'post' ),
		array(
			'labels'             => array(
				'name'          => 'Services',
				'singular_name' => 'Service',
			),
			'public'             => true,
			'publicly_queryable' => true,
			'hierarchical'       => true,
			'show_ui'            => true,
			'show_in_nav_menus'  => true,
			'show_tagcloud'      => false,
			'show_in_quick_edit' => true,
			'show_admin_column'  => true,
			'show_in_rest'       => true,
			'rewrite'            => false,
		)
	);
	*/

	// Which group a person belongs to (Representatives, Moderator, …) — drives
	// the main Representatives & Moderator section. Not the same as a person's
	// job title, which is a field on the person.
	register_taxonomy(
		'person_role',
		array( 'person' ),
		array(
			'labels'             => array(
				'name'          => 'Roles',
				'singular_name' => 'Role',
				'add_new_item'  => 'Add New Role',
				'edit_item'     => 'Edit Role',
				'search_items'  => 'Search Roles',
				'all_items'     => 'All Roles',
				'menu_name'     => 'Roles',
			),
			'description'        => 'Which group a person appears under, e.g. Representatives or Moderator. The role name is the group heading.',
			'public'             => false,
			'publicly_queryable' => false,
			'hierarchical'       => true,
			'show_ui'            => true,
			'show_in_nav_menus'  => false,
			'show_tagcloud'      => false,
			'show_in_quick_edit' => true,
			'show_admin_column'  => true,
			'show_in_rest'       => true,
			'rewrite'            => false,
		)
	);

}
add_action( 'init', 'cb_istp2027_register_theme_taxonomies' );
