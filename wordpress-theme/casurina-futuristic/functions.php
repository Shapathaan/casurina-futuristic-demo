<?php
/**
 * CASURINA FUTURISTIC Theme Functions
 *
 * Preserves existing WooCommerce products, variations, customers, orders,
 * coupons, shipping rules, SEO permalinks, and payment gateway plugins.
 *
 * @package CasurinaFuturistic
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CASURINA_THEME_VERSION', '1.0.0' );

/**
 * Theme setup and WooCommerce compatibility declarations.
 */
function casurina_theme_setup() {
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support(
		'custom-logo',
		array(
			'height'      => 72,
			'width'       => 280,
			'flex-height' => true,
			'flex-width'  => true,
		)
	);
	add_theme_support(
		'html5',
		array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script' )
	);

	// Native WooCommerce support — keeps all existing gateways, cart, checkout & variations intact.
	add_theme_support(
		'woocommerce',
		array(
			'thumbnail_image_width' => 600,
			'single_image_width'    => 960,
			'product_grid'          => array(
				'default_rows'    => 3,
				'min_rows'        => 1,
				'default_columns' => 4,
				'min_columns'     => 2,
				'max_columns'     => 4,
			),
		)
	);
	add_theme_support( 'wc-product-gallery-zoom' );
	add_theme_support( 'wc-product-gallery-lightbox' );
	add_theme_support( 'wc-product-gallery-slider' );

	register_nav_menus(
		array(
			'primary' => esc_html__( 'Primary Navigation', 'casurina-futuristic' ),
			'footer'  => esc_html__( 'Footer Navigation', 'casurina-futuristic' ),
		)
	);
}
add_action( 'after_setup_theme', 'casurina_theme_setup' );

/**
 * Locate compiled Vite frontend assets dynamically (no hardcoded hashes).
 *
 * @return array{css:string,js:string}
 */
function casurina_locate_app_assets() {
	$base_dir = get_template_directory() . '/assets/app/assets/';
	$base_uri = get_template_directory_uri() . '/assets/app/assets/';
	$css_list = glob( $base_dir . 'index-*.css' );
	$js_list  = glob( $base_dir . 'index-*.js' );

	return array(
		'css'      => ! empty( $css_list ) ? $base_uri . basename( $css_list[0] ) : '',
		'css_path' => ! empty( $css_list ) ? $css_list[0] : '',
		'js'       => ! empty( $js_list ) ? $base_uri . basename( $js_list[0] ) : '',
		'js_path'  => ! empty( $js_list ) ? $js_list[0] : '',
	);
}

/**
 * Enqueue styles and scripts cleanly via WordPress APIs.
 */
