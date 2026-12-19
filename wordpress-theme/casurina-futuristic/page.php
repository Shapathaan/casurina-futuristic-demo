<?php
/**
 * Page Template — Preserves native WooCommerce Cart, Checkout, My Account,
 * payment gateway SDKs/iframes, coupons, and Gutenberg blocks cleanly.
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
				<h1><?php the_title(); ?></h1>
			</header>
			<div class="cf-page-content">
				<?php the_content(); ?>
			</div>
		</article>
		<?php
	endwhile;
	?>
</section>
<?php
get_footer();
