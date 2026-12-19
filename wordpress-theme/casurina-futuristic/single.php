<?php
/**
 * Single Post Template.
 *
 * @package CasurinaFuturistic
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
get_header();
?>
<section class="cf-container cf-page-wrap">
	<?php
	while ( have_posts() ) :
		the_post();
		?>
		<article id="post-<?php the_ID(); ?>" <?php post_class( 'cf-page-article' ); ?>>
			<header class="cf-page-head">
				<p class="cf-eyebrow"><?php echo esc_html( get_the_date() ); ?></p>
				<h1><?php the_title(); ?></h1>
			</header>
			<?php if ( has_post_thumbnail() ) : ?>
				<div class="cf-post-hero"><?php the_post_thumbnail( 'large' ); ?></div>
			<?php endif; ?>
			<div class="cf-page-content"><?php the_content(); ?></div>
		</article>
		<?php
	endwhile;
	?>
</section>
<?php
get_footer();
