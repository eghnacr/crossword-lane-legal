// Which social network a visitor came from, carried to the store badges so
// the store can count the install under that name:
//   https://crosswordlane.com/?from=instagram
//   https://crosswordlane.com/?from=facebook
// App Store Connect shows it in Analytics > Campaigns, Play Console as the
// UTM source. Nothing is stored or sent from this page; without a source the
// badges stay as they are in the HTML.
(function () {
  'use strict';

  var PROVIDER = '126727017'; // App Store Connect's provider token (pt)

  function sourceOf(search, referrer) {
    var params = new URLSearchParams(search);
    var from = (params.get('from') || '').toLowerCase();
    if (/^[a-z0-9_-]{1,30}$/.test(from)) return from;

    // A link shared without our tag: the network's own tag, then the page
    // the visitor came from.
    var own = { ig: 'instagram', instagram: 'instagram', fb: 'facebook', facebook: 'facebook' };
    var utm = (params.get('utm_source') || '').toLowerCase();
    if (own.hasOwnProperty(utm)) return own[utm];
    var host = /^https?:\/\/(?:[^\/?#]+\.)?(instagram|facebook)\.com(?:[\/?#]|$)/i.exec(referrer);
    return host ? host[1].toLowerCase() : null;
  }

  var source = sourceOf(location.search, document.referrer);
  if (!source) return;

  document.querySelectorAll('a.badge').forEach(function (a) {
    var url = new URL(a.href);
    if (url.hostname === 'apps.apple.com') {
      url.searchParams.set('pt', PROVIDER);
      url.searchParams.set('ct', source);
      url.searchParams.set('mt', '8');
    } else if (url.hostname === 'play.google.com') {
      url.searchParams.set('referrer',
        'utm_source=' + source + '&utm_medium=social&utm_campaign=' + source);
    } else {
      return;
    }
    a.href = url.href;
  });
})();
