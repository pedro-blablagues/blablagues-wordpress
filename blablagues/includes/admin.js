/**
 * Settings page: the colour picker shows only when "Custom colour" is chosen.
 */
( function () {
	'use strict';

	document.querySelectorAll( '.blablagues-custom' ).forEach( function ( picker ) {
		var select = document.getElementById( picker.dataset.for );
		function sync() {
			picker.hidden = select.value !== 'custom';
		}
		select.addEventListener( 'change', sync );
		sync();
	} );
}() );
