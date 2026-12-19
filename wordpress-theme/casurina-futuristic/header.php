<?php
/**
 * Theme Header (used on WooCommerce shop, product, cart, checkout, account, and content pages).
 *
 * @package CasurinaFuturistic
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
$cf_theme_uri = get_template_directory_uri();
$cf_logo_url  = $cf_theme_uri . '/assets/images/Casurina-Logo.png';
$cf_cart_cnt  = ( function_exists( 'WC' ) && WC()->cart ) ? absint( WC()->cart->get_cart_contents_count() ) : 0;
$cf_shop_url  = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/shop/' );
$cf_cart_url  = function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/cart/' );
$cf_acct_url  = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : home_url( '/my-account/' );
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<meta name="theme-color" content="#320813" />
	<?php wp_head(); ?>
</head>
<body <?php body_class( 'cf-wp-body' ); ?>>
<?php wp_body_open(); ?>

<div class="cf-announce">
	<span><?php esc_html_e( 'Loved by 1 Million+ Happy Customers', 'casurina-futuristic' ); ?></span>
	<span class="cf-announce-sep" aria-hidden="true">·</span>
	<span class="cf-announce-extra"><?php esc_html_e( 'Free Pan-India Shipping · 100% Discreet Packaging', 'casurina-futuristic' ); ?></span>
</div>

<header class="cf-header" id="cf-site-header">
	<div class="cf-header-inner">
		<button type="button" class="cf-icon-btn cf-m-only" id="cf-menu-toggle" aria-label="<?php esc_attr_e( 'Toggle menu', 'casurina-futuristic' ); ?>" aria-expanded="false">
			<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
		</button>

		<a class="cf-brand-logo" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home">
			<?php if ( has_custom_logo() ) : ?>
				<?php the_custom_logo(); ?>
			<?php else : ?>
				<img src="<?php echo esc_url( $cf_logo_url ); ?>" alt="<?php echo esc_attr( get_bloginfo( 'name' ) ); ?>" />
			<?php endif; ?>
		</a>

		<nav class="cf-nav" aria-label="<?php esc_attr_e( 'Primary Navigation', 'casurina-futuristic' ); ?>">
			<?php
			if ( has_nav_menu( 'primary' ) ) {
				wp_nav_menu(
					array(
						'theme_location' => 'primary',
						'container'      => false,
						'depth'          => 1,
						'fallback_cb'    => false,
					)
				);
			} else {
				?>
				<ul>
					<li><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Home', 'casurina-futuristic' ); ?></a></li>
					<li><a href="<?php echo esc_url( $cf_shop_url ); ?>"><?php esc_html_e( 'Shop All', 'casurina-futuristic' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/product-category/bra/' ) ); ?>"><?php esc_html_e( 'Bras', 'casurina-futuristic' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/product-category/panty/' ) ); ?>"><?php esc_html_e( 'Panty', 'casurina-futuristic' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/product-category/two-pieces-set/' ) ); ?>"><?php esc_html_e( 'Matching Sets', 'casurina-futuristic' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/about-us/' ) ); ?>"><?php esc_html_e( 'Our Story', 'casurina-futuristic' ); ?></a></li>
				</ul>
				<?php
			}
			?>
		</nav>

		<div class="cf-tools">
			<a class="cf-icon-btn" href="<?php echo esc_url( $cf_acct_url ); ?>" aria-label="<?php esc_attr_e( 'My Account', 'casurina-futuristic' ); ?>">
				<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
			</a>
			<a class="cf-icon-btn cf-bag-btn" href="<?php echo esc_url( $cf_cart_url ); ?>" aria-label="<?php esc_attr_e( 'Shopping Bag', 'casurina-futuristic' ); ?>">
				<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
				<span class="cf-bag-count" aria-live="polite"><?php echo $cf_cart_cnt > 0 ? esc_html( $cf_cart_cnt ) : ''; ?></span>
			</a>
		</div>
	</div>
</header>

<div class="cf-mobile-drawer" id="cf-mobile-drawer" aria-hidden="true">
	<a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Home', 'casurina-futuristic' ); ?></a>
	<a href="<?php echo esc_url( $cf_shop_url ); ?>"><?php esc_html_e( 'Shop All', 'casurina-futuristic' ); ?></a>
	<a href="<?php echo esc_url( home_url( '/product-category/bra/' ) ); ?>"><?php esc_html_e( 'Bras', 'casurina-futuristic' ); ?></a>
	<a href="<?php echo esc_url( home_url( '/product-category/panty/' ) ); ?>"><?php esc_html_e( 'Panty', 'casurina-futuristic' ); ?></a>
	<a href="<?php echo esc_url( home_url( '/product-category/two-pieces-set/' ) ); ?>"><?php esc_html_e( 'Matching Sets', 'casurina-futuristic' ); ?></a>
	<a href="<?php echo esc_url( $cf_acct_url ); ?>"><?php esc_html_e( 'My Account', 'casurina-futuristic' ); ?></a>
	<a href="<?php echo esc_url( $cf_cart_url ); ?>"><?php esc_html_e( 'Shopping Bag', 'casurina-futuristic' ); ?></a>
</div>
<main class="cf-main" id="cf-main">
