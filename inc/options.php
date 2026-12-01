<?php
/**
 * Site-Wide Settings page — plain Settings API, one array option
 * (cb_istp2027_site_settings). Replaces the old ACF options page; read
 * values elsewhere in the theme with cb_istp2027_get_setting( $key ).
 *
 * The Icons tab (SVG upload straight into img/icons/) from the ACF version
 * of this page is deliberately not ported here — deferred to a future
 * plugin rather than rebuilt as part of dropping ACF.
 *
 * Includes field types beyond plain text/email/url inputs — `textarea`/
 * `code` (multi-line values, e.g. a pasted vendor script), `checkbox`,
 * `gallery` (a fixed multi-image list, e.g. an accreditation badge row) and
 * `repeater` (genuinely repeating structured rows, e.g. a client-logo
 * list) — plus a generic tabs pattern once there are enough sections to
 * make one long scrolling page unwieldy. The Footer tab's `footer_logos`
 * is the one `repeater` field in use; no field currently uses `gallery`, but
 * its renderer is kept for projects that need it.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

/**
 * Option name for the single serialized settings array.
 *
 * @var string
 */
define( 'CB_ISTP2027_SETTINGS_OPTION', 'cb_istp2027_site_settings' );

/**
 * Read one Site-Wide Settings value.
 *
 * @param string $key     Setting key, e.g. 'ga_property'.
 * @param string $default Fallback if the key isn't set.
 * @return string
 */
function cb_istp2027_get_setting( $key, $default = '' ) {
	$settings = get_option( CB_ISTP2027_SETTINGS_OPTION, array() );
	return isset( $settings[ $key ] ) && '' !== $settings[ $key ] ? $settings[ $key ] : $default;
}

/**
 * Read a `gallery`-type setting as an array of attachment IDs.
 *
 * Stored as a CSV string (see cb_istp2027_render_gallery_field()) — order
 * is the display order.
 *
 * @param string $key Setting key, e.g. 'badges'.
 * @return int[]
 */
function cb_istp2027_get_gallery_setting( $key ) {
	$ids = array_filter( array_map( 'absint', explode( ',', cb_istp2027_get_setting( $key ) ) ) );
	return array_values( $ids );
}

/**
 * Register the settings page, section, and fields.
 *
 * @return void
 */
