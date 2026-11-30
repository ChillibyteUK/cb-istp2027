<?php
/**
 * Page template.
 *
 * Most projects build page layouts from native blocks rather than the_content()
 * directly — override this per project as needed.
 *
 * @package cb-istp2027
 */

get_header();
?>

<?php
// No wrapper: full-width blocks (Hero etc.) provide their own .container for their
// content. Plain core blocks are constrained by the `main > :not(section)` rule
// in src/css/layout.css.
while ( have_posts() ) {
	the_post();
	the_content();
}
?>

<?php
get_footer();
