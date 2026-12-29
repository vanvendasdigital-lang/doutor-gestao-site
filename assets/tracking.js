(function () {
  'use strict';

  var CONSENT_KEY = 'dg_cookie_consent';
  var GA4_ID = 'G-P6B2BVSD23';
  var META_PIXEL_ID = '486929645320102';
  var CLARITY_ID = 'zvj1ryc9n6';

  function getConsent() {
    try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
  }

  function setConsent(value) {
    try { localStorage.setItem(CONSENT_KEY, value); } catch (e) {}
  }

  function loadGA4() {
    if (window.dgGa4Loaded) return;
    window.dgGa4Loaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('js', new Date());
    gtag('config', GA4_ID);
  }

  function loadMetaPixel() {
    if (window.dgPixelLoaded) return;
    window.dgPixelLoaded = true;
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', META_PIXEL_ID);
    window.fbq('track', 'PageView');
  }

  function loadClarity() {
    if (window.dgClarityLoaded) return;
    window.dgClarityLoaded = true;
    /* eslint-disable */
    (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", CLARITY_ID);
    /* eslint-enable */
  }

  function activateTracking() {
    loadGA4();
    loadMetaPixel();
    loadClarity();
  }

  function applyUtmToCheckoutLinks() {
    var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
    var params = new URLSearchParams(location.search);
    var saved = {};
    try { saved = JSON.parse(sessionStorage.getItem('dg_utm') || '{}'); } catch (e) {}
    keys.forEach(function (k) { if (params.get(k)) saved[k] = params.get(k); });
    if (!Object.keys(saved).length) return;
    try { sessionStorage.setItem('dg_utm', JSON.stringify(saved)); } catch (e) {}
    document.querySelectorAll('a[href*="payfast.greenn.com.br"]').forEach(function (a) {
      var u = new URL(a.href);
      Object.keys(saved).forEach(function (k) { u.searchParams.set(k, saved[k]); });
      a.href = u.toString();
    });
  }

  // Visitante que chegou a pagina de vendas por um artigo do blog:
  // leva a origem ate o checkout da Greenn (utm so no link de checkout, nao no GA4).
  function applyArticleOrigin() {
    var params = new URLSearchParams(location.search);
    var origem = params.get('origem');
    var artigo = params.get('artigo') || '';
    if (origem === 'artigo') {
      try { sessionStorage.setItem('dg_artigo', artigo || '(sem-nome)'); } catch (e) {}
    }
    var salvo = null;
    try { salvo = sessionStorage.getItem('dg_artigo'); } catch (e) {}
    if (!salvo) return;
    document.querySelectorAll('a[href*="payfast.greenn.com.br"]').forEach(function (a) {
      var u = new URL(a.href);
      u.searchParams.set('utm_source', 'site');
      u.searchParams.set('utm_medium', 'artigo');
      u.searchParams.set('utm_content', salvo);
      a.href = u.toString();
    });
  }

  // Clique na chamada do produto dentro do artigo: evento no GA4.
  function trackArticleCtaClicks() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a.cta-produto-artigo') : null;
      if (!a || typeof window.gtag !== 'function') return;
      window.gtag('event', 'clique_produto_artigo', {
        artigo: location.pathname,
        produto: new URL(a.href).pathname
      });
    });
  }

  function renderBanner() {
    if (document.getElementById('dg-cookie-banner')) return;
    var el = document.createElement('div');
    el.id = 'dg-cookie-banner';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Aviso de cookies');
    el.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#14121f;' +
      'color:#fff;padding:16px 20px;display:flex;flex-wrap:wrap;gap:14px;align-items:center;' +
      'justify-content:center;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.4;' +
      'box-shadow:0 -4px 20px rgba(0,0,0,.25)';
    el.innerHTML =
      '<span style="max-width:620px">Usamos cookies para medir visitas e anúncios (Google Analytics, ' +
      'Microsoft Clarity e Meta Pixel). Você pode aceitar ou recusar. Veja a <a href="/politica-de-cookie/" ' +
      'style="color:#9fb4ff;text-decoration:underline">Política de Cookies</a>.</span>' +
      '<span style="display:flex;gap:8px;flex-shrink:0">' +
      '<button id="dg-cookie-reject" type="button" style="padding:9px 16px;border-radius:8px;' +
      'border:1px solid #4b5370;background:transparent;color:#fff;cursor:pointer;font-weight:600">' +
      'Recusar</button>' +
      '<button id="dg-cookie-accept" type="button" style="padding:9px 16px;border-radius:8px;' +
      'border:0;background:#4F3DE8;color:#fff;cursor:pointer;font-weight:700">Aceitar</button>' +
      '</span>';
    document.body.appendChild(el);
    document.getElementById('dg-cookie-accept').addEventListener('click', function () {
      setConsent('accepted');
      el.remove();
      activateTracking();
    });
    document.getElementById('dg-cookie-reject').addEventListener('click', function () {
      setConsent('rejected');
      el.remove();
    });
  }

  function init() {
    applyUtmToCheckoutLinks();
    applyArticleOrigin();
    trackArticleCtaClicks();
    var consent = getConsent();
    if (consent === 'accepted') {
      activateTracking();
    } else if (consent !== 'rejected') {
      renderBanner();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