function cb_istp2027_register_settings_page() {
	add_menu_page(
		'Site-Wide Settings',
		'Site-Wide Settings',
		'edit_posts',
		'theme-general-settings',
		'cb_istp2027_render_settings_page',
		'dashicons-admin-generic',
		80
	);

	register_setting( 'cb_istp2027_settings', CB_ISTP2027_SETTINGS_OPTION );

	add_settings_section( 'cb_istp2027_general', 'General', '__return_false', 'theme-general-settings' );
	add_settings_section( 'cb_istp2027_design', 'Design', '__return_false', 'theme-general-settings' );
	add_settings_section( 'cb_istp2027_footer', 'Footer', '__return_false', 'theme-general-settings' );
	add_settings_section( 'cb_istp2027_portal', 'Delegate Portal', '__return_false', 'theme-general-settings' );
	add_settings_section( 'cb_istp2027_social', 'Social', '__return_false', 'theme-general-settings' );
	add_settings_section( 'cb_istp2027_tracking', 'Tracking & Verification', '__return_false', 'theme-general-settings' );

	$fields = array(
		'email'                     => array(
			'label'   => 'Email',
			'type'    => 'email',
			'section' => 'cb_istp2027_general',
		),
		'design'                    => array(
			'label'       => 'Site Design',
			'type'        => 'select',
			'section'     => 'cb_istp2027_design',
			'options'     => array(
				'classic' => 'Classic (the signed-off wireframe styling)',
				'refined' => 'Refined (richer colour, cards, watermark and colour logos)',
			),
			'description' => 'The look visitors see. To compare the two without changing this, add ?design=classic or ?design=refined to any page address (it sticks for that browser until ?design=default).',
		),
		'design_switcher'           => array(
			'label'          => 'Design Switcher',
			'type'           => 'checkbox',
			'checkbox_label' => 'Show a small Classic / Refined switch on every page',
			'section'        => 'cb_istp2027_design',
			'default'        => '0',
			'description'    => 'For presenting the two designs to the client. Turn off before launch.',
		),
		'footer_logos'              => array(
			'label'       => 'Footer Logos',
			'type'        => 'repeater',
			'section'     => 'cb_istp2027_footer',
			'sub_fields'  => array(
				'name' => array(
					'label' => 'Name (alt text)',
					'type'  => 'text',
				),
				'logo' => array(
					'label' => 'Logo',
					'type'  => 'image',
				),
				'logo_colour' => array(
					'label' => 'Colour logo (Refined design, on white)',
					'type'  => 'image',
				),
			),
			'description' => 'Partner logos shown on the left of the footer, in order. The email address (General tab) and the Footer Links below sit on the right.',
		),
		'footer_links'              => array(
			'label'       => 'Footer Links',
			'type'        => 'repeater',
			'section'     => 'cb_istp2027_footer',
			'sub_fields'  => array(
				'label' => array(
					'label' => 'Label',
					'type'  => 'text',
				),
				'url'   => array(
					'label' => 'URL (start typing to search pages)',
					'type'  => 'url',
				),
				'file'    => array(
					'label' => 'or File (e.g. PDF)',
					'type'  => 'file',
				),
				'new_tab' => array(
					'label' => 'New tab',
					'type'  => 'checkbox',
				),
			),
			'description' => 'Colophon links (Privacy, Cookies etc.) shown bottom right of the footer, in order. A selected file overrides the URL. If empty, a Cookies link to /cookie-policy/ is shown.',
		),
		'cta_title'                 => array(
			'label'       => 'CTA Title',
			'type'        => 'text',
			'section'     => 'cb_istp2027_footer',
			'description' => 'Site-wide call to action, shown above the footer on every page. Leave the title and link empty to hide it.',
		),
		'cta_link_text'             => array(
			'label'   => 'CTA Link Text',
			'type'    => 'text',
			'section' => 'cb_istp2027_footer',
		),
		'cta_link_url'              => array(
			'label'       => 'CTA Link URL',
			'type'        => 'text',
			'section'     => 'cb_istp2027_footer',
			'description' => 'Full URL, or a path such as /registration/.',
		),
		'cta_new_tab'               => array(
			'label'   => 'CTA Link: open in new tab',
			'type'    => 'checkbox',
			'section' => 'cb_istp2027_footer',
		),
		'portal_password'          => array(
			'label'       => 'Portal Password',
			'type'        => 'text',
			'section'     => 'cb_istp2027_portal',
			'description' => 'The one shared password for everything under /portal/. Delegates are not given accounts. Changing it signs everyone out. Leave empty to lock the portal completely (nobody but logged-in editors gets in).',
		),
		'portal_session_days'       => array(
			'label'       => 'Stay Signed In (days)',
			'type'        => 'text',
			'section'     => 'cb_istp2027_portal',
			'placeholder' => '7',
			'description' => 'How long a delegate stays signed in after entering the password. Default 7.',
		),
		'phone'                     => array(
			'label'   => 'Phone',
			'type'    => 'text',
			'section' => 'cb_istp2027_general',
		),
		'facebook_url'              => array(
			'label'       => 'Facebook URL',
			'type'        => 'url',
			'section'     => 'cb_istp2027_social',
			'placeholder' => 'https://facebook.com/...',
			'description' => 'Leave blank to hide this icon from [social_icons].',
		),
		'instagram_url'             => array(
			'label'       => 'Instagram URL',
			'type'        => 'url',
			'section'     => 'cb_istp2027_social',
			'placeholder' => 'https://instagram.com/...',
			'description' => 'Leave blank to hide this icon from [social_icons].',
		),
		'ga_property'               => array(
			'label'       => 'GA Property',
			'type'        => 'text',
			'section'     => 'cb_istp2027_tracking',
			'placeholder' => 'G-XXXXXXX',
			'description' => 'Google Analytics measurement ID. Only fires for logged-out visitors.',
		),
		'gtm_property'              => array(
			'label'       => 'GTM Property',
			'type'        => 'text',
			'section'     => 'cb_istp2027_tracking',
			'placeholder' => 'GTM-XXXXXXX',
			'description' => 'Google Tag Manager container ID. Only fires for logged-out visitors.',
		),
		'google_site_verification'  => array(
			'label'       => 'Google Site Verification',
			'type'        => 'text',
			'section'     => 'cb_istp2027_tracking',
			'description' => 'Content value of the google-site-verification meta tag.',
		),
		'bing_site_verification'    => array(
			'label'       => 'Bing Site Verification',
			'type'        => 'text',
			'section'     => 'cb_istp2027_tracking',
			'description' => 'Content value of the msvalidate.01 meta tag.',
		),
	);

	foreach ( $fields as $key => $field ) {
		add_settings_field(
			$key,
			$field['label'],
			'cb_istp2027_render_settings_field',
			'theme-general-settings',
			$field['section'],
			array_merge( $field, array( 'key' => $key ) )
		);
	}
}
add_action( 'admin_menu', 'cb_istp2027_register_settings_page' );

