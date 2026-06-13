(function() {
  var menuButton = document.querySelector('[data-menu-toggle]');
  var mobilePanel = document.querySelector('[data-mobile-panel]');

  if (menuButton && mobilePanel) {
    menuButton.addEventListener('click', function() {
      mobilePanel.classList.toggle('is-open');
    });
  }

  var slider = document.querySelector('[data-hero-slider]');

  if (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(slider.querySelectorAll('[data-hero-dot]'));
    var prev = slider.querySelector('[data-hero-prev]');
    var next = slider.querySelector('[data-hero-next]');
    var current = 0;
    var timer = null;

    function setSlide(index) {
      if (!slides.length) {
        return;
      }

      current = (index + slides.length) % slides.length;

      slides.forEach(function(slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === current);
      });

      dots.forEach(function(dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === current);
      });
    }

    function startTimer() {
      stopTimer();
      timer = window.setInterval(function() {
        setSlide(current + 1);
      }, 5200);
    }

    function stopTimer() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    if (prev) {
      prev.addEventListener('click', function() {
        setSlide(current - 1);
        startTimer();
      });
    }

    if (next) {
      next.addEventListener('click', function() {
        setSlide(current + 1);
        startTimer();
      });
    }

    dots.forEach(function(dot, index) {
      dot.addEventListener('click', function() {
        setSlide(index);
        startTimer();
      });
    });

    slider.addEventListener('mouseenter', stopTimer);
    slider.addEventListener('mouseleave', startTimer);
    setSlide(0);
    startTimer();
  }

  var filterInputs = Array.prototype.slice.call(document.querySelectorAll('[data-card-filter]'));

  filterInputs.forEach(function(input) {
    var section = input.closest('section') || document;
    var cards = Array.prototype.slice.call(section.querySelectorAll('[data-card]'));
    var empty = section.querySelector('[data-empty-state]');

    input.addEventListener('input', function() {
      var value = input.value.trim().toLowerCase();
      var visible = 0;

      cards.forEach(function(card) {
        var text = (card.getAttribute('data-filter') || '').toLowerCase();
        var match = !value || text.indexOf(value) !== -1;
        card.classList.toggle('is-hidden', !match);

        if (match) {
          visible += 1;
        }
      });

      if (empty) {
        empty.hidden = visible !== 0;
      }
    });
  });

  var searchInputs = Array.prototype.slice.call(document.querySelectorAll('[data-global-search]'));

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, function(char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[char];
    });
  }

  function closeResults() {
    document.querySelectorAll('[data-search-results]').forEach(function(panel) {
      panel.classList.remove('is-open');
      panel.innerHTML = '';
    });
  }

  function renderResults(input) {
    var panel = input.parentElement.querySelector('[data-search-results]');
    var value = input.value.trim().toLowerCase();

    if (!panel) {
      return;
    }

    if (!value || !window.SEARCH_MOVIES) {
      panel.classList.remove('is-open');
      panel.innerHTML = '';
      return;
    }

    var matches = window.SEARCH_MOVIES.filter(function(item) {
      return item.search.indexOf(value) !== -1;
    }).slice(0, 8);

    panel.innerHTML = matches.map(function(item) {
      return '<a class="search-hit" href="' + escapeHtml(item.href) + '">' +
        '<img src="' + escapeHtml(item.cover) + '" alt="' + escapeHtml(item.title) + '">' +
        '<span><strong>' + escapeHtml(item.title) + '</strong><em>' + escapeHtml(item.year) + ' · ' + escapeHtml(item.region) + ' · ' + escapeHtml(item.genre) + '</em></span>' +
        '</a>';
    }).join('');

    panel.classList.toggle('is-open', matches.length > 0);
  }

  searchInputs.forEach(function(input) {
    input.addEventListener('input', function() {
      renderResults(input);
    });

    input.addEventListener('focus', function() {
      renderResults(input);
    });
  });

  document.addEventListener('click', function(event) {
    if (!event.target.closest('.nav-search') && !event.target.closest('.mobile-search')) {
      closeResults();
    }
  });
})();
