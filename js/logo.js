// Swap the logo dot for the spinning Earth once images/logo-globe.png (36 frames) has loaded; the dot stays if it fails.
// Playback (all 36 frames at 9 fps, still when reduced motion is on) is the .is-globe animation in css/style.css.
(function () {
  var script = document.currentScript;
  var img = new Image();
  img.onload = function () {
    var marks = document.querySelectorAll('.logo-mark');
    for (var i = 0; i < marks.length; i++) marks[i].classList.add('is-globe');
  };
  img.src = new URL('../images/logo-globe.png', script.src).href;
})();