function casurina_enqueue_assets() {
	// Google Fonts (matching React frontend design system).
	wp_enqueue_style(
		'casurina-google-fonts',
		'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500&display=swap',
		array(),
		null
	);

	// Base WordPress style.css (required theme header file).
	wp_enqueue_style(
		'casurina-style',
		get_stylesheet_uri(),
		array( 'casurina-google-fonts' ),
		CASURINA_THEME_VERSION
	);

	$theme_uri = get_template_directory_uri();
	$theme_dir = get_template_directory();

	if ( is_front_page() ) {
		// Load compiled CASURINA FUTURISTIC React + Three.js front-page experience.
		$app = casurina_locate_app_assets();

		if ( $app['css'] ) {
			wp_enqueue_style(
				'casurina-app-css',
				$app['css'],
				array( 'casurina-google-fonts' ),
				filemtime( $app['css_path'] )
			);
		}

		if ( $app['js'] ) {
			wp_enqueue_script(
				'casurina-app-js',
				$app['js'],
				array(),
				filemtime( $app['js_path'] ),
				true
			);

			$config = array(
				'imgBase'     => trailingslashit( $theme_uri . '/assets/app/img' ),
				'siteUrl'     => home_url( '/' ),
				'shopUrl'     => function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/shop/' ),
				'cartUrl'     => function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/cart/' ),
				'checkoutUrl' => function_exists( 'wc_get_checkout_url' ) ? wc_get_checkout_url() : home_url( '/checkout/' ),
				'accountUrl'  => function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : home_url( '/my-account/' ),
				'ajaxUrl'     => admin_url( 'admin-ajax.php' ),
				'nonce'       => wp_create_nonce( 'casurina_frontend_nonce' ),
				'isWordPress' => true,
			);

			wp_add_inline_script(
				'casurina-app-js',
				'window.__CASURINA_WP__ = ' . wp_json_encode( $config ) . ';',
				'before'
			);
		}
	} else {
		// Load luxury WooCommerce / WordPress template styling & lightweight JS (keeps gateways 100% native).
		$wc_css_path = $theme_dir . '/assets/css/woocommerce.css';
		if ( file_exists( $wc_css_path ) ) {
			wp_enqueue_style(
				'casurina-woocommerce-css',
				$theme_uri . '/assets/css/woocommerce.css',
				array( 'casurina-style' ),
				filemtime( $wc_css_path )
			);
		}

		$theme_js_path = $theme_dir . '/assets/js/theme.js';
		if ( file_exists( $theme_js_path ) ) {
			wp_enqueue_script(
				'casurina-theme-js',
				$theme_uri . '/assets/js/theme.js',
				array(),
				filemtime( $theme_js_path ),
				true
			);
			wp_localize_script(
				'casurina-theme-js',
				'casurinaTheme',
				array(
					'cursorUrl' => esc_url( $theme_uri . '/assets/images/lingerie-cursor.png' ),
					'ajaxUrl'   => admin_url( 'admin-ajax.php' ),
					'nonce'     => wp_create_nonce( 'casurina_cart_nonce' ),
				)
			);
		}
	}
}
add_action( 'wp_enqueue_scripts', 'casurina_enqueue_assets' );

/**
 * Mark the Vite entry bundle as ES module (`type="module"`).
 *
 * @param string $tag    Script tag HTML.
 * @param string $handle Script handle.
 * @param string $src    Script URL.
 * @return string
 */
function casurina_module_script_tag( $tag, $handle, $src ) {
	if ( 'casurina-app-js' === $handle ) {
		return '<script type="module" crossorigin src="' . esc_url( $src ) . '"></script>' . "\n";
	}
	return $tag;
}
add_filter( 'script_loader_tag', 'casurina_module_script_tag', 10, 3 );

/**
 * Safe nonce-verified AJAX endpoint to query live WooCommerce cart count.
 */
function casurina_ajax_cart_count() {
	check_ajax_referer( 'casurina_cart_nonce', 'nonce' );
	$count = 0;
	if ( function_exists( 'WC' ) && WC()->cart ) {
		$count = absint( WC()->cart->get_cart_contents_count() );
	}
	wp_send_json_success( array( 'count' => $count ) );
}
add_action( 'wp_ajax_casurina_cart_count', 'casurina_ajax_cart_count' );
add_action( 'wp_ajax_nopriv_casurina_cart_count', 'casurina_ajax_cart_count' );

/**
 * Live WooCommerce cart fragment update for sticky header badge.
 *
 * @param array $fragments Existing fragments.
 * @return array
 */
function casurina_cart_count_fragment( $fragments ) {
	if ( ! function_exists( 'WC' ) || ! WC()->cart ) {
		return $fragments;
	}
	$count = absint( WC()->cart->get_cart_contents_count() );
	ob_start();
	?>
	<span class="cf-bag-count" aria-live="polite"><?php echo $count > 0 ? esc_html( $count ) : ''; ?></span>
	<?php
	$fragments['span.cf-bag-count'] = ob_get_clean();
	return $fragments;
}
add_filter( 'woocommerce_add_to_cart_fragments', 'casurina_cart_count_fragment' );
