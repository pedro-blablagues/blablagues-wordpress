=== Blablagues – Blagues, images et vidéos drôles ===
Contributors: blablagues
Tags: blagues, blague, humour, jokes, french
Requires at least: 6.8
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Des blagues au hasard sur votre site. Random French jokes, funny pictures, videos and odd news from blablagues.net.

== Description ==

Blablagues adds random French jokes ("blagues") to your posts, pages and widget areas. The jokes, pictures, videos and odd news stories come from blablagues.net, a French-language humour site online since 2001. No account, no key.

* **A "Blablagues" block**, with a live preview. Choose the sections, pick categories, set the colours, border, shadow and corners.
* **A shortcode** for the classic editor and page builders: `[blablague]`
* **A simple link**: paste an address made on [blablagues.net](https://www.blablagues.net/api.html), alone on its line, and it turns into a card where videos can be played.
* **A "Une autre" button**, which you can turn off, that brings up another joke without reloading the page.
* **A default look** for the whole site, in Settings > Blablagues.

Adult content is never shown.

= En français =

Affichez des blagues au hasard dans vos articles, vos pages et vos zones de widgets WordPress : blagues courtes ou longues, images drôles, vidéos et pépites de blablagues.net, le site d'humour francophone en ligne depuis 2001. Insérez le bloc « Blablagues », ou le code court `[blablague]`. Gratuit, sans compte ni clé.

= Shortcode settings =

`[blablague rub="blagues,images" ombre="grise"]`

* `rub`: sections, among `blagues`, `images`, `videos`, `pepites`
* `cat` / `cat_ex`: categories to keep / to leave out
* `day`: minimum age of the content, in days (2 by default)
* `bouton`: `de` (by default), `recycle`, `rire`, `fleches`, `texte` or `non` (no button)
* `anim`: `carte`, `fondu`, `glisse` or `aucune`
* `fond`, `texte`, `bordure`: six-digit colours; `fond` also accepts `transparent`; without `bordure`, the border takes the colour of the text
* `theme`: `clair` or `sombre`
* `bord` (0 to 3), `arrondi` (0 to 30), `ombre` (`jaune`, `grise`, `non`)
* `max_width`, `max_height`: in pixels

= Content licence =

The plugin is free software (GPL). The jokes and other content remain the property of their authors and are offered by blablagues.net under the Creative Commons BY-NC-SA 4.0 licence: credit is required and commercial reuse is not allowed. The card carries the credit.

== External services ==

This plugin relies on blablagues.net, which provides the content. It does not work without it.

* **On your public pages that contain a card**, the visitor's browser asks https://api.blablagues.net for a joke (JSON data, no code) and loads pictures from https://www.blablagues.net. It sends the content settings of the card and the domain name of your site. As with any web request, the service receives the visitor's IP address and browser details. When a visitor clicks a link or the "Une autre" button in the card, a signal is sent to https://api.blablagues.net/clic with the domain name of your site and the section. These figures are counted per site; they do not identify visitors.
* **In the editor**, the preview of the block (also shown when you point at it in the block list) asks https://api.blablagues.net for a joke in the same way, and the "Categories" panel loads the list of categories, when you use the block.
* **Videos** are played by their host, usually YouTube, which receives the same technical data when a video is shown: [terms](https://www.youtube.com/t/terms), [privacy policy](https://policies.google.com/privacy).

Nothing is loaded on pages without a card. A text for your own privacy policy is suggested in Settings > Privacy.

Service terms: [terms of use](https://www.blablagues.net/mentions.html#conditions-generales-utilisation), [privacy policy](https://www.blablagues.net/mentions.html#confidentialite).

== Installation ==

1. Install the plugin and activate it.
2. Open a post or a page and insert the "Blablagues" block.
3. Optional: set a default look in Settings > Blablagues.

== Frequently Asked Questions ==

= Are the jokes available in English? =

No, all the content is in French.

= Does the plugin run outside code in my pages? =

No. The script that draws the card comes with the plugin. The service only sends data, which is filtered before it is displayed.

= Can I show several cards on the same page? =

Yes, up to ten.

= Does the plugin add a link to my site? =

Each joke comes with its source: the service sends the address of the joke and the name of its site, and the card shows them, as the licence of the content requires. These links are "nofollow". The plugin adds no other link to your pages.

= My links pasted before installing the plugin look different =

They now use the card of the plugin instead of the restricted WordPress frame, so that videos can play. If you deactivate the plugin, they go back to that frame.

= Can I report a joke? =

Yes, on [blablagues.net](https://www.blablagues.net/mentions.html#signaler-un-contenu).

== Screenshots ==

1. The block in the editor, with its live preview and its settings.
2. What visitors see: one card with the default look, one in the colours of the site.
3. Colours, border, shadow and corners of a card.
4. The default look for the whole site, in Settings > Blablagues.

== Changelog ==

= 1.0.0 =
* First version: block with live preview, shortcode, pasted links, default look for the whole site.
