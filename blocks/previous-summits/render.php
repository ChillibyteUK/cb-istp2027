<?php
/**
 * Block template for Previous Summit Cards — one card per summit: image,
 * "Title • Country", "City • Dates", themes, summary, website link, and a
 * collapsible (native <details>) list of document links with type and size.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$label = $attributes['documentsLabel'] ?? 'Outcomes & reports';

$summits = array_values(
	array_filter(
		(array) ( $attributes['summits'] ?? array() ),
		static function ( $summit ) {
			return ! empty( $summit['title'] ) || ! empty( $summit['country'] ) || ! empty( $summit['summary'] );
		}
	)
);

if ( ! $summits ) {
	return;
}

/**
 * Join non-empty parts with a dot separator.
 *
 * @param string[] $parts Plain-text parts.
 * @return string Escaped HTML.
 */
$join_dot = static function ( $parts ) {
	$parts = array_values( array_filter( array_map( 'trim', $parts ) ) );
	return implode( '<span class="summit__dot" aria-hidden="true"></span>', array_map( 'esc_html', $parts ) );
};

$file_icon = '<svg class="summit__file-icon" width="12" height="16" viewBox="0 0 12 16" fill="currentColor" aria-hidden="true"><path d="M2 14.5C1.725 14.5 1.5 14.275 1.5 14V2C1.5 1.725 1.725 1.5 2 1.5H7V4C7 4.55312 7.44688 5 8 5H10.5V14C10.5 14.275 10.275 14.5 10 14.5H2V14.5M2 0C0.896875 0 0 0.896875 0 2V14C0 15.1031 0.896875 16 2 16H10C11.1031 16 12 15.1031 12 14V4.82812C12 4.29688 11.7906 3.7875 11.4156 3.4125L8.58438 0.584375C8.20938 0.209375 7.70312 0 7.17188 0H2V0M3.75 8C3.33437 8 3 8.33438 3 8.75C3 9.16562 3.33437 9.5 3.75 9.5H8.25C8.66562 9.5 9 9.16562 9 8.75C9 8.33438 8.66562 8 8.25 8H3.75V8M3.75 11C3.33437 11 3 11.3344 3 11.75C3 12.1656 3.33437 12.5 3.75 12.5H8.25C8.66562 12.5 9 12.1656 9 11.75C9 11.3344 8.66562 11 8.25 11H3.75V11"/></svg>';

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'summits' ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<ul class="summits__list" data-accordion>
			<?php
			foreach ( $summits as $index => $summit ) {
				$image_id = absint( $summit['image'] ?? 0 );
				$heading  = $join_dot( array( $summit['title'] ?? '', $summit['country'] ?? '' ) );
				$where    = $join_dot( array( $summit['city'] ?? '', $summit['dates'] ?? '' ) );
				$themes   = array_values( array_filter( array_map( 'trim', preg_split( '/\R/', $summit['themes'] ?? '' ) ) ) );
				$summary  = $summit['summary'] ?? '';

				// Website link: underlined text link; external sites get the "opens elsewhere" icon, the rest the arrow.
				$link_text = $summit['linkText'] ?? '';
				$link_url  = $summit['link'] ?? '';
				$link_html = '';
				if ( $link_text && $link_url ) {
					$link_html = '<a class="link-arrow" href="' . esc_url( $link_url ) . '"' . ( ! empty( $summit['linkTarget'] ) ? ' target="_blank" rel="noopener noreferrer"' : '' ) . '>' . esc_html( $link_text ) . ( cb_istp2027_is_external_url( $link_url ) ? cb_istp2027_external_link_icon() : cb_istp2027_link_arrow_icon() ) . '</a>';
				}

				// Documents: an uploaded file wins over the URL; show its type and size.
				$docs = array();
				foreach ( (array) ( $summit['documents'] ?? array() ) as $doc ) {
					$file_id = absint( $doc['file'] ?? 0 );
					$url     = $file_id ? wp_get_attachment_url( $file_id ) : ( $doc['link'] ?? '' );
					$title   = $doc['linkText'] ?? '';
					if ( ! $title && $file_id ) {
						$title = get_the_title( $file_id );
					}
					if ( ! $url || ! $title ) {
						continue;
					}

					$meta = '';
					if ( $file_id ) {
						$path = get_attached_file( $file_id );
						$ext  = strtoupper( pathinfo( (string) $path, PATHINFO_EXTENSION ) );
						$size = $path && file_exists( $path ) ? size_format( filesize( $path ) ) : '';
						$meta = trim( $ext . ( $ext && $size ? ' · ' : '' ) . $size );
					}

					$docs[] = array(
						'url'    => $url,
						'title'  => $title,
						'meta'   => $meta,
						'target' => ! $file_id && ! empty( $doc['linkTarget'] ),
						'ext'    => ! $file_id && cb_istp2027_is_external_url( $url ),
					);
				}
				?>
				<li class="summit reveal" style="--reveal-delay: <?php echo esc_attr( min( $index % 3, 5 ) * 0.1 ); ?>s">
					<?php
					if ( $image_id ) {
						?>
						<div class="summit__media"><?php echo wp_get_attachment_image( $image_id, 'medium_large', false, array( 'alt' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core output. ?></div>
						<?php
					}
					?>
					<div class="summit__body">
						<?php
						if ( $heading ) {
							?>
							<h3 class="summit__title"><?php echo $heading; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in $join_dot. ?></h3>
							<?php
						}

						if ( $where ) {
							?>
							<p class="summit__where"><?php echo $where; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in $join_dot. ?></p>
							<?php
						}

						if ( $themes ) {
							?>
							<div class="summit__themes">
								<p class="summit__label"><?php echo esc_html( count( $themes ) > 1 ? 'Themes' : 'Theme' ); ?></p>
								<ul>
									<?php
									foreach ( $themes as $theme ) {
										?>
										<li><?php echo esc_html( $theme ); ?></li>
										<?php
									}
									?>
								</ul>
							</div>
							<?php
						}

						if ( $summary ) {
							?>
							<div class="summit__summary"><?php echo wp_kses_post( wpautop( esc_html( $summary ) ) ); ?></div>
							<?php
						}

						if ( $link_html ) {
							?>
							<p class="summit__link"><?php echo $link_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?></p>
							<?php
						}
						?>
					</div>
					<?php
					if ( $docs ) {
						?>
						<details class="summit__docs">
							<summary>
								<span class="summit__docs-label"><?php echo esc_html( $label ); ?></span>
								<span class="summit__docs-count" aria-hidden="true"><?php echo (int) count( $docs ); ?></span>
								<svg class="summit__chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
							</summary>
							<ul class="summit__doc-list">
								<?php
								foreach ( $docs as $doc ) {
									?>
									<li>
										<a class="summit__doc" href="<?php echo esc_url( $doc['url'] ); ?>"<?php echo $doc['target'] ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>>
											<?php echo $file_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
											<span class="summit__doc-title"><?php echo esc_html( $doc['title'] ); ?></span>
											<?php
											if ( $doc['meta'] ) {
												?>
												<span class="summit__doc-meta"><?php echo esc_html( $doc['meta'] ); ?></span>
												<?php
											} elseif ( $doc['ext'] ) {
												echo cb_istp2027_external_link_icon(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG.
											}
											?>
										</a>
									</li>
									<?php
								}
								?>
							</ul>
						</details>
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