/**
 * Read a `repeater`-type setting as an array of row arrays.
 *
 * WordPress's Settings API stores whatever nested array structure the form
 * posts (no sanitize_callback is registered — see register_setting() above),
 * so rows survive as-is; this just guards the case where the key was never
 * set at all.
 *
 * @param string $key Setting key, e.g. 'footer_logos'.
 * @return array[]
 */
function cb_istp2027_get_repeater_setting( $key ) {
	$rows = cb_istp2027_get_setting( $key, array() );
	return is_array( $rows ) ? $rows : array();
}

/**
 * Enqueue the media modal and settings-page admin scripts, settings page only.
 *
 * @param string $hook_suffix Current admin page hook.
 * @return void
 */
function cb_istp2027_settings_page_assets( $hook_suffix ) {
	if ( 'toplevel_page_theme-general-settings' !== $hook_suffix ) {
		return;
	}

	wp_enqueue_media();
	wp_enqueue_script( 'jquery-ui-autocomplete' );

	// filemtime() versioning (not the static theme Version): these are
	// hand-maintained admin scripts, and a static version serves stale JS
	// after deploys.
	$admin_scripts = array(
		'cb-istp2027-gallery-field'     => array( 'js/gallery-field.js', array( 'jquery' ) ),
		'cb-istp2027-settings-repeater' => array( 'js/repeater-field.js', array( 'jquery' ) ),
		'cb-istp2027-tabs'              => array( 'js/tabs.js', array() ),
	);

	foreach ( $admin_scripts as $handle => $script ) {
		$abs = get_stylesheet_directory() . '/' . $script[0];

		if ( file_exists( $abs ) ) {
			wp_enqueue_script(
				$handle,
				get_stylesheet_directory_uri() . '/' . $script[0],
				$script[1],
				filemtime( $abs ),
				true
			);
		}
	}
}
add_action( 'admin_enqueue_scripts', 'cb_istp2027_settings_page_assets' );

/**
 * Hand the settings-page URL autocomplete (js/repeater-field.js) its REST
 * search endpoint, nonce and site origin.
 *
 * @return void
 */
function cb_istp2027_settings_page_url_config() {
	if ( ! wp_script_is( 'cb-istp2027-settings-repeater', 'enqueued' ) ) {
		return;
	}

	wp_add_inline_style(
		'common',
		'.ui-autocomplete{position:absolute;z-index:100050;max-height:240px;overflow:auto;margin:0;padding:0;list-style:none;background:#fff;border:1px solid #8c8f94;box-shadow:0 2px 6px rgba(0,0,0,.15)}'
		. '.ui-autocomplete .ui-menu-item-wrapper{display:block;padding:6px 10px;cursor:pointer}'
		. '.ui-autocomplete .ui-state-active{background:#2271b1;color:#fff}'
		. '.ui-helper-hidden-accessible{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}'
	);

	wp_localize_script(
		'cb-istp2027-settings-repeater',
		'cbIstp2027UrlSearch',
		array(
			'endpoint' => esc_url_raw( rest_url( 'wp/v2/search' ) ),
			'nonce'    => wp_create_nonce( 'wp_rest' ),
			'origin'   => untrailingslashit( home_url() ),
		)
	);
}
add_action( 'admin_enqueue_scripts', 'cb_istp2027_settings_page_url_config', 20 );

