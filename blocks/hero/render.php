<?php
/**
 * Block template for Hero (inner-page hero). The Home/landing hero is the
 * separate Landing Hero block.
 *
 * @package cb-istp2027
 */

defined( 'ABSPATH' ) || exit;

$title       = $attributes['title'] ?? '';
$intro       = $attributes['intro'] ?? '';
$icon_id     = absint( $attributes['iconId'] ?? 0 );
$icon_url    = $icon_id ? wp_get_attachment_url( $icon_id ) : '';
$murmuration = ! empty( $attributes['murmuration'] );
$link_text   = $attributes['linkText'] ?? '';
$link_url    = $attributes['linkUrl'] ?? '';
$has_link    = $link_text && $link_url;

if ( ! $title && ! $intro && ! $has_link ) {
	return;
}

$button_classes = array(
	'primary'   => 'btn btn-primary',
	'secondary' => 'btn',
	'light'     => 'btn btn-light',
);
$button_class   = $button_classes[ $attributes['buttonStyle'] ?? 'primary' ] ?? $button_classes['primary'];

$wrapper_args = array( 'class' => 'page-hero' . ( $murmuration ? ' page-hero--murmuration' : '' ) );
if ( $murmuration ) {
	$wrapper_args['data-murmuration'] = '';

	// The flock engine is its own bundle, loaded only on pages that use it.
	$murmuration_rel = '/js/murmuration.min.js';
	if ( file_exists( get_theme_file_path( $murmuration_rel ) ) ) {
		wp_enqueue_script( 'cb-istp2027-murmuration', get_theme_file_uri( $murmuration_rel ), array(), filemtime( get_theme_file_path( $murmuration_rel ) ), true );
	}
}

// In the delegate portal (/portal/ and its children) the hero starts with a "Back to ISTP 2027" link, instead of breadcrumbs.
$in_portal = cb_istp2027_is_portal();

// Breadcrumbs: Home / Parent / … / This page. Only on sub-pages (3+ items), unless switched off.
$crumbs = array();
if ( ! $in_portal && ( $attributes['breadcrumbs'] ?? true ) ) {
	$crumbs = cb_istp2027_get_breadcrumbs();
	if ( count( $crumbs ) < 3 ) {
		$crumbs = array();
	}
}

$wrapper_attributes = get_block_wrapper_attributes( $wrapper_args );
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() already escapes. ?>>
	<?php
	if ( $murmuration ) {
		?>
		<canvas class="page-hero__flock" aria-hidden="true"></canvas>
		<?php
	}
	?>
	<?php
	if ( $in_portal ) {
		?>
		<div class="container page-hero__back">
			<a href="<?php echo esc_url( home_url( '/' ) ); ?>">
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
				Back to ISTP 2027
			</a>
		</div>
		<?php
	}
	?>
	<div class="container page-hero__inner">
		<div class="page-hero__text">
			<?php
			if ( $crumbs ) {
				?>
				<nav class="page-hero__crumbs" aria-label="Breadcrumb">
					<ol itemscope itemtype="https://schema.org/BreadcrumbList">
						<?php
						foreach ( $crumbs as $index => $crumb ) {
							?>
							<li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
								<?php
								if ( ! empty( $crumb['url'] ) ) {
									?>
									<a href="<?php echo esc_url( $crumb['url'] ); ?>" itemprop="item"><span itemprop="name"><?php echo esc_html( $crumb['label'] ); ?></span></a>
									<?php
								} else {
									?>
									<span itemprop="name" aria-current="page"><?php echo esc_html( $crumb['label'] ); ?></span>
									<?php
								}
								?>
								<meta itemprop="position" content="<?php echo esc_attr( $index + 1 ); ?>">
							</li>
							<?php
						}
						?>
					</ol>
				</nav>
				<?php
			}

			if ( $icon_url ) {
				// Root-relative so the mask isn't a cross-origin fetch on a second hostname.
				?>
				<span class="page-hero__icon" style="--icon-url: url('<?php echo esc_url( wp_make_link_relative( $icon_url ) ); ?>')" aria-hidden="true"></span>
				<?php
			}

			if ( $title ) {
				?>
				<h1 class="page-hero__title"><?php echo esc_html( $title ); ?></h1>
				<?php
			}

			if ( $intro ) {
				?>
				<p class="lede page-hero__intro"><?php echo esc_html( $intro ); ?></p>
				<?php
			}

			if ( $has_link ) {
				?>
				<a class="page-hero__button <?php echo esc_attr( $button_class ); ?>" href="<?php echo esc_url( $link_url ); ?>"<?php echo ! empty( $attributes['linkTarget'] ) ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>><?php echo cb_istp2027_is_external_url( $link_url ) ? cb_istp2027_external_link_icon() : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?><?php echo esc_html( $link_text ); ?></a>
				<?php
			}
			?>
		</div>
		<?php
		if ( $murmuration ) {
			// Empty box: on narrow screens the flock is drawn into this space below the text.
			?>
			<div class="page-hero__murmur" aria-hidden="true"></div>
			<?php
		}
		?>
	</div>
	<?php
	if ( $murmuration ) {
		?>
		<button class="page-hero__motion" type="button">
			<svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><rect x="2" y="1" width="3.5" height="12" fill="currentColor" /><rect x="8.5" y="1" width="3.5" height="12" fill="currentColor" /></svg>
			<span class="page-hero__motion-label">Pause animation</span>
		</button>
		<?php
	}
	?>
</section>
