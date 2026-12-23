<?php
/**
 * Project-specific helpers.
 *
 * Reusable functions that only make sense for this project (unlike
 * inc/utilities.php, which stays project-agnostic). Add to this file rather
 * than scattering one-off functions across templates.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

/**
 * Excerpt derived from the post's own content, ignoring the manual excerpt
 * field entirely.
 *
 * Unlike get_the_excerpt() (which prefers a hand-written excerpt that may be
 * stale, empty, or auto-filled by an SEO plugin), this always reads
 * post_content: block delimiters, shortcodes and tags are stripped, whitespace
 * collapsed, and the remainder trimmed to $length words. Returns '' when the
 * post has no readable text (e.g. an empty placeholder), so callers can hide
 * the excerpt element altogether.
 *
 * @param int|WP_Post|null $post   Post to excerpt. Defaults to the loop post.
 * @param int               $length Words to keep.
 * @return string Plain-text excerpt (unescaped — escape at output).
 */
function cb_istp2027_content_excerpt( $post = null, $length = 30 ) {
	$post = get_post( $post );

	if ( ! $post ) {
		return '';
	}

	$text = strip_shortcodes( $post->post_content );
	$text = excerpt_remove_blocks( $text );
	$text = wp_strip_all_tags( $text );
	$text = trim( preg_replace( '/\s+/', ' ', $text ) );

	if ( '' === $text ) {
		return '';
	}

	return wp_trim_words( $text, absint( $length ), '…' );
}

/**
 * The partner logos from Site-Wide Settings → Footer, in their saved order, as
 * a <ul>. Shared by the footer and the Logo Strip block so the two always match.
 * The logos are white SVGs, so they need a dark background.
 *
 * @param string $class Class for the <ul>.
 * @return string Escaped HTML, or '' when no logos are set.
 */
function cb_istp2027_footer_logos_html( $class, $colour = false ) {
	$items = '';

	foreach ( cb_istp2027_get_repeater_setting( 'footer_logos' ) as $footer_logo ) {
		// The Logo Strip block sits on white, so it prefers the colour version when one is set.
		$logo_id = absint( ( $colour ? $footer_logo['logo_colour'] ?? 0 : 0 ) ?: ( $footer_logo['logo'] ?? 0 ) );
		if ( ! $logo_id ) {
			continue;
		}

		// Alt text comes from the image itself (Media Library); the logo's name in settings is only the fallback if that's empty.
		$logo_alt = trim( (string) get_post_meta( $logo_id, '_wp_attachment_image_alt', true ) );
		$items   .= '<li>' . wp_get_attachment_image( $logo_id, 'medium', false, array( 'alt' => $logo_alt ? $logo_alt : ( $footer_logo['name'] ?? '' ) ) ) . '</li>';
	}

	return $items ? '<ul class="' . esc_attr( $class ) . '">' . $items . '</ul>' : '';
}

/**
 * The HTML id of an FAQ block: its own HTML anchor if one is set, otherwise a
 * slug of its title. The FAQ block and the FAQ Jump Links block both use this
 * so the links always match the sections.
 *
 * @param array $attributes FAQ block attributes.
 * @return string
 */
function cb_istp2027_faq_anchor( $attributes ) {
	if ( ! empty( $attributes['anchor'] ) ) {
		return sanitize_title( $attributes['anchor'] );
	}

	return sanitize_title( $attributes['title'] ?? '' );
}

/**
 * The FAQ topics on a page (title + anchor id), in page order, found by
 * walking the page's own blocks — including FAQ blocks nested in groups.
 *
 * @param int $post_id Page ID.
 * @return array[] Each ['title' => string, 'id' => string].
 */
function cb_istp2027_faq_topics( $post_id ) {
	$post = get_post( $post_id );
	if ( ! $post ) {
		return array();
	}

	$topics = array();
	$walk   = static function ( $blocks ) use ( &$walk, &$topics ) {
		foreach ( $blocks as $block ) {
			if ( 'cb-istp2027/faq' === ( $block['blockName'] ?? '' ) && ! empty( $block['attrs']['title'] ) ) {
				$topics[] = array(
					'title' => $block['attrs']['title'],
					'id'    => cb_istp2027_faq_anchor( $block['attrs'] ),
				);
			}

			if ( ! empty( $block['innerBlocks'] ) ) {
				$walk( $block['innerBlocks'] );
			}
		}
	};
	$walk( parse_blocks( $post->post_content ) );

	return $topics;
}