/**
 * Render a single settings field — text/email/url input, a textarea, a
 * richtext classic editor, a gallery picker, or a generic repeater.
 *
 * @param array $args Field args: key, type, placeholder, description.
 * @return void
 */
function cb_istp2027_render_settings_field( $args ) {
	if ( 'gallery' === $args['type'] ) {
		cb_istp2027_render_gallery_field( $args );
		return;
	}

	if ( 'repeater' === $args['type'] ) {
		cb_istp2027_render_repeater_field( $args );
		return;
	}

	if ( 'richtext' === $args['type'] ) {
		cb_istp2027_render_richtext_field( $args );
		return;
	}

	if ( 'textarea' === $args['type'] || 'code' === $args['type'] ) {
		cb_istp2027_render_textarea_field( $args );
		return;
	}

	if ( 'checkbox' === $args['type'] ) {
		cb_istp2027_render_checkbox_field( $args );
		return;
	}

	if ( 'select' === $args['type'] ) {
		cb_istp2027_render_select_field( $args );
		return;
	}

	$value = cb_istp2027_get_setting( $args['key'] );
	?>
	<input
		type="<?php echo esc_attr( $args['type'] ); ?>"
		id="<?php echo esc_attr( $args['key'] ); ?>"
		name="<?php echo esc_attr( CB_ISTP2027_SETTINGS_OPTION ); ?>[<?php echo esc_attr( $args['key'] ); ?>]"
		value="<?php echo esc_attr( $value ); ?>"
		placeholder="<?php echo esc_attr( $args['placeholder'] ?? '' ); ?>"
		class="regular-text"
	>
	<?php
	if ( ! empty( $args['description'] ) ) {
		?>
		<p class="description"><?php echo esc_html( $args['description'] ); ?></p>
		<?php
	}
}

/**
 * Render a `textarea`- or `code`-type field — for multi-line values like a
 * postal address or a pasted vendor script. `<input type="textarea">` is not
 * a real input type (browsers silently degrade it to a single-line
 * `type="text"`), so this needs its own branch rather than falling through to
 * the generic input above.
 *
 * `code` differs only in presentation — monospace, no spellcheck/autocorrect,
 * and taller by default. The stored value is a plain string either way;
 * nothing here decides whether it's escaped on output, that's the caller's
 * job (see inc/head-tags.php, which prints the script slots verbatim).
 *
 * @param array $args Field args: key, type, placeholder, rows, description.
 * @return void
 */
function cb_istp2027_render_textarea_field( $args ) {
	$value   = cb_istp2027_get_setting( $args['key'] );
	$is_code = 'code' === $args['type'];
	?>
	<textarea
		id="<?php echo esc_attr( $args['key'] ); ?>"
		name="<?php echo esc_attr( CB_ISTP2027_SETTINGS_OPTION ); ?>[<?php echo esc_attr( $args['key'] ); ?>]"
		placeholder="<?php echo esc_attr( $args['placeholder'] ?? '' ); ?>"
		rows="<?php echo (int) ( $args['rows'] ?? ( $is_code ? 10 : 4 ) ); ?>"
		class="large-text"
		<?php if ( $is_code ) { ?>
		spellcheck="false"
		autocapitalize="off"
		autocomplete="off"
		style="font-family: Consolas, Monaco, monospace; font-size: 12px; white-space: pre; overflow-wrap: normal; overflow-x: auto;"
		<?php } ?>
	><?php echo esc_textarea( $value ); ?></textarea>
	<?php
	if ( ! empty( $args['description'] ) ) {
		?>
		<p class="description"><?php echo esc_html( $args['description'] ); ?></p>
		<?php
	}
}

/**
 * Render a `richtext`-type field — a full classic editor (wp_editor) for
 * values that need real formatting rather than plain paragraphs. Stored as
 * HTML like anything else; escape with wp_kses_post() on output.
 *
 * @param array $args Field args: key, rows, description.
 * @return void
 */
