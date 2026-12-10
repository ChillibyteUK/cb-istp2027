<?php
/**
 * Block template for Documents — a list of documents in one or two columns.
 * Each is an uploaded file (shown with its type and size, with a download link)
 * or a URL (a link, with the arrow-in-a-box icon when it goes to another site).
 * A file wins over the URL, as in the Previous Summit Cards documents.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$title   = $attributes['title'] ?? '';
$columns = '1' === ( $attributes['columns'] ?? '2' ) ? '1' : '2';

$docs = array();
foreach ( (array) ( $attributes['items'] ?? array() ) as $item ) {
	$file_id = absint( $item['file'] ?? 0 );
	$url     = $file_id ? wp_get_attachment_url( $file_id ) : ( $item['url'] ?? '' );
	$name    = trim( $item['title'] ?? '' );
	if ( ! $name && $file_id ) {
		$name = get_the_title( $file_id );
	}
	if ( ! $url || ! $name ) {
		continue;
	}

	$meta = '';
	if ( $file_id ) {
		$path = get_attached_file( $file_id );
		$ext  = strtoupper( pathinfo( (string) $path, PATHINFO_EXTENSION ) );
		$size = $path && file_exists( $path ) ? size_format( filesize( $path ) ) : '';
		$meta = trim( $ext . ( $ext && $size ? ' · ' : '' ) . $size );
	}

	$external = ! $file_id && cb_istp2027_is_external_url( $url );
	$host     = $external ? preg_replace( '/^www\./', '', (string) wp_parse_url( $url, PHP_URL_HOST ) ) : '';

	$docs[] = array(
		'name'        => $name,
		'description' => trim( $item['description'] ?? '' ),
		'byline'      => array_filter( array( trim( $item['source'] ?? '' ), trim( $item['date'] ?? '' ) ) ),
		'url'         => $url,
		'is_file'     => (bool) $file_id,
		'meta'        => $meta,
		'external'    => $external,
		'host'        => $host,
	);
}

if ( ! $title && ! $docs ) {
	return;
}

// Document titles sit one level under the block's title; with no block title they are the h2s.
$doc_level = $title ? 'h3' : 'h2';

$file_icon     = '<svg class="doc__icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6"/></svg>';
$download_icon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>';

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'documents' . ( '1' === $columns ? ' documents--cols-1' : '' ) ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<?php
		if ( $title ) {
			?>
			<h2 class="documents__title reveal"><?php echo esc_html( $title ); ?></h2>
			<?php
		}

		if ( $docs ) {
			?>
			<ul class="documents__list">
				<?php
				foreach ( $docs as $index => $doc ) {
					?>
					<li class="doc reveal" style="--reveal-delay: <?php echo esc_attr( min( $index % 2, 5 ) * 0.1 ); ?>s">
						<?php echo $file_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
						<div class="doc__body">
							<<?php echo esc_attr( $doc_level ); ?> class="doc__name"><?php echo esc_html( $doc['name'] ); ?></<?php echo esc_attr( $doc_level ); ?>>
							<?php
							if ( $doc['byline'] ) {
								?>
								<p class="doc__byline"><?php echo esc_html( implode( ' · ', $doc['byline'] ) ); ?></p>
								<?php
							}

							if ( $doc['description'] ) {
								?>
								<p class="doc__description"><?php echo esc_html( $doc['description'] ); ?></p>
								<?php
							}
							?>
							<p class="doc__action">
								<?php
								if ( $doc['is_file'] ) {
									?>
									<a class="doc__link" href="<?php echo esc_url( $doc['url'] ); ?>" download>
										<?php echo $download_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
										<span><?php esc_html_e( 'Download', 'cb-istp2027' ); ?><span class="screen-reader-text"> <?php echo esc_html( $doc['name'] ); ?></span></span>
									</a>
									<?php
									if ( $doc['meta'] ) {
										?>
										<span class="doc__filemeta"><?php echo esc_html( $doc['meta'] ); ?></span>
										<?php
									}
								} elseif ( $doc['external'] ) {
									?>
									<a class="doc__link" href="<?php echo esc_url( $doc['url'] ); ?>" target="_blank" rel="noopener noreferrer">
										<span><?php echo esc_html( $doc['host'] ? $doc['host'] : __( 'Visit website', 'cb-istp2027' ) ); ?><span class="screen-reader-text"> <?php echo esc_html( $doc['name'] ); ?> (<?php esc_html_e( 'opens in a new tab', 'cb-istp2027' ); ?>)</span></span>
										<?php echo cb_istp2027_external_link_icon(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
									</a>
									<?php
								} else {
									?>
									<a class="doc__link link-arrow" href="<?php echo esc_url( $doc['url'] ); ?>">
										<span><?php esc_html_e( 'Read more', 'cb-istp2027' ); ?><span class="screen-reader-text"> <?php echo esc_html( $doc['name'] ); ?></span></span>
										<?php echo cb_istp2027_link_arrow_icon(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
									</a>
									<?php
								}
								?>
							</p>
						</div>
					</li>
					<?php
				}
				?>
			</ul>
			<?php
		}
		?>
	</div>
</section>
