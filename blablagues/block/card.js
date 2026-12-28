/**
 * Draws the Blablagues cards, on public pages and in the block editor.
 *
 * It asks https://api.blablagues.net/ for a joke (JSON) and builds the card
 * here. No code is loaded from the service.
 *
 * License: GPLv2 or later
 */
(function () {
	'use strict';

	var API = 'https://api.blablagues.net/';
	var REGLAGES = ['rub', 'cat', 'cat_ex', 'day', 'max_width', 'max_height',
		'bord', 'arrondi', 'ombre', 'fond', 'texte', 'bordure', 'bouton', 'anim', 'theme'];

	var AUTRE = { de: '\uD83C\uDFB2', recycle: '\u267B\uFE0F', rire: '\uD83D\uDE02', fleches: '\uD83D\uDD04', texte: '' };
	var d = document, w = window;

	// Not window.blablagues: a card pasted by hand on the same page may use it.
	var bb = w.blablaguesCard = {};

	var HOTE = w.location.hostname;

	// Which kind of card asks, for the per-site figures of the service. The
	// previews of the editor are left out of them.
	function methode(cadre) {
		return w.location.pathname.indexOf('/wp-admin/') >= 0 || !HOTE || (cadre && cadre.dataset.source === 'apercu') ? 'apercu' : 'extension';
	}

	// A click in the card: the site and the section, nothing about the visitor.
	function signal(quoi, cadre) {
		var u = API + 'clic?q=' + quoi + '&m=' + methode(cadre) + '&h=' + encodeURIComponent(HOTE)
					+ '&r=' + encodeURIComponent((cadre && cadre.getAttribute('data-bb-rub')) || '');
		try {
			fetch(u, { method: 'POST', keepalive: true, mode: 'no-cors', credentials: 'omit' })['catch'](function () {});
		} catch (e) {
			try { if (navigator.sendBeacon) navigator.sendBeacon(u); } catch (e2) { }
		}
	}

	// :where() has no specificity: any rule of the theme wins.
	var CSS =
		':where(.blablagues){display:block;position:relative;overflow:hidden}' +
		':where(.blablagues):not(.is_load){min-height:80px}' +
		':where(.blablagues).center{text-align:center}' +
		':where(.blablagues).justify{text-align:justify}' +
		':where(.blablagues) :where(.text_head){font-weight:bold;margin:0 0 .5em}' +
		':where(.blablagues) :where(.text){margin:0 0 .5em}' +
		':where(.blablagues) :where(.bb-savoir){display:block;width:100%;margin:0 0 .5em;padding:.6em 1em;' +
			'border:2px dashed #f4d400;border-radius:10px;background:#fcf4bb;color:#333;' +
			'font:inherit;font-weight:bold;cursor:pointer;transition:background-color .15s ease-in-out}' +
		':where(.blablagues) :where(.bb-savoir):hover{border-style:solid;background:#f9eb8f}' +
		':where(.blablagues) :where(.media img){display:block;width:auto;max-width:100%;height:auto;object-fit:contain;margin:0 auto}' +
		':where(.blablagues) :where(.media.video){position:relative;aspect-ratio:16/9;margin:0 auto}' +
		':where(.blablagues) :where(.media.video iframe){position:absolute;top:0;left:0;width:100%;height:100%;border:0}' +
		':where(.blablagues) :where(.media.video .bb-yt){position:absolute;top:0;left:0;width:100%;height:100%;display:block;background:#000}' +
		':where(.blablagues) :where(.media.video .bb-yt img){width:100%;height:100%;max-width:none;object-fit:cover;margin:0}' +
		':where(.blablagues) :where(.media.video .bb-play){position:absolute;top:50%;left:50%;width:68px;height:48px;margin:-24px 0 0 -34px;border-radius:12px;background:#f00;opacity:.9}' +
		':where(.blablagues) :where(.media.video .bb-play)::after{content:"";position:absolute;top:14px;left:27px;border:10px solid transparent;border-left:18px solid #fff;border-right:0}' +
		':where(.blablagues.pepite) :where(.text img){float:left;width:33%;height:auto;margin:0 10px 10px 0}' +
		':where(.blablagues.pepite) :where(.infos){clear:both;margin-top:.6em;font-size:.9em}' +
		':where(.blablagues.pepite) :where(.infos img){float:none;width:auto;max-width:20px;max-height:20px;vertical-align:middle;margin:0 4px 0 0}' +
		':where(.blablagues) :where(.links){display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:.3em .4em;clear:both;margin:.6em 0 0;font-size:.9em}' +
		':where(.blablagues) :where(.bb-autre){margin:0 auto 0 0;padding:.35em .9em;border:0;border-radius:999px;background:#f4d400;color:#333;' +
			'font:inherit;font-weight:bold;line-height:1.3;cursor:pointer;transition:background-color .15s ease-in-out}' +
		':where(.blablagues) :where(.bb-autre):hover{background:#f9eb8f}' +
		':where(.blablagues) :where(.bb-autre):disabled{opacity:.6;cursor:progress}' +
		':where(.blablagues) :where(.error){font-style:italic;opacity:.7}' +
		'@media (prefers-reduced-motion:reduce){:where(.blablagues) :where(.bb-savoir){transition:none}}';

	// Light or dark? Luminance of a colour, then of what lies behind the card.
	function lum(r, g, b) {
		function c(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
		return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b);
	}
	function lum_hex(h) {
		h = String(h).replace('#', '');
		if (h.length === 3) h = h.replace(/(.)/g, '$1$1');
		return lum(parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16));
	}
	function rvb(css) {
		var m = /rgba?\(([^)]+)\)/.exec(css || '');
		if (!m) return null;
		var p = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
		return p.length >= 3 ? { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 } : null;
	}
	function fond_dessous(cadre) {
		var t = cadre.dataset.theme;
		if (t === 'sombre') return true;
		if (t === 'clair') return false;
		for (var e = cadre.parentElement; e; e = e.parentElement) {
			var c = rvb(w.getComputedStyle(e).backgroundColor);
			if (c && c.a > 0.5) return lum(c.r, c.g, c.b) < 0.179;
		}
		try {
			var cs = w.getComputedStyle(cadre.ownerDocument.documentElement).colorScheme || '';
			if (/dark/.test(cs) && !/light/.test(cs)) return true;
		} catch (e2) { }
		return false;
	}

	// Keeps the whole card under its maximum height (600px unless set).
	function plafonne(cadre) {
		var larg = parseInt(cadre.dataset.max_width, 10), haut = parseInt(cadre.dataset.max_height, 10);
		haut = haut > 0 ? Math.min(Math.max(haut, 150), 3000) : 600;
		var st = cadre.style;
		st.maxWidth = larg > 0 ? Math.max(larg, 150) + 'px' : '';
		st.maxHeight = haut + 'px';
		// Measured without a scrollbar, which would narrow the text.
		st.overflow = 'hidden';
		var media = cadre.querySelector('.media');
		if (media) reduit_media(cadre, media, haut);
		// One pixel over is a rounding, not a text to scroll.
		if (!cadre._bbAnime && cadre.scrollHeight > cadre.clientHeight + 1) st.overflowY = 'auto';
	}

	// Fits the picture or the video in the height left by the texts.
	function reduit_media(cadre, media, haut) {
		var img = media.classList.contains('video') ? null : media.querySelector('img');
		if (img) img.style.maxHeight = '';
		media.style.maxWidth = '';
		var cs = w.getComputedStyle(cadre);
		var bords = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
		var reste = cadre.scrollHeight + bords - media.offsetHeight;
		var dispo = Math.max(Math.floor(haut - reste) - 2, 80);
		if (img) img.style.maxHeight = dispo + 'px';
		else media.style.maxWidth = Math.floor(dispo * 16 / 9) + 'px';
	}

	// The style sheet goes in the document of the card: in the block editor, the
	// content lives in a frame of its own.
	function feuille(doc) {
		if (doc.getElementById('blablagues-card-css')) return;
		var s = doc.createElement('style');
		s.id = 'blablagues-card-css';
		s.textContent = CSS;
		(doc.head || doc.documentElement).appendChild(s);
	}

	function balise(nom, classe, texte) {
		var e = d.createElement(nom);
		if (classe) e.className = classe;
		if (texte) e.textContent = texte;
		return e;
	}

	function https(url) {
		return typeof url === 'string' && /^https:\/\//i.test(url) ? url : '';
	}

	// Whatever the service answers is filtered before it reaches the page: a closed
	// list of tags and attributes, https addresses only, no script.
	var PERMIS = { A: 1, B: 1, BR: 1, DIV: 1, EM: 1, I: 1, IMG: 1, LI: 1, OL: 1, P: 1,
								 SPAN: 1, STRONG: 1, SUB: 1, SUP: 1, U: 1, UL: 1 };
	var JETES = { SCRIPT: 1, STYLE: 1, IFRAME: 1, OBJECT: 1, EMBED: 1, TEMPLATE: 1,
								FORM: 1, INPUT: 1, BUTTON: 1, TEXTAREA: 1, SELECT: 1, SVG: 1, MATH: 1 };

	function trie(parent) {
		var enfants = Array.prototype.slice.call(parent.childNodes);
		enfants.forEach(function (n) {
			if (n.nodeType === 3) return;
			if (n.nodeType !== 1) { parent.removeChild(n); return; }
			var nom = n.nodeName.toUpperCase();
			if (!PERMIS[nom]) {
				if (!JETES[nom]) {
					trie(n);
					while (n.firstChild) parent.insertBefore(n.firstChild, n);
				}
				parent.removeChild(n);
				return;
			}
			Array.prototype.slice.call(n.attributes).forEach(function (a) {
				var att = a.name.toLowerCase();
				if (att === 'href' || att === 'src') {
					if (!https(a.value)) n.removeAttribute(a.name);
				} else if (att !== 'alt' && att !== 'title' && att !== 'class') {
					n.removeAttribute(a.name);
				}
			});
			if (nom === 'A') { n.setAttribute('target', '_blank'); n.setAttribute('rel', 'nofollow noopener'); n.style.color = 'inherit'; n.style.textDecoration = 'underline'; }
			if (nom === 'IMG') {
				n.setAttribute('loading', 'lazy');
				// A picture that no longer exists leaves no broken icon.
				n.addEventListener('error', function () { n.style.display = 'none'; });
			}
			trie(n);
		});
	}

	function bloc(classe, html, garde_les_lignes) {
		var source = String(html || '');
		if (!garde_les_lignes) source = source.replace(/\r\n|\r|\n/g, '<br>');
		var doc = new DOMParser().parseFromString('<div>' + source + '</div>', 'text/html');
		var racine = doc.body.firstChild;
		trie(racine);
		var e = balise('div', classe);
		while (racine.firstChild) e.appendChild(d.adoptNode(racine.firstChild));
		return e;
	}

	// Texts change height afterwards (font, emoji, width): measure again.
	function surveille(cadre) {
		if (!w.ResizeObserver) return;
		if (cadre._bbTaille) cadre._bbTaille.disconnect();
		cadre._bbTaille = new ResizeObserver(function () {
			w.requestAnimationFrame(function () { if (!cadre._bbAnime) plafonne(cadre); });
		});
		Array.prototype.forEach.call(cadre.children, function (e) {
			if (!e.classList.contains('media')) cadre._bbTaille.observe(e);
		});
	}

	function vide(cadre) {
		cadre.textContent = '';
		['is_load', 'center', 'justify', 'blague', 'video', 'pepite', 'image'].forEach(function (c) {
			cadre.classList.remove(c);
		});
	}

	// Draws the answer of the service in the card.
	function pose(cadre, reponse) {
		vide(cadre);
		var data = reponse && reponse.data;
		if (!data || !data.content) {
			cadre.appendChild(balise('div', 'error', 'Pas de blablague pour ces réglages.'));
			if (reponse && reponse.error && w.console) console.warn('blablagues.net : ' + reponse.error.message);
			return signale(cadre);
		}
		var c = data.content;
		if (c.text_head) cadre.appendChild(bloc('text_head', c.text_head));
		if (c.text) cadre.appendChild(bloc('text', c.text, data.type === 'pepite'));
		if (c.text_hidden) {
			var chute = bloc('text chute', c.text_hidden);
			chute.hidden = true;
			var bouton = balise('button', 'bb-savoir', 'Clique ici pour savoir !');
			bouton.type = 'button';
			bouton.addEventListener('click', function () {
				chute.hidden = false;
				if (bouton.parentNode) bouton.parentNode.removeChild(bouton);
				signale(cadre);
			});
			cadre.appendChild(bouton);
			cadre.appendChild(chute);
		}
		var image = https(c.media), video = https(c.embed);
		if (image || video) {
			var media = balise('div', 'media' + (video ? ' video' : ''));
			if (image) {
				var img = balise('img');
				img.src = image;
				img.alt = c.text_head ? String(c.text_head).replace(/<[^>]*>/g, '') : '';
				img.loading = 'lazy';
				img.addEventListener('load', function () { plafonne(cadre); signale(cadre); });
				img.addEventListener('error', function () { media.style.display = 'none'; });
				media.appendChild(img);
			} else {
				var yt = /^https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\/([A-Za-z0-9_-]{6,20})/.exec(video);
				var titre = c.text_head ? String(c.text_head).replace(/<[^>]*>/g, '') : 'Vidéo';
				// YouTube only plays when it knows the site that shows the video. The block
				// editor has no address to give: its previews show the picture of the video.
				if (yt && (w.origin === 'null' || methode(cadre) === 'apercu')) {
					var lien_yt = balise('a', 'bb-yt');
					lien_yt.href = 'https://www.youtube.com/watch?v=' + yt[1];
					lien_yt.target = '_blank';
					lien_yt.rel = 'nofollow noopener';
					lien_yt.title = 'Regarder sur YouTube : ' + titre;
					var vignette = balise('img');
					vignette.src = 'https://i.ytimg.com/vi/' + yt[1] + '/hqdefault.jpg';
					vignette.alt = titre;
					lien_yt.appendChild(vignette);
					lien_yt.appendChild(balise('span', 'bb-play'));
					media.appendChild(lien_yt);
				} else {
					var f = balise('iframe');
					f.src = video;
					f.title = titre;
					f.referrerPolicy = 'strict-origin-when-cross-origin';
					f.setAttribute('allow', 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture');
					f.setAttribute('allowfullscreen', '');
					f.setAttribute('loading', 'lazy');
					media.appendChild(f);
				}
			}
			cadre.appendChild(media);
		}
		var liens = balise('div', 'links');
		var choix = cadre.dataset.bouton;
		if (choix && AUTRE.hasOwnProperty(choix)) {
			var autre = balise('button', 'bb-autre', (AUTRE[choix] ? AUTRE[choix] + '\u00a0' : '') + 'Une autre');
			autre.type = 'button';
			autre.addEventListener('click', function () {
				autre.disabled = true;
				signal('autre', cadre);
				bb.recharge(cadre, true);
			});
			liens.appendChild(autre);
		}
		// Where the joke comes from: names and addresses are those the service sends
		// with it. The plugin holds no link of its own.
		var meta = reponse.meta || {};
		[['categorie', data.categorie, data.link], ['copyright', meta.site, meta.link]].forEach(function (l) {
			if (!l[1] || !https(l[2])) return;
			var a = balise('a', l[0], String(l[1]));
			a.href = l[2];
			a.target = '_blank';
			a.rel = 'nofollow noopener';
			a.style.color = 'inherit';
			if (liens.querySelector('a')) liens.appendChild(d.createTextNode(' – '));
			liens.appendChild(a);
		});
		cadre.appendChild(liens);
		cadre.setAttribute('data-bb-rub', String(data.id_rubrique || '').replace(/[^a-z]/g, ''));
		if (!cadre.getAttribute('data-bb-suivi')) {
			cadre.setAttribute('data-bb-suivi', '1');
			cadre.addEventListener('click', function (e) {
				var a = e.target.closest ? e.target.closest('a[href]') : null;
				if (a && /^https:\/\/(www\.)?blablagues\.net\//.test(a.href)) signal('lien', cadre);
			});
		}
		cadre.classList.add('is_load');
		plafonne(cadre);
		surveille(cadre);
		if (data.type) cadre.classList.add(String(data.type).replace(/[^a-z]/g, ''));
		if (c.recommend_align === 'center' || c.recommend_align === 'justify') cadre.classList.add(c.recommend_align);
		signale(cadre);
	}

	function signale(cadre, nom) {
		cadre.dispatchEvent(new CustomEvent(nom || 'blablagues:pose', { bubbles: true }));
	}

	var API_PARAMS = ['rub', 'cat', 'cat_ex', 'day'];

	function charge(cadres, anime) {
		cadres.forEach(function (c) { appelle(c, anime); });
	}

	function reduit() {
		try { return !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
	}

	// Animations of the "Une autre" button.
	var EFFETS = {
		fondu: {
			sort: [{ opacity: 1 }, { opacity: 0 }], sort_ms: 350, sort_courbe: 'ease-in-out',
			entre: [{ opacity: 0 }, { opacity: 1 }], entre_ms: 650, entre_courbe: 'ease-in-out'
		},
		glisse: {
			sort: [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-48px)' }], sort_ms: 380, sort_courbe: 'ease-in',
			entre: [{ opacity: 0, transform: 'translateX(48px)' }, { opacity: 1, transform: 'none' }], entre_ms: 600, entre_courbe: 'cubic-bezier(.2,.8,.3,1)'
		},
		carte: {
			sort: [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(14px) rotate(2deg)' }], sort_ms: 260, sort_courbe: 'ease-in',
			entre: [{ opacity: 0, transform: 'translateY(-14px) rotate(-1.5deg)', offset: 0 },
							{ opacity: 1, transform: 'translateY(3px) rotate(.5deg)', offset: 0.6 },
							{ opacity: 1, transform: 'none', offset: 1 }], entre_ms: 480, entre_courbe: 'cubic-bezier(.2,1.2,.4,1)'
		}
	};

	function mode_anim(cadre) {
		if (!cadre.animate || reduit()) return 'aucune';
		return /^(aucune|fondu|glisse|carte)$/.test(cadre.dataset.anim || '') ? cadre.dataset.anim : 'carte';
	}

	// An animation only advances when the browser paints. A timer ends it, so that
	// a card never stays transparent.
	function au_plus_tard(animation, ms) {
		setTimeout(function () {
			try { if (animation.playState === 'running') animation.finish(); } catch (e) { }
		}, ms + 150);
		return animation;
	}

	function anime_fini(cadre) {
		cadre._bbAnime = false;
		plafonne(cadre);
	}

	function entree(cadre, mode, sortie, h1) {
		var img = cadre.querySelector('.media img');
		return new Promise(function (ok) {
			if (!img || img.complete) return ok();
			img.addEventListener('load', ok);
			img.addEventListener('error', ok);
			setTimeout(ok, 800);
		}).then(function () {
			cadre.style.height = '';
			var h2 = cadre.offsetHeight;
			if (sortie) sortie.cancel();
			var e = EFFETS[mode];
			var arrive = e.entre;
			if (mode === 'glisse') {
				var place = Math.floor(cadre.ownerDocument.documentElement.clientWidth - cadre.getBoundingClientRect().right);
				arrive = [{ opacity: 0, transform: 'translateX(' + Math.max(0, Math.min(48, place)) + 'px)' }, e.entre[1]];
			}
			var arrivee = au_plus_tard(cadre.animate(arrive, { duration: e.entre_ms, easing: e.entre_courbe }), e.entre_ms);
			arrivee.onfinish = arrivee.oncancel = function () { anime_fini(cadre); };
			if (Math.abs(h2 - h1) > 2) au_plus_tard(cadre.animate([{ height: h1 + 'px' }, { height: h2 + 'px' }], { duration: Math.min(e.entre_ms, 400), easing: 'ease-in-out' }), 400);
		});
	}

	// A short server error is not shown at once: two more tries, 2 seconds apart.
	function demande(adresse, essais) {
		return fetch(adresse, { credentials: 'omit' }).then(function (r) { return r.json(); })['catch'](function (e) {
			if (!essais) throw e;
			return new Promise(function (ok) { setTimeout(ok, 2000); }).then(function () { return demande(adresse, essais - 1); });
		});
	}

	function appelle(cadre, anime) {
		var q = [];
		API_PARAMS.forEach(function (k) {
			var v = cadre.dataset[k];
			if (v) q.push(k + '=' + encodeURIComponent(v).replace(/%2C/gi, ',').replace(/%20/g, '+'));
		});
		q.push('m=' + methode(cadre));
		if (HOTE) q.push('h=' + encodeURIComponent(HOTE));
		var mode = anime ? mode_anim(cadre) : 'aucune', h1 = cadre.offsetHeight, sortie = null, fini = Promise.resolve();
		if (mode !== 'aucune') {
			cadre._bbAnime = true;
			cadre.style.overflowY = 'hidden';
			cadre.style.height = h1 + 'px';
			sortie = au_plus_tard(cadre.animate(EFFETS[mode].sort, { duration: EFFETS[mode].sort_ms, easing: EFFETS[mode].sort_courbe, fill: 'forwards' }), EFFETS[mode].sort_ms);
			fini = new Promise(function (ok) { sortie.onfinish = ok; sortie.oncancel = ok; });
		}
		var reponse = demande(API + '?' + q.join('&'), 2);
		Promise.all([reponse, fini])
			.then(function (t) {
				pose(cadre, t[0]);
				return mode === 'aucune' ? null : entree(cadre, mode, sortie, h1);
			})
			.catch(function () {
				var deja = cadre.classList.contains('is_load');
				if (sortie) sortie.cancel();
				cadre.style.height = '';
				vide(cadre);
				anime_fini(cadre);
				// Nothing to show yet: visitors see nothing rather than an error.
				if (!deja && methode(cadre) !== 'apercu') cadre.style.display = 'none';
				cadre.appendChild(balise('div', 'error', 'C’est ballot… la connexion vers blablagues.net a déconné !'));
				signale(cadre, 'blablagues:panne');
			});
	}

	// Colours, border, corners and shadow of the card.
	function habille(cadre) {
		var r = cadre.dataset;
		var bord = /^[0-3]$/.test(r.bord || '') ? parseInt(r.bord, 10) : 3;
		var arrondi = /^[0-9]{1,2}$/.test(r.arrondi || '') ? Math.min(parseInt(r.arrondi, 10), 30) : 14;
		var ombre = /^(jaune|grise|non)$/.test(r.ombre || '') ? r.ombre : 'jaune';
		var fond = /^[0-9a-f]{6}$/i.test(r.fond || '') ? '#' + r.fond : (r.fond === 'transparent' ? 'transparent' : '#fff');
		var sombre_hote = fond_dessous(cadre);
		var sombre_carte = fond === 'transparent' ? sombre_hote : lum_hex(fond) < 0.179;
		var texte = /^[0-9a-f]{6}$/i.test(r.texte || '') ? '#' + r.texte : (sombre_carte ? '#f2f2f2' : '#333');
		var bordure = /^[0-9a-f]{6}$/i.test(r.bordure || '') ? '#' + r.bordure : texte;
		var st = cadre.style;
		st.boxSizing = 'border-box';
		st.padding = '14px 16px 12px';
		st.border = bord ? bord + 'px solid ' + bordure : '0';
		st.borderRadius = arrondi + 'px';
		st.background = fond;
		st.color = texte;
		st.boxShadow = ombre === 'jaune' ? '6px 6px 0 #f4d400'
			: (ombre === 'grise' ? (sombre_hote ? '0 4px 14px rgba(255,255,255,.3)' : '0 4px 14px rgba(0,0,0,.25)') : 'none');
		st.margin = ombre === 'jaune' ? '0 6px 6px 0' : (ombre === 'grise' ? '0 8px 16px' : '0');
		plafonne(cadre);
	}

	var rhabille_attente = 0, theme_suivi = false;
	// The theme switches between light and dark: dress the cards again.
	function rhabille() {
		clearTimeout(rhabille_attente);
		rhabille_attente = setTimeout(function () {
			Array.prototype.forEach.call(d.querySelectorAll('div.blablagues[data-bb-card]'), habille);
		}, 120);
	}
	function suit_le_theme() {
		if (theme_suivi) return;
		theme_suivi = true;
		try {
			var mq = w.matchMedia('(prefers-color-scheme: dark)');
			if (mq.addEventListener) mq.addEventListener('change', rhabille); else if (mq.addListener) mq.addListener(rhabille);
		} catch (e) { }
		w.addEventListener('resize', rhabille);
		if (w.MutationObserver) {
			var o = new MutationObserver(rhabille);
			[d.documentElement, d.body].forEach(function (n) {
				if (n) o.observe(n, { attributes: true, attributeFilter: ['class', 'style', 'data-theme', 'data-bs-theme', 'data-color-mode', 'data-mode'] });
			});
		}
	}

	// Turns <div data-blablagues data-rub="..."> into a card, in place.
	function installe(place) {
		var cadre = balise('div', 'blablagues');
		cadre.setAttribute('data-bb-card', '1');
		REGLAGES.concat('source').forEach(function (k) { if (place.dataset[k]) cadre.dataset[k] = place.dataset[k]; });
		place.parentNode.replaceChild(cadre, place);
		feuille(cadre.ownerDocument);
		habille(cadre);
		suit_le_theme();
		charge([cadre]);
		return cadre;
	}

	function pose_les_cadres() {
		Array.prototype.slice.call(d.querySelectorAll('div[data-blablagues]')).forEach(installe);
	}

	// Used by the block editor.
	bb.installe = installe;

	bb.recharge = function (cadre, anime) {
		var cadres = cadre ? [cadre] : Array.prototype.slice.call(d.querySelectorAll('div.blablagues[data-bb-card]'));
		if (cadres.length) charge(cadres, anime);
	};

	pose_les_cadres();
	if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', pose_les_cadres);
})();