function cb_istp2027_render_richtext_field( $args ) {
	$value = cb_istp2027_get_setting( $args['key'] );
	wp_editor(
		$value,
		'cb_istp2027_' . $args['key'],
		array(
			'textarea_name' => sprintf( '%s[%s]', CB_ISTP2027_SETTINGS_OPTION, $args['key'] ),
			'textarea_rows' => $args['rows'] ?? 8,
			'media_buttons' => false,
		)
	);
	if ( ! empty( $args['description'] ) ) {
		?>
		<p class="description"><?php echo esc_html( $args['description'] ); ?></p>
		<?php
	}
}

/**
 * Render a `checkbox`-type field.
 *
 * An unticked checkbox posts nothing at all, which is indistinguishable from
 * "never saved" — so a paired hidden input submits '0' first and the checkbox
 * overwrites it with '1' when ticked. That's what makes a default-on checkbox
 * possible: absent means genuinely-never-saved (fall back to `default`),
 * '0' means deliberately unticked.
 *
 * Note this only works because cb_istp2027_get_setting() treats '' as
 * unset but returns '0' as-is — and '0' is falsey in PHP, so callers can just
 * test the returned value.
 *
 * @param array $args Field args: key, label, default, description.
 * @return void
 */
function cb_istp2027_render_checkbox_field( $args ) {
	$value = cb_istp2027_get_setting( $args['key'], $args['default'] ?? '0' );
	$name  = sprintf( '%s[%s]', CB_ISTP2027_SETTINGS_OPTION, $args['key'] );
	?>
	<input type="hidden" name="<?php echo esc_attr( $name ); ?>" value="0">
	<label>
		<input
			type="checkbox"
			id="<?php echo esc_attr( $args['key'] ); ?>"
			name="<?php echo esc_attr( $name ); ?>"
			value="1"
			<?php checked( '1', $value ); ?>
		>
		<?php echo esc_html( $args['checkbox_label'] ?? 'Enabled' ); ?>
	</label>
	<?php
	if ( ! empty( $args['description'] ) ) {
		?>
		<p class="description"><?php echo esc_html( $args['description'] ); ?></p>
		<?php
	}
}

/**
 * Render a `select`-type field: `options` is [ value => label ].
 *
 * @param array $args Field args: key, options, description.
 * @return void
 */
function cb_istp2027_render_select_field( $args ) {
	$value = cb_istp2027_get_setting( $args['key'], array_key_first( $args['options'] ) );
	$name  = sprintf( '%s[%s]', CB_ISTP2027_SETTINGS_OPTION, $args['key'] );
	?>
	<select id="<?php echo esc_attr( $args['key'] ); ?>" name="<?php echo esc_attr( $name ); ?>">
		<?php foreach ( $args['options'] as $option_value => $option_label ) { ?>
			<option value="<?php echo esc_attr( $option_value ); ?>" <?php selected( $value, $option_value ); ?>><?php echo esc_html( $option_label ); ?></option>
		<?php } ?>
	</select>
	<?php
	if ( ! empty( $args['description'] ) ) {
		?>
		<p class="description"><?php echo esc_html( $args['description'] ); ?></p>
		<?php
	}
}

/**
 * Render a `gallery`-type field — a hidden CSV-of-IDs input plus a
 * thumbnail strip, driven by core's native "Edit Gallery" frame
 * (wp.media.gallery.edit — the same UI as a Gallery block: hover-remove,
 * in-modal drag reorder, Add to Gallery panel). Selection order is the
 * display order; after that, each thumbnail is HTML5-draggable (see
 * js/gallery-field.js) to reorder without reopening the picker — dragging
 * updates both the DOM order and the hidden input's CSV value.
 *
 * @param array $args Field args: key, description.
 * @return void
 */
