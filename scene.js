// Pikselowe niebo, tekstury kostki i awatar.
(function () {
  "use strict";

  var root = document.documentElement;
  var sky = document.getElementById("sky");
  var avatar = document.getElementById("avatar");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function texture(svg) {
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }

  root.style.setProperty("--tex-top", texture(
    "<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' shape-rendering='crispEdges'><rect width='16' height='16' fill='#5da130'/><rect y='10' width='16' height='6' fill='#6b4a2e'/><rect x='2' y='3' width='4' height='3' fill='#4a8226'/><rect x='11' y='1' width='3' height='4' fill='#75b83b'/><rect x='8' y='12' width='3' height='2' fill='#5a3d25'/></svg>"
  ));
  root.style.setProperty("--tex-side", texture(
    "<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' shape-rendering='crispEdges'><rect width='16' height='16' fill='#6b4a2e'/><rect width='16' height='4' fill='#5da130'/><rect x='2' y='2' width='4' height='2' fill='#4a8226'/><rect x='10' y='1' width='3' height='2' fill='#75b83b'/><rect x='3' y='8' width='3' height='2' fill='#5a3d25'/><rect x='11' y='12' width='4' height='3' fill='#7a5535'/></svg>"
  ));
  root.style.setProperty("--tex-bottom", texture(
    "<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' shape-rendering='crispEdges'><rect width='16' height='16' fill='#5a3d25'/><rect x='2' y='3' width='4' height='3' fill='#6b4a2e'/><rect x='10' y='10' width='4' height='3' fill='#49311f'/></svg>"
  ));

  if (avatar) {
    var avatarContext = avatar.getContext("2d");
    var colors = {
      H: "#49301f",
      S: "#e5aa72",
      s: "#f0bf88",
      E: "#29232a",
      B: "#345f9b"
    };
    var pixels = [
      "..HHHH..",
      ".HHHHHH.",
      ".HSssSH.",
      ".HEssEH.",
      ".HSssSH.",
      "..SSSS..",
      "..BSSB..",
      ".BB..BB."
    ];
    if (avatarContext) {
      pixels.forEach(function (row, y) {
        Array.prototype.forEach.call(row, function (pixel, x) {
          if (colors[pixel]) {
            avatarContext.fillStyle = colors[pixel];
            avatarContext.fillRect(x, y, 1, 1);
          }
        });
      });
    }
  }

  if (!sky) return;
  var context = sky.getContext("2d");
  if (!context) return;
  var stars = [];
  var frame = 0;
  var width = 0;
  var height = 0;

  function resizeSky() {
    var bounds = sky.getBoundingClientRect();
    width = Math.max(1, Math.floor(bounds.width / 4));
    height = Math.max(1, Math.floor(bounds.height / 4));
    sky.width = width;
    sky.height = height;
    stars = [];
    for (var i = 0; i < Math.max(18, Math.floor(width * height / 70)); i += 1) {
      stars.push({
        x: Math.floor(Math.random() * width),
        y: Math.floor(Math.random() * height * 0.7),
        phase: Math.random() * Math.PI * 2
      });
    }
    drawSky(0);
  }

  function drawSky(time) {
    var day = root.getAttribute("data-theme") === "day";
    var skyGradient = context.createLinearGradient(0, 0, 0, height);
    skyGradient.addColorStop(0, day ? "#72b7e5" : "#111a3a");
    skyGradient.addColorStop(1, day ? "#d7eff2" : "#394d72");
    context.fillStyle = skyGradient;
    context.fillRect(0, 0, width, height);

    context.fillStyle = day ? "#ffd66b" : "#f4d988";
    context.fillRect(Math.floor(width * 0.78), Math.floor(height * 0.16), 5, 5);
    context.fillStyle = day ? "#fff0a8" : "#fff1bd";
    context.fillRect(Math.floor(width * 0.78) + 1, Math.floor(height * 0.16) + 1, 3, 3);

    if (!day) {
      stars.forEach(function (star, index) {
        var opacity = reduceMotion ? 0.85 : 0.35 + (Math.sin(time / 650 + star.phase) + 1) * 0.3;
        context.globalAlpha = opacity;
        context.fillStyle = index % 4 === 0 ? "#f4d988" : "#ffffff";
        context.fillRect(star.x, star.y, 1, 1);
      });
      context.globalAlpha = 1;
    }

    var cloudShift = day || reduceMotion ? 0 : Math.floor(time / 1500) % Math.max(width, 1);
    context.fillStyle = day ? "rgba(255, 255, 255, 0.7)" : "rgba(151, 174, 207, 0.38)";
    context.fillRect((Math.floor(width * 0.12) + cloudShift) % width, Math.floor(height * 0.58), 10, 2);
    context.fillRect((Math.floor(width * 0.16) + cloudShift) % width, Math.floor(height * 0.54), 5, 2);
    context.fillRect((Math.floor(width * 0.58) + cloudShift) % width, Math.floor(height * 0.35), 8, 2);
    context.fillRect((Math.floor(width * 0.62) + cloudShift) % width, Math.floor(height * 0.31), 4, 2);
  }

  window.addEventListener("themechange", function () {
    drawSky(0);
  });

  function animate(time) {
    drawSky(time);
    frame = window.requestAnimationFrame(animate);
  }

  resizeSky();
  if (!reduceMotion) frame = window.requestAnimationFrame(animate);
  if (window.ResizeObserver) {
    new ResizeObserver(resizeSky).observe(sky);
  } else {
    window.addEventListener("resize", resizeSky);
  }
  window.addEventListener("pagehide", function () {
    if (frame) window.cancelAnimationFrame(frame);
  });
})();
