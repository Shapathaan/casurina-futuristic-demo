<?php
/**
 * WooCommerce Product Archive Wrapper (Shop, Categories, Tags).
 *
 * Delegates rendering to native WooCommerce hooks so sorting, filters,
 * pagination, swatches, and plugins continue operating cleanly.
 *
 * @package CasurinaFuturistic
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
get_header();
?>
<section class="cf-container cf-wc-archive">
	<?php
	if ( function_exists( 'woocommerce_content' ) ) {
		woocommerce_content();
	}
	?>
</section>
<?php
get_footer();
