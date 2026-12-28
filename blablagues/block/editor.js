/**
 * The "Blablagues" block, editor side. Plain JavaScript, no build step.
 *
 * The preview is drawn by card.js, as on public pages.
 */
( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var useState = wp.element.useState;
	var useEffect = wp.element.useEffect;
	var useRef = wp.element.useRef;
	var __ = wp.i18n.__;
	var c = wp.components;
	var be = wp.blockEditor;

	var API = 'https://api.blablagues.net/';
	var KEYS = [ 'rub', 'cat', 'cat_ex', 'day', 'max_width', 'max_height', 'bord', 'arrondi', 'ombre', 'fond', 'texte', 'bordure', 'theme', 'bouton', 'anim' ];
	var SITE_LOOK = window.blablaguesLook || {};

	var SECTIONS = [
		{ id: 'blagues', label: __( 'Jokes', 'blablagues' ) },
		{ id: 'images', label: __( 'Pictures', 'blablagues' ) },
		{ id: 'videos', label: __( 'Videos', 'blablagues' ) },
		{ id: 'pepites', label: __( 'Odd news', 'blablagues' ) }
	];

	var COLORS = [
		[ 'ffffff', __( 'White', 'blablagues' ) ],
		[ 'fcf4bb', __( 'Pale yellow', 'blablagues' ) ],
		[ 'f4d400', __( 'Blablagues yellow', 'blablagues' ) ],
		[ 'f3f5f9', __( 'Very light grey', 'blablagues' ) ],
		[ 'e6e7eb', __( 'Light grey', 'blablagues' ) ],
		[ '333333', __( 'Charcoal', 'blablagues' ) ],
		[ '000000', __( 'Black', 'blablagues' ) ],
		[ '280b4d', __( 'Night purple', 'blablagues' ) ],
		[ '7c43bd', __( 'Purple', 'blablagues' ) ],
		[ '5472d3', __( 'Blue', 'blablagues' ) ],
		[ 'e35183', __( 'Pink', 'blablagues' ) ],
		[ '14ad84', __( 'Green', 'blablagues' ) ]
	].map( function ( color ) {
		return { color: '#' + color[ 0 ], name: color[ 1 ] };
	} );

	var BUTTONS = [
		[ 'de', '🎲 Une autre' ],
		[ 'recycle', '♻️ Une autre' ],
		[ 'rire', '😂 Une autre' ],
		[ 'fleches', '🔄 Une autre' ],
		[ 'texte', 'Une autre' ],
		[ 'non', __( 'No button', 'blablagues' ) ]
	];

	/* "White" for ffffff, "#ab12cd" for a colour out of the palette. */
	function colorName( value, automatic ) {
		if ( ! value ) {
			return automatic;
		}
		if ( value === 'transparent' ) {
			return __( 'Transparent', 'blablagues' );
		}
		var known = COLORS.filter( function ( color ) {
			return color.color === '#' + value;
		} )[ 0 ];
		return known ? known.name : '#' + value;
	}

	function list( value ) {
		return value ? value.split( ',' ) : [];
	}

	/* The settings of the preview, site-wide look included. */
	function previewSettings( attributes ) {
		var settings = { source: 'apercu' };
		KEYS.forEach( function ( key ) {
			var value = ( key === 'rub' && attributes.draw ) || attributes[ key ] || SITE_LOOK[ key ];
			if ( value && ! ( key === 'bouton' && value === 'non' ) ) {
				settings[ key ] = value;
			}
		} );
		return settings;
	}

	/* The categories come from the service, once per editing session. */
	var request = null;
	var loaded = null;
	function loadCategories() {
		if ( ! request ) {
			request = window.fetch( API + '?list_cat=1&m=apercu' ).then( function ( response ) {
				if ( ! response.ok ) {
					throw new Error( response.status );
				}
				return response.json();
			} ).then( function ( data ) {
				loaded = data;
				return data;
			} );
			request.catch( function () {
				request = null;
			} );
		}
		return request;
	}

	/* Categories of one section, without those that hold adult content only. */
	function sectionCategories( id ) {
		var all = ( loaded && loaded[ id ] ) || {};
		return Object.keys( all ).filter( function ( category ) {
			return category && ! ( all[ category ].total > 0 && all[ category ].adulte >= all[ category ].total );
		} );
	}

	function chosenSections( rub ) {
		return rub ? list( rub ) : SECTIONS.map( function ( section ) {
			return section.id;
		} );
	}

	/* Several sections share category names: each name is listed once. */
	function visibleCategories( rub ) {
		var ids = [];
		chosenSections( rub ).forEach( function ( section ) {
			sectionCategories( section ).forEach( function ( id ) {
				if ( ids.indexOf( id ) < 0 ) {
					ids.push( id );
				}
			} );
		} );
		return ids;
	}

	function keptCategories( attributes ) {
		var only = list( attributes.cat );
		var without = list( attributes.cat_ex );
		return visibleCategories( attributes.rub ).filter( function ( id ) {
			return only.length ? only.indexOf( id ) >= 0 : without.indexOf( id ) < 0;
		} );
	}

	/*
	 * Turn the ticked boxes into settings of the service. It takes a list to
	 * keep or a list to leave out, of 400 characters at most: the shorter one
	 * is sent. A section with no category left is not drawn from ("draw"),
	 * otherwise the service would answer with nothing, or with anything.
	 */
	function categorySettings( rub, kept ) {
		var visible = visibleCategories( rub );
		var only = visible.filter( function ( id ) {
			return kept.indexOf( id ) >= 0;
		} ).join( ',' );
		var without = visible.filter( function ( id ) {
			return kept.indexOf( id ) < 0;
		} ).join( ',' );
		var settings = { rub: rub, cat: '', cat_ex: '', draw: '' };
		if ( ! only || ! without ) {
			return settings;
		}
		settings[ only.length < without.length ? 'cat' : 'cat_ex' ] = only.length < without.length ? only : without;
		var sections = chosenSections( rub );
		var useful = sections.filter( function ( section ) {
			return sectionCategories( section ).some( function ( id ) {
				return kept.indexOf( id ) >= 0;
			} );
		} );
		if ( useful.length < sections.length ) {
			settings.draw = useful.join( ',' );
		}
		return settings;
	}

	function categoryName( id ) {
		for ( var i = 0; i < SECTIONS.length; i++ ) {
			var category = ( loaded[ SECTIONS[ i ].id ] || {} )[ id ];
			if ( category ) {
				return category.categorie || id;
			}
		}
		return id;
	}

	function Categories( props ) {
		var state = useState( loaded ? 'ready' : 'loading' );

		useEffect( function () {
			var alive = true;
			function done( status ) {
				return function () {
					if ( alive ) {
						state[ 1 ]( status );
					}
				};
			}
			loadCategories().then( done( 'ready' ), done( 'failed' ) );
			return function () {
				alive = false;
			};
		}, [] );

		if ( state[ 0 ] === 'loading' ) {
			return el( c.Spinner );
		}
		if ( state[ 0 ] === 'failed' ) {
			return el( 'p', null, __( 'The categories could not be loaded. Please try again later.', 'blablagues' ) );
		}

		var ids = visibleCategories( props.attributes.rub ).sort( function ( a, b ) {
			return categoryName( a ).localeCompare( categoryName( b ), 'fr' );
		} );
		var kept = props.none ? [] : keptCategories( props.attributes );

		return el(
			wp.element.Fragment,
			null,
			el(
				'div',
				{ className: 'blablagues-all' },
				el( c.Button, {
					variant: 'link',
					disabled: kept.length === ids.length,
					accessibleWhenDisabled: true,
					onClick: function () {
						props.onChange( ids );
					}
				}, __( 'Tick all', 'blablagues' ) ),
				el( c.Button, {
					variant: 'link',
					disabled: ! kept.length,
					accessibleWhenDisabled: true,
					onClick: function () {
						props.onChange( [] );
					}
				}, __( 'Untick all', 'blablagues' ) )
			),
			kept.length ? null : el(
				c.Notice,
				{ status: 'warning', isDismissible: false },
				__( 'Tick at least one category. Until then, all of them can come up.', 'blablagues' )
			),
			el(
				'div',
				{ className: 'blablagues-categories' },
				ids.map( function ( id ) {
					return el( c.CheckboxControl, {
						key: id,
						__nextHasNoMarginBottom: true,
						label: categoryName( id ),
						checked: kept.indexOf( id ) >= 0,
						onChange: function ( checked ) {
							props.onChange( kept.filter( function ( other ) {
								return other !== id;
							} ).concat( checked ? [ id ] : [] ) );
						}
					} );
				} )
			)
		);
	}

	/*
	 * The card of the block, drawn by the script that public pages use
	 * (card.js): what you see is what visitors will get. While a new joke is on
	 * its way, the place keeps its height.
	 */
	function Preview( props ) {
		var place = useRef();
		var drawn = useRef( false );
		var state = useState( 'loading' );
		var again = useState( 0 );
		var status = state[ 0 ];
		var key = JSON.stringify( props.settings );

		useEffect( function () {
			var node = place.current;
			function ready() {
				node.style.minHeight = '';
				state[ 1 ]( 'ready' );
			}
			function failed() {
				node.style.minHeight = '160px';
				state[ 1 ]( 'failed' );
			}
			node.addEventListener( 'blablagues:pose', ready );
			node.addEventListener( 'blablagues:panne', failed );
			return function () {
				node.removeEventListener( 'blablagues:pose', ready );
				node.removeEventListener( 'blablagues:panne', failed );
			};
		}, [] );

		/* Wait for the end of a change (typing, sliding) before drawing again. */
		useEffect( function () {
			var wait = setTimeout( function () {
				var node = place.current;
				var card = node.ownerDocument.createElement( 'div' );
				drawn.current = true;
				node.style.minHeight = Math.max( node.offsetHeight, 160 ) + 'px';
				node.textContent = '';
				Object.keys( props.settings ).forEach( function ( name ) {
					card.setAttribute( 'data-' + name, props.settings[ name ] );
				} );
				node.appendChild( card );
				state[ 1 ]( 'loading' );
				window.blablaguesCard.installe( card );
			}, drawn.current ? 400 : 0 );
			return function () {
				clearTimeout( wait );
			};
		}, [ key, props.turn, again[ 0 ] ] );

		return el(
			'div',
			{ className: 'blablagues-preview' },
			el( 'div', {
				ref: place,
				style: { visibility: status === 'ready' ? 'visible' : 'hidden' }
			} ),
			status === 'loading' ? el( 'div', { className: 'blablagues-waiting' }, el( c.Spinner ) ) : null,
			/* First click selects the block, the next ones reach the card. */
			props.isSelected ? null : el( 'div', { className: 'blablagues-shield' } ),
			status === 'failed' ? el(
				'div',
				{ className: 'blablagues-waiting blablagues-failed' },
				el( 'p', null, __( 'The preview does not answer for now. Your settings are kept.', 'blablagues' ) ),
				el( c.Button, {
					variant: 'secondary',
					onClick: function () {
						again[ 1 ]( again[ 0 ] + 1 );
					}
				}, __( 'Try again', 'blablagues' ) )
			) : null
		);
	}

	function Edit( props ) {
		var a = props.attributes;
		var set = props.setAttributes;
		var turnState = useState( 0 );
		var noneState = useState( false );
		var sections = list( a.rub );

		/* Changing the sections of a filtered block needs the category lists. */
		useEffect( function () {
			if ( a.cat || a.cat_ex ) {
				loadCategories().catch( function () {} );
			}
		}, [] );

		function setSections( rub ) {
			if ( ! loaded || ! ( a.cat || a.cat_ex ) ) {
				set( { rub: rub, draw: '' } );
				return;
			}
			/* Categories brought by a new section come ticked. */
			var before = visibleCategories( a.rub );
			set( categorySettings( rub, keptCategories( a ).concat( visibleCategories( rub ).filter( function ( id ) {
				return before.indexOf( id ) < 0;
			} ) ) ) );
		}
		function setCategories( kept ) {
			noneState[ 1 ]( ! kept.length );
			set( categorySettings( a.rub, kept ) );
		}

		function setter( key ) {
			return function ( value ) {
				var change = {};
				change[ key ] = value === undefined || value === null ? '' : String( value );
				set( change );
			};
		}
		function select( key, label, options, help ) {
			return el( c.SelectControl, {
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
				label: label,
				help: help,
				value: a[ key ],
				options: options.map( function ( option ) {
					return { value: option[ 0 ], label: option[ 1 ] };
				} ),
				onChange: setter( key )
			} );
		}
		function number( key, label, max, help ) {
			return el( c.TextControl, {
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
				type: 'number',
				min: 0,
				max: max,
				label: label,
				help: help,
				value: a[ key ],
				onChange: function ( value ) {
					var n = parseInt( value, 10 );
					setter( key )( n >= 0 ? Math.min( n, max ) : '' );
				}
			} );
		}
		/*
		 * A colour is one choice in one list: the site default, transparent
		 * (background only), or a colour. The palette shows in that last case
		 * only: empty, it draws a checkerboard that reads as "transparent".
		 */
		function color( key, label, first, automatic ) {
			var value = a[ key ];
			var picked = value && value !== 'transparent';
			var options = [ { value: '', label: wp.i18n.sprintf(
				/* translators: %s: the look set for the whole site, e.g. "White". */
				__( 'Site default (%s)', 'blablagues' ),
				colorName( SITE_LOOK[ key ], automatic )
			) } ];
			if ( key === 'fond' ) {
				options.push( { value: 'transparent', label: __( 'Transparent', 'blablagues' ) } );
			}
			options.push( { value: 'color', label: __( 'Choose a colour', 'blablagues' ) } );
			return el(
				'div',
				{ className: 'blablagues-color' },
				el( c.SelectControl, {
					__nextHasNoMarginBottom: true,
					__next40pxDefaultSize: true,
					label: label,
					value: picked ? 'color' : value,
					options: options,
					onChange: function ( choice ) {
						setter( key )( choice === 'color' ? first : choice );
					}
				} ),
				picked ? el( c.ColorPalette, {
					'aria-label': label,
					colors: COLORS,
					clearable: false,
					value: '#' + value,
					onChange: function ( chosen ) {
						var hex = /^#([0-9a-f]{6})/i.exec( chosen || '' );
						if ( hex ) {
							setter( key )( hex[ 1 ].toLowerCase() );
						}
					}
				} ) : null
			);
		}

		var site = __( 'Site default', 'blablagues' );
		var blockProps = be.useBlockProps( a.max_width ? { style: { maxWidth: Math.max( a.max_width, 150 ) + 'px' } } : {} );

		return el(
			wp.element.Fragment,
			null,
			el(
				be.BlockControls,
				null,
				el(
					c.ToolbarGroup,
					null,
					el( c.ToolbarButton, {
						icon: 'update',
						label: __( 'Preview another one', 'blablagues' ),
						onClick: function () {
							turnState[ 1 ]( turnState[ 0 ] + 1 );
						}
					} )
				)
			),
			el(
				be.InspectorControls,
				null,
				el(
					c.PanelBody,
					{ title: __( 'Content', 'blablagues' ) },
					el( 'p', null, __( 'Nothing ticked: anything from the site can come up.', 'blablagues' ) ),
					SECTIONS.map( function ( section ) {
						return el( c.CheckboxControl, {
							key: section.id,
							__nextHasNoMarginBottom: true,
							label: section.label,
							checked: sections.indexOf( section.id ) >= 0,
							onChange: function ( checked ) {
								setSections( SECTIONS.map( function ( s ) {
									return s.id;
								} ).filter( function ( id ) {
									return id === section.id ? checked : sections.indexOf( id ) >= 0;
								} ).join( ',' ) );
							}
						} );
					} ),
					el( 'br' ),
					number( 'day', __( 'Minimum age, in days', 'blablagues' ), 9999, __( 'Leaves out the latest posts. Empty: 2 days.', 'blablagues' ) )
				),
				el(
					c.PanelBody,
					{ title: __( 'Categories', 'blablagues' ), initialOpen: false },
					el( 'p', null, __( 'Only the ticked categories come up.', 'blablagues' ) ),
					el( Categories, { attributes: a, none: noneState[ 0 ], onChange: setCategories } )
				),
				el(
					c.PanelBody,
					{ title: __( '“Une autre” button', 'blablagues' ), initialOpen: false },
					select( 'bouton', __( 'Button to get another joke', 'blablagues' ), [
						[ '', wp.i18n.sprintf(
							/* translators: %s: the look set for the whole site, e.g. "White". */
							__( 'Site default (%s)', 'blablagues' ),
							BUTTONS.filter( function ( button ) {
								return button[ 0 ] === ( SITE_LOOK.bouton || 'de' );
							} )[ 0 ][ 1 ]
						) ]
					].concat( BUTTONS ) ),
					select( 'anim', __( 'Animation', 'blablagues' ), [
						[ '', site ],
						[ 'carte', __( 'Playing card', 'blablagues' ) ],
						[ 'fondu', __( 'Fade', 'blablagues' ) ],
						[ 'glisse', __( 'Slide', 'blablagues' ) ],
						[ 'aucune', __( 'None', 'blablagues' ) ]
					], __( 'Never played for visitors who asked for less motion.', 'blablagues' ) )
				)
			),
			el(
				be.InspectorControls,
				{ group: 'styles' },
				el(
					c.PanelBody,
					{ title: __( 'Card', 'blablagues' ) },
					color( 'fond', __( 'Background', 'blablagues' ), 'fcf4bb', __( 'White', 'blablagues' ) ),
					color( 'texte', __( 'Text colour', 'blablagues' ), '333333', __( 'Automatic', 'blablagues' ) ),
					color( 'bordure', __( 'Border colour', 'blablagues' ), '7c43bd', __( 'Same as the text', 'blablagues' ) ),
					select( 'theme', __( 'Theme behind the card', 'blablagues' ), [
						[ '', site ],
						[ 'clair', __( 'Light', 'blablagues' ) ],
						[ 'sombre', __( 'Dark', 'blablagues' ) ]
					], __( 'Useful with a transparent background.', 'blablagues' ) ),
					select( 'bord', __( 'Border', 'blablagues' ), [
						[ '', site ],
						[ '3', __( 'Thick', 'blablagues' ) ],
						[ '1', __( 'Thin', 'blablagues' ) ],
						[ '0', __( 'None', 'blablagues' ) ]
					] ),
					select( 'ombre', __( 'Shadow', 'blablagues' ), [
						[ '', site ],
						[ 'jaune', __( 'Yellow', 'blablagues' ) ],
						[ 'grise', __( 'Grey', 'blablagues' ) ],
						[ 'non', __( 'None', 'blablagues' ) ]
					] ),
					number( 'arrondi', __( 'Rounded corners, in pixels', 'blablagues' ), 30 ),
					number( 'max_width', __( 'Maximum width, in pixels', 'blablagues' ), 9999 ),
					number( 'max_height', __( 'Maximum height, in pixels', 'blablagues' ), 3000, __( 'Empty: 600 pixels.', 'blablagues' ) )
				)
			),
			el(
				'div',
				blockProps,
				el( Preview, { settings: previewSettings( a ), turn: turnState[ 0 ], isSelected: props.isSelected } )
			)
		);
	}

	wp.blocks.registerBlockType( 'blablagues/blablague', {
		icon: el( 'img', { src: window.blablaguesIcon, width: 24, height: 24, alt: '' } ),
		edit: Edit
	} );
}( window.wp ) );