function cb_istp2027_render_gallery_field( $args ) {
	$ids = cb_istp2027_get_gallery_setting( $args['key'] );
	?>
	<div class="cb-istp2027-gallery-field">
		<input
			type="hidden"
			id="<?php echo esc_attr( $args['key'] ); ?>"
			name="<?php echo esc_attr( CB_ISTP2027_SETTINGS_OPTION ); ?>[<?php echo esc_attr( $args['key'] ); ?>]"
			value="<?php echo esc_attr( implode( ',', $ids ) ); ?>"
		>
		<ul class="cb-istp2027-gallery-field__preview" style="display: flex; flex-wrap: wrap; gap: 8px; padding: 0; margin: 0 0 8px; list-style: none;">
			<?php
			foreach ( $ids as $id ) {
				$thumb = wp_get_attachment_image_src( $id, 'thumbnail' );
				if ( ! $thumb ) {
					continue;
				}
				?>
				<li draggable="true" data-id="<?php echo esc_attr( $id ); ?>" style="cursor: grab;"><img src="<?php echo esc_url( $thumb[0] ); ?>" alt="" style="width: 80px; height: 80px; object-fit: contain; background: #fff; border: 1px solid #ccc; pointer-events: none;"></li>
				<?php
			}
			?>
		</ul>
		<?php if ( ! empty( $ids ) ) { ?>
			<p class="description" style="margin-top: -4px;"><?php esc_html_e( 'Drag thumbnails to reorder.', 'cb-istp2027' ); ?></p>
		<?php } ?>
		<p>
			<button type="button" class="button cb-istp2027-gallery-field__select">Edit Gallery</button>
			<button type="button" class="button cb-istp2027-gallery-field__clear">Clear</button>
		</p>
	</div>
	<?php
	if ( ! empty( $args['description'] ) ) {
		?>
		<p class="description"><?php echo esc_html( $args['description'] ); ?></p>
		<?php
	}
}

/**
 * Render a generic repeater field — rows of declaratively-configured
 * sub-fields (text, image, file or checkbox), driven by js/repeater-field.js for add/
 * remove/reorder and per-row media selection.
 *
 * Row indexes in submitted field names don't need to be sequential — the
 * Settings API stores whatever nested array PHP builds from the posted
 * field names, and PHP preserves array insertion (= form field submission
 * = DOM) order regardless of the actual key values, so JS reordering rows
 * in the DOM is enough; nothing needs renumbering.
 *
 * @param array $args Field args: key, sub_fields, description.
 * @return void
 */
