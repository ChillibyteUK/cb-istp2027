<?php
/**
 * People: the Person post type's fields (admin meta box), its default Role
 * terms, and the markup for person cards and their modals, shared by every
 * block that shows people (blocks/people today; a by-role block later).
 *
 * The post type and Role taxonomy are registered in inc/posttypes.php and
 * inc/taxonomies.php; the country list and flag helpers are in
 * inc/countries.php.
 *
 * Fields: name = post title, photo = featured image, biography = the editor
 * content, plus post meta person_job_title, person_organisation and
 * person_country (a flag-icons code).
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

/**
 * Create the starting Role terms once (more can be added under People → Roles).
 *
 * @return void
 */
function cb_istp2027_seed_person_roles() {
	if ( get_option( 'cb_istp2027_person_roles_seeded' ) || ! taxonomy_exists( 'person_role' ) ) {
		return;
	}

	foreach ( array( 'Representatives', 'Moderator', 'Rapporteur' ) as $role ) {
		if ( ! term_exists( $role, 'person_role' ) ) {
			wp_insert_term( $role, 'person_role' );
		}
	}

	update_option( 'cb_istp2027_person_roles_seeded', 1 );
}
add_action( 'init', 'cb_istp2027_seed_person_roles', 20 );

/**
 * Register the person meta (also exposes it to the REST API).
 *
 * @return void
 */
function cb_istp2027_register_person_meta() {
	foreach ( array( 'person_job_title', 'person_organisation', 'person_country' ) as $key ) {
		register_post_meta(
			'person',
			$key,
			array(
				'type'              => 'string',
				'single'            => true,
				'show_in_rest'      => true,
				'sanitize_callback' => 'sanitize_text_field',
				'auth_callback'     => static function () {
					return current_user_can( 'edit_posts' );
				},
			)
		);
	}
}
add_action( 'init', 'cb_istp2027_register_person_meta' );

/**
 * Add the Details meta box to the Person editor.
 *
 * @return void
 */
function cb_istp2027_add_person_meta_box() {
	add_meta_box( 'cb-istp2027-person-details', 'Details', 'cb_istp2027_render_person_meta_box', 'person', 'normal', 'high' );
}
add_action( 'add_meta_boxes_person', 'cb_istp2027_add_person_meta_box' );

/**
 * Render the Details meta box.
 *
 * @param WP_Post $post Person being edited.
 * @return void
 */
function cb_istp2027_render_person_meta_box( $post ) {
	wp_nonce_field( 'cb_istp2027_person_details', 'cb_istp2027_person_nonce' );

	$job     = get_post_meta( $post->ID, 'person_job_title', true );
	$org     = get_post_meta( $post->ID, 'person_organisation', true );
	$country = get_post_meta( $post->ID, 'person_country', true );
	?>
	<p>
		<label for="person_job_title"><strong>Job title</strong> <span class="description">(shown under the name as their role)</span></label><br>
		<input type="text" class="widefat" id="person_job_title" name="person_job_title" value="<?php echo esc_attr( $job ); ?>">
	</p>
	<p>
		<label for="person_organisation"><strong>Organisation</strong></label><br>
		<input type="text" class="widefat" id="person_organisation" name="person_organisation" value="<?php echo esc_attr( $org ); ?>">
	</p>
	<p>
		<label for="person_country"><strong>Country</strong> <span class="description">(its flag is shown on their photo)</span></label><br>
		<select id="person_country" name="person_country">
			<option value="">— None —</option>
			<?php
			foreach ( cb_istp2027_countries() as $code => $name ) {
				?>
				<option value="<?php echo esc_attr( $code ); ?>" <?php selected( $country, $code ); ?>><?php echo esc_html( $name ); ?></option>
				<?php
			}
			?>
		</select>
	</p>
	<p class="description">The photo is the Featured image (right-hand panel); the biography is the main editor above.</p>
	<?php
}

/**
 * Save the Details meta box.
 *
 * @param int $post_id Person ID.
 * @return void
 */
