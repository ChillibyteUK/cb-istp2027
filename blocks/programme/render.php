<?php
/**
 * Block template for Programme — a tab per day, each a list of timed events.
 * An event with details or people opens like an accordion; people are small
 * cards that open their bio (cb_istp2027_person_card() with the 'small' variant).
 * Without JS every day shows one after another (src/js/programme.js adds the tabs).
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$days = array_values(
	array_filter(
		(array) ( $attributes['days'] ?? array() ),
		static function ( $day ) {
			return ! empty( $day['events'] );
		}
	)
);
if ( ! $days ) {
	return;
}

$pdf_id  = absint( $attributes['pdf'] ?? 0 );
$pdf_url = $pdf_id ? wp_get_attachment_url( $pdf_id ) : '';
$uid     = 'programme-' . wp_unique_id();

$fmt_time = static function ( $time ) {
	return preg_match( '/^\d{1,2}:\d{2}$/', (string) $time ) ? $time : '';
};

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'programme' ) );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<div class="container">
		<div class="programme__tabs" role="tablist" aria-label="<?php esc_attr_e( 'Programme days', 'cb-istp2027' ); ?>" hidden>
			<?php
			foreach ( $days as $i => $day ) {
				?>
				<button type="button" role="tab" class="programme__tab" id="<?php echo esc_attr( "$uid-tab-$i" ); ?>" aria-controls="<?php echo esc_attr( "$uid-panel-$i" ); ?>" aria-selected="<?php echo 0 === $i ? 'true' : 'false'; ?>"<?php echo 0 === $i ? '' : ' tabindex="-1"'; ?>><?php
				$long  = (string) ( $day['label'] ?? '' );
				$short = (string) ( $day['shortLabel'] ?? mb_substr( $long, 0, 3 ) );
				if ( '' === $short || $short === $long ) {
					echo esc_html( $long );
				} else {
					echo '<span class="programme__tab-long">' . esc_html( $long ) . '</span><span class="programme__tab-short" aria-hidden="true">' . esc_html( $short ) . '</span>';
				}
				?></button>
				<?php
			}
			?>
		</div>

		<?php
		foreach ( $days as $i => $day ) {
			?>
			<div class="programme__panel" role="tabpanel" id="<?php echo esc_attr( "$uid-panel-$i" ); ?>" aria-labelledby="<?php echo esc_attr( "$uid-tab-$i" ); ?>">
				<h2 class="programme__day-title"><?php echo esc_html( $day['label'] ?? '' ); ?></h2>
				<ol class="programme__events" data-accordion>
					<?php
					foreach ( (array) $day['events'] as $event ) {
						$title = trim( (string) ( $event['title'] ?? '' ) );
						if ( '' === $title ) {
							continue;
						}
						$start   = $fmt_time( $event['start'] ?? '' );
						$end     = $fmt_time( $event['end'] ?? '' );
						$summary = trim( (string) ( $event['summary'] ?? '' ) );
						$details = trim( (string) ( $event['details'] ?? '' ) );
						$people  = '';
						foreach ( array_unique( array_filter( array_map( 'absint', (array) ( $event['people'] ?? array() ) ) ) ) as $person_id ) {
							$card = cb_istp2027_person_card( $person_id, true, 'small' );
							if ( $card ) {
								$people .= '<li class="programme__person">' . $card . '</li>';
							}
						}
						$expandable = $details || $people;
						$time_html  = '';
						if ( $start ) {
							$time_html = '<time class="programme__time" datetime="' . esc_attr( $start ) . '">' . esc_html( $start ) . '</time>';
							if ( $end ) {
								$time_html .= '<span class="programme__time-sep" aria-hidden="true"> &ndash; </span><span class="screen-reader-text"> ' . esc_html__( 'to', 'cb-istp2027' ) . ' </span><time datetime="' . esc_attr( $end ) . '">' . esc_html( $end ) . '</time>';
							}
							$time_html = '<span class="programme__when">' . $time_html . '</span>';
						}
						$head = $time_html
							. '<span class="programme__what"><span class="programme__title">' . esc_html( $title ) . '</span>'
							. ( $summary ? '<span class="programme__summary">' . esc_html( $summary ) . '</span>' : '' )
							. '</span>';
						?>
						<li class="programme__event">
							<?php
							if ( $expandable ) {
								?>
								<details class="programme__details">
									<summary class="programme__head">
										<?php echo $head; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?>
										<svg class="programme__chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
									</summary>
									<div class="programme__body">
										<?php
										if ( $details ) {
											echo wp_kses_post( wpautop( esc_html( $details ) ) );
										}
										if ( $people ) {
											?>
											<ul class="programme__people"><?php echo $people; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in cb_istp2027_person_card(). ?></ul>
											<?php
										}
										?>
									</div>
								</details>
								<?php
							} else {
								?>
								<div class="programme__head"><?php echo $head; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?></div>
								<?php
							}
							?>
						</li>
						<?php
					}
					?>
				</ol>
			</div>
			<?php
		}

		if ( $pdf_url ) {
			?>
			<p class="programme__download"><a class="btn programme__download-btn" href="<?php echo esc_url( $pdf_url ); ?>" download><?php echo str_replace( '<svg', '<svg class="programme__download-icon" aria-hidden="true"', get_icon( 'file-pdf' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- theme SVG file. ?><?php echo esc_html( $attributes['pdfLabel'] ?: __( 'Download the full programme (PDF)', 'cb-istp2027' ) ); ?></a></p>
			<?php
		}

		?>
	</div>
</section>
