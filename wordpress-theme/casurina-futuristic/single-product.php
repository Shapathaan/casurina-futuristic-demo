<?php
/**
 * WooCommerce Single Product Wrapper.
 *
 * Preserves native product galleries, variable Color/Size attributes,
 * stock status, reviews, schema markup, and Add to Cart form.
 *
 * @package CasurinaFuturistic
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
get_header();
?>
<section class="cf-container cf-wc-single">
	<?php
	if ( function_exists( 'woocommerce_content' ) ) {
		woocommerce_content();
	}
	?>
</section>
<?php
get_footer();
