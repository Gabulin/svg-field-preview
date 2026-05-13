<?php
/**
 * Plugin Name: SVG Field Preview
 * Plugin URI:  https://github.com/Gabulin/svg-field-preview
 * Description: Inline SVG preview and file-to-text import for ACF, Carbon Fields, Custom Field Suite and standard meta fields.
 * Version:     1.0.0
 * Author:      Gabulin
 * Author URI:  https://github.com/Gabulin
 * License:     GPL-2.0+
 * Text Domain: svg-field-preview
 * GitHub Plugin URI: https://github.com/Gabulin/svg-field-preview
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class SVG_Field_Preview {

	const VERSION = '1.0.0';

	public static function init() {
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'enqueue' ) );
		add_action( 'plugins_loaded',        array( __CLASS__, 'updater' ) );
	}

	public static function enqueue() {
		$base = plugin_dir_url( __FILE__ );

		wp_enqueue_style(
			'sfp-admin',
			$base . 'assets/css/admin.css',
			array( 'dashicons' ),
			self::VERSION
		);

		wp_enqueue_script(
			'sfp-admin',
			$base . 'assets/js/admin.js',
			array( 'jquery' ),
			self::VERSION,
			true
		);
	}

	public static function updater() {
		$puc = self::find_puc();
		if ( ! $puc ) {
			return;
		}

		require_once $puc;

		\YahnisElsts\PluginUpdateChecker\v5\PucFactory::buildUpdateChecker(
			'https://github.com/Gabulin/svg-field-preview/',
			__FILE__,
			'svg-field-preview'
		)->setBranch( 'main' );
	}

	private static function find_puc() {
		$locations = array(
			__DIR__ . '/vendor/plugin-update-checker/load-v5p6.php',
			WP_PLUGIN_DIR . '/plugin-update-checker/load-v5p6.php',
		);

		foreach ( $locations as $path ) {
			if ( file_exists( $path ) ) {
				return $path;
			}
		}

		return false;
	}
}

SVG_Field_Preview::init();
