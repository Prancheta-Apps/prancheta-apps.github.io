(function () {
  var PIXEL_ID = '1632443334849658';
  var pixelFailed = false;

  if (!window.fbq) {
    var n = (window.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    });
    if (!window._fbq) window._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    var t = document.createElement('script');
    t.async = true;
    t.src = 'https://connect.facebook.net/en_US/fbevents.js';
    t.onerror = function () {
      pixelFailed = true;
    };
    var s = document.getElementsByTagName('script')[0];
    s.parentNode.insertBefore(t, s);
  }

  window.fbq('init', PIXEL_ID);
  window.fbq('track', 'PageView');

  var APPS = [
    ['com.prancheta.tabeladefutebol', 'tabela-de-futebol'],
    ['id6841417165', 'tabela-de-futebol'],
    ['com.prancheta.tabeladebeachtennis', 'tabela-de-beach-tennis'],
    ['id6845692726', 'tabela-de-beach-tennis'],
    ['com.prancheta.tabeladepadel', 'tabela-de-padel'],
    ['id6847098635', 'tabela-de-padel'],
    ['com.prancheta.tabeladepickleball', 'tabela-de-pickleball'],
    ['com.prancheta.tabeladevolei', 'tabela-de-volei'],
    ['com.prancheta.quadrotaticodeesportes', 'quadro-tatico'],
    ['id6845693041', 'quadro-tatico'],
    ['com.prancheta.financafacil', 'caixa-da-pelada'],
    ['id6846048093', 'caixa-da-pelada'],
    ['com.prancheta.peteleco', 'peteleco-cards'],
    ['id6846058076', 'peteleco-cards'],
  ];

  function identifyStoreLink(href) {
    if (!href) return null;
    var store = href.indexOf('apps.apple.com') !== -1
      ? 'ios'
      : href.indexOf('play.google.com') !== -1
        ? 'android'
        : null;
    if (!store) return null;
    var app = 'unknown';
    for (var i = 0; i < APPS.length; i++) {
      if (href.indexOf(APPS[i][0]) !== -1) {
        app = APPS[i][1];
        break;
      }
    }
    return { app: app, store: store };
  }

  document.addEventListener('click', function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!el) return;
    var info = identifyStoreLink(el.getAttribute('href'));
    if (!info) return;
    window.fbq('track', 'Lead', {
      content_name: info.app,
      content_category: info.store,
    });
    window.fbq('trackCustom', 'StoreClick', {
      app: info.app,
      store: info.store,
      path: window.location.pathname,
    });
  });

  window.pranchetaTrackStoreRedirect = function (app, store, targetUrl) {
    window.fbq('track', 'Lead', {
      content_name: app,
      content_category: store,
    });
    window.fbq('trackCustom', 'StoreRedirect', {
      app: app,
      store: store,
      path: window.location.pathname,
    });
    if (pixelFailed) {
      window.location.replace(targetUrl);
      return;
    }
    setTimeout(function () {
      window.location.replace(targetUrl);
    }, 400);
  };
})();
