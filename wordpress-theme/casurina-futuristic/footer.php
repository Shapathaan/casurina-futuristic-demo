<?php
/**
 * Theme Footer
 *
 * @package CasurinaFuturistic
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
$cf_theme_uri = get_template_directory_uri();
$cf_pay_img   = $cf_theme_uri . '/assets/images/guaranteed-safe-checkout-filled.png';
?>
</main>

<footer class="cf-footer">
	<div class="cf-footer-grid">
		<div class="cf-footer-brand">
			<div class="cf-footer-wm">
				<strong>CASURINA</strong>
				<span>• LINGERIE •</span>
			</div>
			<p><?php esc_html_e( 'Comfort-first cotton intimate wear & matching sets designed in Mumbai.', 'casurina-futuristic' ); ?></p>
			<p class="cf-footer-addr"><?php esc_html_e( '100A Om Hira Panna Mall, Oshiwara, Jogeshwari West, Mumbai, Maharashtra 400102 · Mon–Fri 09:00 AM–06:00 PM IST', 'casurina-futuristic' ); ?></p>
		</div>

		<div class="cf-footer-col">
			<h4><?php esc_html_e( 'Category', 'casurina-futuristic' ); ?></h4>
			<ul>
				<li><a href="<?php echo esc_url( home_url( '/product-category/bra/' ) ); ?>"><?php esc_html_e( 'Bras', 'casurina-futuristic' ); ?></a></li>
				<li><a href="<?php echo esc_url( home_url( '/product-category/panty/' ) ); ?>"><?php esc_html_e( 'Panty', 'casurina-futuristic' ); ?></a></li>
				<li><a href="<?php echo esc_url( home_url( '/product-category/two-pieces-set/' ) ); ?>"><?php esc_html_e( 'Two Piece Set', 'casurina-futuristic' ); ?></a></li>
				<li><a href="<?php echo esc_url( home_url( '/product-category/sports-wear/' ) ); ?>"><?php esc_html_e( 'Sports Wear', 'casurina-futuristic' ); ?></a></li>
			</ul>
		</div>

		<div class="cf-footer-col">
			<h4><?php esc_html_e( 'Company Info', 'casurina-futuristic' ); ?></h4>
			<ul>
				<li><a href="<?php echo esc_url( home_url( '/about-us/' ) ); ?>"><?php esc_html_e( 'About Us', 'casurina-futuristic' ); ?></a></li>
				<li><a href="<?php echo esc_url( home_url( '/customer-service/' ) ); ?>"><?php esc_html_e( 'Customer Service', 'casurina-futuristic' ); ?></a></li>
				<li><a href="<?php echo esc_url( home_url( '/contact-us/' ) ); ?>"><?php esc_html_e( 'Contact Us', 'casurina-futuristic' ); ?></a></li>
				<li><a href="<?php echo esc_url( home_url( '/privacy-policy/' ) ); ?>"><?php esc_html_e( 'Privacy Policy', 'casurina-futuristic' ); ?></a></li>
			</ul>
		</div>

		<div class="cf-footer-col">
			<h4><?php esc_html_e( 'Payment Methods', 'casurina-futuristic' ); ?></h4>
			<p class="cf-footer-pay-note"><?php esc_html_e( 'UPI · Credit / Debit Cards · Cash on Delivery (COD) — powered by your live WooCommerce payment plugins.', 'casurina-futuristic' ); ?></p>
			<div class="cf-footer-pay-badges">
				<img src="<?php echo esc_url( $cf_pay_img ); ?>" alt="<?php esc_attr_e( 'Supported Payment Methods', 'casurina-futuristic' ); ?>" loading="lazy" />
			</div>
		</div>
	</div>

	<div class="cf-footer-bottom">
		<span>&copy; <?php echo esc_html( gmdate( 'Y' ) ); ?> <?php bloginfo( 'name' ); ?></span>
		<a href="https://www.instagram.com/casurina/" target="_blank" rel="noreferrer noopener">@casurina</a>
	</div>
</footer>

<?php wp_footer(); ?>
</body>
</html>
