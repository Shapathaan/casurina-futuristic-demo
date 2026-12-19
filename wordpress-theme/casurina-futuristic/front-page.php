<?php
/**
 * Front Page Template — Renders the compiled CASURINA FUTURISTIC React + 3D Showroom frontend.
 *
 * Uses WordPress wp_head()/wp_footer() so SEO plugins, analytics, and WooCommerce scripts
 * continue working seamlessly alongside live /shop/, /cart/, and /checkout/ routes.
 *
 * @package CasurinaFuturistic
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<meta name="theme-color" content="#320813" />
	<?php wp_head(); ?>
</head>
<body <?php body_class( 'cf-front-body' ); ?>>
<?php wp_body_open(); ?>

<div id="root">
	<noscript>
		<div style="max-width:720px;margin:4rem auto;padding:2rem;text-align:center;font-family:Georgia,serif;color:#23131a;">
			<h1><?php bloginfo( 'name' ); ?></h1>
			<p><?php esc_html_e( 'Comfort-first cotton intimate wear & matching sets. Please enable JavaScript for the interactive showroom, or continue directly to our store:', 'casurina-futuristic' ); ?></p>
			<p>
				<a href="<?php echo esc_url( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/shop/' ) ); ?>">
					<?php esc_html_e( 'Browse Shop →', 'casurina-futuristic' ); ?>
				</a>
			</p>
		</div>
	</noscript>
</div>

<?php wp_footer(); ?>
</body>
</html>