function cb_istp2027_save_person_meta( $post_id ) {
	if ( ! isset( $_POST['cb_istp2027_person_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['cb_istp2027_person_nonce'] ) ), 'cb_istp2027_person_details' ) ) {
		return;
	}

	if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}

	foreach ( array( 'person_job_title', 'person_organisation' ) as $key ) {
		update_post_meta( $post_id, $key, isset( $_POST[ $key ] ) ? sanitize_text_field( wp_unslash( $_POST[ $key ] ) ) : '' );
	}

	$country = isset( $_POST['person_country'] ) ? sanitize_key( wp_unslash( $_POST['person_country'] ) ) : '';
	update_post_meta( $post_id, 'person_country', array_key_exists( $country, cb_istp2027_countries() ) ? $country : '' );
}
add_action( 'save_post_person', 'cb_istp2027_save_person_meta' );

/**
 * Markup for one person. By default a plain card (photo, flag, name, job
 * title, organisation). With $with_modal the card is a button that opens a
 * modal with their biography, and the modal markup follows it. Output inside
 * a list item by the people blocks.
 *
 * @param int  $person_id  Person post ID.
 * @param bool $with_modal Whether the card opens a biography modal.
 * @param string $variant   Optional modifier class, e.g. "small" for the compact programme card.
 * @return string Escaped HTML, or '' if the person isn't a published Person.
 */
function cb_istp2027_person_card( $person_id, $with_modal = false, $variant = '' ) {
	$person = get_post( $person_id );
	if ( ! $person || 'person' !== $person->post_type || 'publish' !== $person->post_status ) {
		return '';
	}

	$id      = (int) $person->ID;
	$name    = get_the_title( $person );
	$job     = get_post_meta( $id, 'person_job_title', true );
	$org     = get_post_meta( $id, 'person_organisation', true );
	$code    = get_post_meta( $id, 'person_country', true );
	$flag    = $code ? cb_istp2027_flag_url( $code ) : '';
	$country = $code ? cb_istp2027_country_name( $code ) : '';
	$bio     = trim( $person->post_content ) ? apply_filters( 'the_content', $person->post_content ) : '';
	// A counter keeps the modal ID unique even if one person is shown twice on a page.
	static $instance = 0;
	++$instance;
	$dialog = 'person-modal-' . $id . '-' . $instance;

	$photo = '';
	if ( has_post_thumbnail( $id ) ) {
		$photo = get_the_post_thumbnail( $id, 'medium_large', array( 'alt' => '' ) );
	}

	$flag_html = $flag ? '<span class="person__flag"><img src="' . esc_url( $flag ) . '" alt="' . esc_attr( $country ) . '" title="' . esc_attr( $country ) . '" width="24" height="18" loading="lazy"></span>' : '';

	ob_start();
	$card_inner = static function () use ( $photo, $flag_html, $name, $job, $org ) {
		?>
		<span class="person__photo">
			<?php echo $photo; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core output. ?>
			<?php echo $flag_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?>
		</span>
		<span class="person__name"><?php echo esc_html( $name ); ?></span>
		<?php if ( $job ) { ?>
			<span class="person__job"><?php echo esc_html( $job ); ?></span>
		<?php } ?>
		<?php if ( $org ) { ?>
			<span class="person__org"><?php echo esc_html( $org ); ?></span>
		<?php } ?>
		<?php
	};

	// No biography, nothing to open: a plain card, not a button.
	if ( ! $with_modal || ! $bio ) {
		?>
		<div class="person-card person-card--static<?php echo $variant ? esc_attr( ' person-card--' . $variant ) : ''; ?>">
			<?php $card_inner(); ?>
		</div>
		<?php
		return ob_get_clean();
	}
	?>
	<button type="button" class="person-card<?php echo $variant ? esc_attr( ' person-card--' . $variant ) : ''; ?><?php echo $bio ? ' person-card--has-bio' : ''; ?>" data-dialog-target="<?php echo esc_attr( $dialog ); ?>">
		<?php $card_inner(); ?>
	</button>
	<dialog id="<?php echo esc_attr( $dialog ); ?>" class="person-modal" aria-labelledby="<?php echo esc_attr( $dialog ); ?>-name">
		<button type="button" class="person-modal__close" data-dialog-close aria-label="Close">
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
		</button>
		<div class="person-modal__inner">
			<div class="person-modal__head">
				<div class="person__photo person-modal__photo">
					<?php echo $photo; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core output. ?>
					<?php echo $flag_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?>
				</div>
				<div class="person-modal__text">
					<h2 class="person-modal__name" id="<?php echo esc_attr( $dialog ); ?>-name"><?php echo esc_html( $name ); ?></h2>
					<?php if ( $job ) { ?>
						<p class="person-modal__job"><?php echo esc_html( $job ); ?></p>
					<?php } ?>
					<?php if ( $org ) { ?>
						<p class="person-modal__org"><?php echo esc_html( $org ); ?></p>
					<?php } ?>
				</div>
			</div>
			<?php if ( $bio ) { ?>
				<div class="person-modal__bio"><?php echo $bio; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the_content output. ?></div>
			<?php } ?>
		</div>
	</dialog>
	<?php
	return ob_get_clean();
}
