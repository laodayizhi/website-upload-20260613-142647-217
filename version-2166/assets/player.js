function initMoviePlayer(videoId, buttonId, source) {
  var video = document.getElementById(videoId);
  var button = document.getElementById(buttonId);

  if (!video || !button || !source) {
    return;
  }

  var frame = video.closest('.video-frame');
  var ready = false;
  var hlsInstance = null;

  function attach() {
    if (ready) {
      return;
    }

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = source;
      ready = true;
      return;
    }

    if (window.Hls && window.Hls.isSupported()) {
      hlsInstance = new window.Hls({
        enableWorker: true,
        lowLatencyMode: true
      });
      hlsInstance.loadSource(source);
      hlsInstance.attachMedia(video);
      ready = true;
      return;
    }

    video.src = source;
    ready = true;
  }

  function start() {
    attach();

    if (frame) {
      frame.classList.add('is-playing');
    }

    var playResult = video.play();

    if (playResult && typeof playResult.catch === 'function') {
      playResult.catch(function() {});
    }
  }

  button.addEventListener('click', start);

  video.addEventListener('click', function() {
    if (video.paused) {
      start();
    }
  });

  video.addEventListener('play', function() {
    if (frame) {
      frame.classList.add('is-playing');
    }
  });

  video.addEventListener('pause', function() {
    if (frame && video.currentTime === 0) {
      frame.classList.remove('is-playing');
    }
  });

  window.addEventListener('beforeunload', function() {
    if (hlsInstance) {
      hlsInstance.destroy();
      hlsInstance = null;
    }
  });
}
