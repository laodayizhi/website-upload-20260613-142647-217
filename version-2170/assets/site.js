(function () {
  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
    } else {
      callback();
    }
  }

  function bindMenu() {
    var button = document.querySelector("[data-menu-button]");
    var menu = document.querySelector("[data-mobile-menu]");
    if (!button || !menu) {
      return;
    }
    button.addEventListener("click", function () {
      menu.classList.toggle("open");
      button.textContent = menu.classList.contains("open") ? "×" : "☰";
    });
  }

  function bindHero() {
    var slides = Array.prototype.slice.call(document.querySelectorAll("[data-hero-slide]"));
    var dots = Array.prototype.slice.call(document.querySelectorAll("[data-hero-dot]"));
    if (slides.length === 0) {
      return;
    }
    var index = 0;
    var timer = null;
    function show(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, itemIndex) {
        slide.classList.toggle("active", itemIndex === index);
      });
      dots.forEach(function (dot, itemIndex) {
        dot.classList.toggle("active", itemIndex === index);
      });
    }
    function start() {
      stop();
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5200);
    }
    function stop() {
      if (timer) {
        window.clearInterval(timer);
      }
    }
    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        var target = Number(dot.getAttribute("data-hero-dot"));
        show(target);
        start();
      });
    });
    var slider = document.querySelector("[data-hero-slider]");
    if (slider) {
      slider.addEventListener("mouseenter", stop);
      slider.addEventListener("mouseleave", start);
    }
    start();
  }

  function buildYearOptions(cards, select) {
    if (!select || select.options.length > 1) {
      return;
    }
    var years = cards.map(function (card) {
      return card.getAttribute("data-year");
    }).filter(Boolean).filter(function (value, index, list) {
      return list.indexOf(value) === index;
    }).sort(function (a, b) {
      return Number(b) - Number(a);
    });
    years.forEach(function (year) {
      var option = document.createElement("option");
      option.value = year;
      option.textContent = year;
      select.appendChild(option);
    });
  }

  function bindFilters() {
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-card]"));
    if (cards.length === 0) {
      return;
    }
    var keywordInput = document.querySelector("[data-page-search]");
    var yearSelect = document.querySelector("[data-year-filter]");
    var categorySelect = document.querySelector("[data-category-filter]");
    var sortSelect = document.querySelector("[data-sort-filter]");
    var container = document.querySelector("[data-card-container]");
    buildYearOptions(cards, yearSelect);
    var query = new URLSearchParams(window.location.search).get("q") || "";
    if (keywordInput && query) {
      keywordInput.value = query;
    }
    cards.forEach(function (card, index) {
      card.setAttribute("data-default-index", String(index));
    });
    function apply() {
      var keyword = keywordInput ? keywordInput.value.trim().toLowerCase() : "";
      var year = yearSelect ? yearSelect.value : "";
      var category = categorySelect ? categorySelect.value : "";
      cards.forEach(function (card) {
        var text = (card.getAttribute("data-search") || "").toLowerCase();
        var matched = true;
        if (keyword && text.indexOf(keyword) === -1) {
          matched = false;
        }
        if (year && card.getAttribute("data-year") !== year) {
          matched = false;
        }
        if (category && card.getAttribute("data-category") !== category) {
          matched = false;
        }
        card.hidden = !matched;
      });
      if (container && sortSelect) {
        var visible = cards.filter(function (card) {
          return !card.hidden;
        });
        var hidden = cards.filter(function (card) {
          return card.hidden;
        });
        if (sortSelect.value === "year-desc") {
          visible.sort(function (a, b) {
            return Number(b.getAttribute("data-year")) - Number(a.getAttribute("data-year"));
          });
        } else if (sortSelect.value === "year-asc") {
          visible.sort(function (a, b) {
            return Number(a.getAttribute("data-year")) - Number(b.getAttribute("data-year"));
          });
        } else {
          visible.sort(function (a, b) {
            return Number(a.getAttribute("data-default-index")) - Number(b.getAttribute("data-default-index"));
          });
        }
        visible.concat(hidden).forEach(function (card) {
          container.appendChild(card);
        });
      }
    }
    [keywordInput, yearSelect, categorySelect, sortSelect].forEach(function (control) {
      if (control) {
        control.addEventListener("input", apply);
        control.addEventListener("change", apply);
      }
    });
    apply();
  }

  window.initializeMoviePlayer = function (config) {
    ready(function () {
      var video = document.getElementById(config.videoId);
      var button = document.getElementById(config.buttonId);
      var message = document.getElementById(config.messageId);
      var stream = config.source;
      var prepared = false;
      var hls = null;
      if (!video || !button || !stream) {
        return;
      }
      function showMessage(text) {
        if (message) {
          message.textContent = text;
          message.hidden = false;
        }
      }
      function playVideo() {
        var promise = video.play();
        if (promise && typeof promise.catch === "function") {
          promise.catch(function () {
            video.controls = true;
          });
        }
      }
      function prepare() {
        if (prepared) {
          return;
        }
        prepared = true;
        video.controls = true;
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = stream;
          video.addEventListener("loadedmetadata", playVideo, { once: true });
          video.load();
          return;
        }
        if (window.Hls && window.Hls.isSupported()) {
          hls = new window.Hls({
            enableWorker: true,
            lowLatencyMode: true
          });
          hls.loadSource(stream);
          hls.attachMedia(video);
          hls.on(window.Hls.Events.MANIFEST_PARSED, playVideo);
          hls.on(window.Hls.Events.ERROR, function (event, data) {
            if (data && data.fatal) {
              showMessage("暂时无法播放，请稍后再试");
              if (hls) {
                hls.destroy();
              }
            }
          });
          return;
        }
        showMessage("暂时无法播放，请稍后再试");
      }
      button.addEventListener("click", function () {
        button.hidden = true;
        prepare();
        playVideo();
      });
      video.addEventListener("click", function () {
        if (video.paused) {
          playVideo();
        }
      });
    });
  };

  ready(function () {
    bindMenu();
    bindHero();
    bindFilters();
  });
})();
