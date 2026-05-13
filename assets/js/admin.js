/* global jQuery, acf */
( function( $ ) {
	'use strict';

	var SVG_RE = /<svg[\s\S]*?<\/svg>/i;

	function init( context ) {
		var $fields = $( 'textarea, input[type="text"]', context );

		if ( context ) {
			$fields = $fields.add( $( context ).filter( 'textarea, input[type="text"]' ) );
		}

		$fields.not( '[data-sfp]' ).each( function() {
			attachTo( $( this ) );
		} );
	}

	function attachTo( $field ) {
		$field.attr( 'data-sfp', 1 );

		var $wrap    = $( '<div class="sfp-wrap"></div>' ).insertAfter( $field ).prepend( $field );
		var $actions = $( '<div class="sfp-actions"></div>' );
		var $btn     = $( '<button type="button" class="sfp-preview-btn"><span class="dashicons dashicons-visibility"></span></button>' );
		var $upload  = $( '<label class="sfp-upload-btn" title="Загрузить .svg файл"><span class="dashicons dashicons-upload"></span><input type="file" accept=".svg,image/svg+xml"></label>' );
		var $panel   = buildPanel( $field );

		$wrap.append( $actions.append( $upload ).append( $btn ) ).append( $panel );

		refresh( $field, $wrap, $btn );
		$field.on( 'input change', function() {
			refresh( $field, $wrap, $btn );
		} );

		$btn.on( 'click', function() {
			if ( $panel.is( ':visible' ) ) {
				$panel.slideUp( 150 );
				return;
			}
			render( $field.val(), $panel.find( '.sfp-canvas' ) );
			$panel.slideDown( 200 );
		} );

		$upload.find( 'input' ).on( 'change', function() {
			var file = this.files[0];
			if ( ! file ) {
				return;
			}

			var reader = new FileReader();
			reader.onload = function( e ) {
				$field.val( e.target.result ).trigger( 'input' );
			};
			reader.readAsText( file );
			this.value = '';
		} );
	}

	function buildPanel( $field ) {
		var $canvas  = $( '<div class="sfp-canvas is-white"></div>' );
		var $close   = $( '<button type="button" class="sfp-close"><span class="dashicons dashicons-no-alt"></span></button>' );
		var $bgWhite = $( '<button type="button" class="sfp-bg-btn active" data-bg="white">Белый</button>' );
		var $bgBlack = $( '<button type="button" class="sfp-bg-btn" data-bg="black">Чёрный</button>' );
		var $head    = $( '<div class="sfp-head"></div>' ).append( $bgWhite ).append( $bgBlack ).append( $close );
		var $panel   = $( '<div class="sfp-panel"></div>' ).append( $head ).append( $canvas ).hide();

		$close.on( 'click', function() {
			$panel.slideUp( 150 );
		} );

		$head.on( 'click', '.sfp-bg-btn', function() {
			var bg = $( this ).data( 'bg' );
			$head.find( '.sfp-bg-btn' ).removeClass( 'active' );
			$( this ).addClass( 'active' );
			$canvas.attr( 'class', 'sfp-canvas is-' + bg );

			if ( $panel.is( ':visible' ) ) {
				render( $field.val(), $canvas );
			}
		} );

		return $panel;
	}

	function refresh( $field, $wrap, $btn ) {
		var has = SVG_RE.test( $field.val() );
		$wrap.toggleClass( 'has-svg', has );
		$btn.prop( 'disabled', ! has );
	}

	function render( content, $canvas ) {
		var match = content.match( SVG_RE );
		if ( ! match ) {
			return;
		}

		var markup = match[0]
			.replace( /<script\b[\s\S]*?<\/script>/gi, '' )
			.replace( /\s+on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]*)/gi, '' )
			.replace( /href\s*=\s*["']?\s*javascript:/gi, 'href="#"' );

		var $svg = $( markup );

		if ( ! $svg.attr( 'viewBox' ) ) {
			var w = parseFloat( $svg.attr( 'width' ) );
			var h = parseFloat( $svg.attr( 'height' ) );
			if ( w && h ) {
				$svg.attr( 'viewBox', '0 0 ' + w + ' ' + h );
			}
		}

		$svg.removeAttr( 'width height' ).css( { maxWidth: '100%', height: 'auto' } );
		$canvas.html( $svg );
	}

	function watchDom() {
		if ( ! window.MutationObserver ) {
			return;
		}

		var timer;

		new MutationObserver( function( mutations ) {
			clearTimeout( timer );
			timer = setTimeout( function() {
				mutations.forEach( function( m ) {
					m.addedNodes.forEach( function( node ) {
						if ( node.nodeType === 1 ) {
							init( node );
						}
					} );
				} );
			}, 100 );
		} ).observe( document.body, { childList: true, subtree: true } );
	}

	$( function() {
		init();
		watchDom();
	} );

	if ( window.acf ) {
		acf.addAction( 'ready',  function( $el ) { init( $el && $el[0] ); } );
		acf.addAction( 'append', function( $el ) { init( $el && $el[0] ); } );
	}

} )( jQuery );
