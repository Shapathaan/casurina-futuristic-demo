<?php
/**
 * Generic WooCommerce fallback wrapper.
 *
 * @package CasurinaFuturistic
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
get_header();
?>
<section class="cf-container cf-wc-generic">
	<?php
	if ( function_exists( 'woocommerce_content' ) ) {
		woocommerce_content();
	}
	?>
</section>
<?php
get_footer();
