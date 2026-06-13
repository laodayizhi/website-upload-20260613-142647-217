(function () {
  function all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function one(selector, root) {
    return (root || document).querySelector(selector);
  }

  function initMenu() {
    var toggle = one('.menu-toggle');
    var menu = one('.mobile-nav');
    if (!toggle || !menu) {
      return;
    }
    toggle.addEventListener('click', function () {
      var opened = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!opened));
      menu.hidden = opened;
    });
  }

  function initHero() {
    var slides = all('.hero-slide');
    var dots = all('.hero-dot');
    if (!slides.length || !dots.length) {
      return;
    }
    var index = 0;
    var timer;

    function show(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('active', slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('active', dotIndex === index);
      });
    }

    function start() {
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5200);
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        window.clearInterval(timer);
        show(Number(dot.getAttribute('data-target')) || 0);
        start();
      });
    });

    start();
  }

  function initSearch() {
    var input = one('#site-search-input');
    var results = one('#site-search-results');
    if (!input || !results || !window.MOVIES_INDEX && typeof MOVIES_INDEX === 'undefined') {
      return;
    }
    var data = typeof MOVIES_INDEX !== 'undefined' ? MOVIES_INDEX : window.MOVIES_INDEX;

    function render(items) {
      if (!items.length) {
        results.hidden = true;
        results.innerHTML = '';
        return;
      }
      results.innerHTML = items.slice(0, 16).map(function (item) {
        return '<a class="search-result-item" href="' + item.url + '">' +
          '<img src="' + item.cover + '" alt="' + escapeHtml(item.title) + '">' +
          '<span><strong>' + escapeHtml(item.title) + '</strong>' +
          '<span>' + escapeHtml(item.year + ' · ' + item.region + ' · ' + item.genre) + '</span></span>' +
          '</a>';
      }).join('');
      results.hidden = false;
    }

    input.addEventListener('input', function () {
      var keyword = input.value.trim().toLowerCase();
      if (keyword.length < 1) {
        render([]);
        return;
      }
      var matched = data.filter(function (item) {
        return [item.title, item.year, item.region, item.type, item.genre, item.category, item.oneLine]
          .join(' ')
          .toLowerCase()
          .indexOf(keyword) !== -1;
      });
      render(matched);
    });

    document.addEventListener('click', function (event) {
      if (!results.contains(event.target) && event.target !== input) {
        results.hidden = true;
      }
    });
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function initLocalFilters() {
    var input = one('.local-filter-input');
    var cards = all('.filterable-grid .movie-card');
    var buttons = all('[data-filter-year]');
    if (!cards.length) {
      return;
    }
    var activeYear = 'all';

    function apply() {
      var keyword = input ? input.value.trim().toLowerCase() : '';
      cards.forEach(function (card) {
        var text = [
          card.getAttribute('data-title'),
          card.getAttribute('data-region'),
          card.getAttribute('data-type'),
          card.getAttribute('data-year'),
          card.getAttribute('data-genre')
        ].join(' ').toLowerCase();
        var year = card.getAttribute('data-year');
        var visible = (!keyword || text.indexOf(keyword) !== -1) && (activeYear === 'all' || year === activeYear);
        card.style.display = visible ? '' : 'none';
      });
    }

    if (input) {
      input.addEventListener('input', apply);
    }
    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        activeYear = button.getAttribute('data-filter-year') || 'all';
        buttons.forEach(function (item) {
          item.classList.toggle('active', item === button);
        });
        apply();
      });
    });
  }

  function initPlayers() {
    all('.movie-player').forEach(function (video) {
      var url = video.getAttribute('data-hls');
      if (!url) {
        return;
      }
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = url;
      } else if (window.Hls && window.Hls.isSupported()) {
        var hls = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hls.loadSource(url);
        hls.attachMedia(video);
      } else {
        video.src = url;
      }
      var frame = video.closest('.player-frame');
      var button = frame ? frame.querySelector('.player-start') : null;
      if (button) {
        button.addEventListener('click', function () {
          button.classList.add('is-hidden');
          video.play().catch(function () {});
        });
        video.addEventListener('play', function () {
          button.classList.add('is-hidden');
        });
        video.addEventListener('pause', function () {
          if (!video.ended) {
            button.classList.remove('is-hidden');
          }
        });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMenu();
    initHero();
    initSearch();
    initLocalFilters();
    initPlayers();
  });
})();