function cb_istp2027_render_repeater_field( $args ) {
	$key        = $args['key'];
	$sub_fields = $args['sub_fields'];
	$rows       = cb_istp2027_get_repeater_setting( $key );
	?>
	<div class="cb-istp2027-settings-repeater" data-repeater-key="<?php echo esc_attr( $key ); ?>">
		<div style="display: flex; align-items: center; gap: 12px; padding: 0 12px; margin-bottom: 4px;">
			<span style="flex: none; width: 22px;"></span>
			<?php
			foreach ( $sub_fields as $sub_field ) {
				$fixed = array(
					'image'    => 64,
					'checkbox' => 56,
				);
				$width = isset( $fixed[ $sub_field['type'] ] ) ? 'flex: none; width: ' . $fixed[ $sub_field['type'] ] . 'px;' : 'flex: 1 1 0%; min-width: 0;';
				?>
			<span style="<?php echo esc_attr( $width ); ?> font-size: 12px; font-weight: 600; color: #1d2327;"><?php echo esc_html( $sub_field['label'] ); ?></span>
				<?php
			}
			?>
			<span style="flex: none; width: 92px;"></span>
		</div>
		<div class="cb-istp2027-settings-repeater__rows">
			<?php
			$number = 0;
			foreach ( $rows as $index => $row ) {
				++$number;
				echo cb_istp2027_render_repeater_row( $key, $index, $sub_fields, $row, $number ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped internally.
			}
			?>
		</div>
		<template class="cb-istp2027-settings-repeater__template">
			<?php echo cb_istp2027_render_repeater_row( $key, '__INDEX__', $sub_fields, array(), 0 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped internally. ?>
		</template>
		<p>
			<button type="button" class="button button-primary cb-istp2027-settings-repeater__add-row">Add row</button>
		</p>
	</div>
	<?php
	if ( ! empty( $args['description'] ) ) {
		?>
		<p class="description"><?php echo esc_html( $args['description'] ); ?></p>
		<?php
	}
}

/**
 * Render one repeater row's markup. Shared between already-saved rows and
 * the empty `<template>` row js/repeater-field.js clones for "Add row".
 *
 * @param string     $key        Repeater setting key.
 * @param int|string $index      Row index, or the literal '__INDEX__' placeholder.
 * @param array      $sub_fields Sub-field config: [ name => [ label, type ] ].
 * @param array      $row        Existing row values, keyed by sub-field name.
 * @param int        $number     1-based display position — purely visual, unrelated
 *                                to $index; js/repeater-field.js keeps it in sync
 *                                with DOM order after any add/remove/move.
 * @return string
 */
function cb_istp2027_render_repeater_row( $key, $index, $sub_fields, $row, $number ) {
	ob_start();
	?>
	<div class="cb-istp2027-settings-repeater__row" style="display: flex; align-items: flex-end; gap: 12px; border: 1px solid #ccc; padding: 12px; margin-bottom: 8px;">
		<span
			class="cb-istp2027-settings-repeater__number"
			style="flex: none; align-self: center; display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: #f0f0f1; font-size: 12px; font-weight: 600; color: #50575e;"
		><?php echo (int) $number; ?></span>
		<?php
		foreach ( $sub_fields as $sub_key => $sub_field ) {
			$name  = sprintf( '%s[%s][%s][%s]', CB_ISTP2027_SETTINGS_OPTION, $key, $index, $sub_key );
			$value = $row[ $sub_key ] ?? '';

			if ( 'image' === $sub_field['type'] ) {
				$thumb = $value ? wp_get_attachment_image_src( absint( $value ), 'thumbnail' ) : false;
				?>
			<div
				class="cb-istp2027-settings-repeater__image"
				style="flex: none; position: relative; width: 64px; height: 64px; background: #fff; border: 1px solid #ccc;"
			>
				<img
					src="<?php echo $thumb ? esc_url( $thumb[0] ) : ''; ?>"
					alt=""
					style="width: 100%; height: 100%; object-fit: contain; display: <?php echo $thumb ? 'block' : 'none'; ?>;"
				>
				<input
					type="hidden"
					class="cb-istp2027-settings-repeater__image-input"
					name="<?php echo esc_attr( $name ); ?>"
					value="<?php echo esc_attr( $value ); ?>"
				>
				<div style="position: absolute; inset: auto 0 0 0; display: flex; background: rgba(0, 0, 0, 0.6);">
					<button
						type="button"
						class="cb-istp2027-settings-repeater__select-image"
						data-select-label="Select <?php echo esc_attr( $sub_field['label'] ); ?>"
						title="<?php echo esc_attr( ( $thumb ? 'Replace ' : 'Select ' ) . $sub_field['label'] ); ?>"
						style="flex: 1; background: none; border: none; color: #fff; cursor: pointer; padding: 2px 0; font-size: 11px; line-height: 1;"
					>&#9998;</button>
					<button
						type="button"
						class="cb-istp2027-settings-repeater__clear-image"
						title="Clear"
						style="flex: 1; background: none; border: none; color: #fff; cursor: pointer; padding: 2px 0; font-size: 13px; line-height: 1; <?php echo $thumb ? '' : 'display: none;'; ?>"
					>&times;</button>
				</div>
			</div>
				<?php
			} elseif ( 'checkbox' === $sub_field['type'] ) {
				?>
			<span style="flex: none; width: 56px; text-align: center;">
				<input type="hidden" name="<?php echo esc_attr( $name ); ?>" value="0">
				<input
					type="checkbox"
					aria-label="<?php echo esc_attr( $sub_field['label'] ); ?>"
					name="<?php echo esc_attr( $name ); ?>"
					value="1"
					<?php checked( '1', (string) $value ); ?>
				>
			</span>
				<?php
			} elseif ( 'file' === $sub_field['type'] ) {
				$file_name = $value ? basename( get_attached_file( absint( $value ) ) ) : '';
				?>
			<div
				class="cb-istp2027-settings-repeater__file"
				style="flex: 1 1 0%; min-width: 0;"
			>
				<span
					class="cb-istp2027-settings-repeater__file-name"
					style="display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; margin-bottom: 4px;"
				><?php echo $file_name ? esc_html( $file_name ) : 'No file selected.'; ?></span>
				<input
					type="hidden"
					class="cb-istp2027-settings-repeater__image-input"
					name="<?php echo esc_attr( $name ); ?>"
					value="<?php echo esc_attr( $value ); ?>"
				>
				<button
					type="button"
					class="button cb-istp2027-settings-repeater__select-image"
					data-select-label="Select <?php echo esc_attr( $sub_field['label'] ); ?>"
					data-button-text="Use this file"
				>Select file</button>
				<button
					type="button"
					class="button cb-istp2027-settings-repeater__clear-image"
					<?php echo $file_name ? '' : 'style="display: none;"'; ?>
				>Clear</button>
			</div>
				<?php
			} else {
				$is_url = 'url' === $sub_field['type'];
				?>
			<input
				type="text"
				class="regular-text<?php echo $is_url ? ' cb-istp2027-url-input' : ''; ?>"
				<?php echo $is_url ? 'autocomplete="off" placeholder="Search pages, or paste a URL"' : ''; ?>
				style="flex: 1 1 0%; min-width: 0; width: 100%;"
				aria-label="<?php echo esc_attr( $sub_field['label'] ); ?>"
				name="<?php echo esc_attr( $name ); ?>"
				value="<?php echo esc_attr( $value ); ?>"
			>
				<?php
			}
		}
		?>
		<div class="cb-istp2027-settings-repeater__row-actions" style="flex: none; display: flex; gap: 4px;">
			<button type="button" class="button cb-istp2027-settings-repeater__move-up" title="Move up">&#9650;</button>
			<button type="button" class="button cb-istp2027-settings-repeater__move-down" title="Move down">&#9660;</button>
			<button type="button" class="button cb-istp2027-settings-repeater__remove-row" title="Remove">&times;</button>
		</div>
	</div>
	<?php
	return ob_get_clean();
}

/**
 * Settings page HTML — one tab per registered section, using
 * js/tabs.js's generic [data-tabs] contract (see that file's docblock)
 * rather than anything Settings-API-specific, so the same markup pattern
 * can be reused wherever tabs are next needed, including a future
 * block-editor equivalent.
 *
 * Replaces do_settings_sections() with a manual per-section loop — that
 * function always renders every section for a page in one continuous flow,
 * with no way to render one section at a time into its own tab panel.
 *
 * @return void
 */
function cb_istp2027_render_settings_page() {
	global $wp_settings_sections;

	$sections = $wp_settings_sections['theme-general-settings'] ?? array();
	?>
	<div class="wrap">
		<h1>Site-Wide Settings</h1>
		<form action="options.php" method="post">
			<?php settings_fields( 'cb_istp2027_settings' ); ?>
			<div class="cb-istp2027-tabs" data-tabs>
				<h2 class="nav-tab-wrapper" data-tabs-nav>
					<?php
					$is_first = true;
					foreach ( $sections as $section_id => $section ) {
						$class = 'nav-tab' . ( $is_first ? ' nav-tab-active' : '' );
						?>
					<a href="#" class="<?php echo esc_attr( $class ); ?>" data-tabs-target="<?php echo esc_attr( $section_id ); ?>"><?php echo esc_html( $section['title'] ); ?></a>
						<?php
						$is_first = false;
					}
					?>
				</h2>
				<?php
				$is_first = true;
				foreach ( $sections as $section_id => $section ) {
					?>
				<div class="cb-istp2027-tabs__panel" data-tabs-panel="<?php echo esc_attr( $section_id ); ?>" style="padding-top: 20px;" <?php echo $is_first ? '' : 'hidden'; ?>>
					<?php
					if ( is_callable( $section['callback'] ) ) {
						call_user_func( $section['callback'], $section );
					}
					?>
					<table class="form-table" role="presentation">
						<?php do_settings_fields( 'theme-general-settings', $section_id ); ?>
					</table>
				</div>
					<?php
					$is_first = false;
				}
				?>
			</div>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}
