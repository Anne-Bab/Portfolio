document.addEventListener("DOMContentLoaded", function () {
  var tabs = document.querySelectorAll(".game-tab");
  var panels = document.querySelectorAll(".game-panel");

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var game = tab.getAttribute("data-game");
      tabs.forEach(function (t) { t.classList.remove("active"); });
      panels.forEach(function (p) { p.classList.remove("active"); });
      tab.classList.add("active");
      var panel = document.getElementById("panel-" + game);
      if (panel) panel.classList.add("active");
    });
  });
});
