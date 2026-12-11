(function () {
  var note = document.querySelector(".copy-note");
  document.querySelectorAll(".color[data-hex]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var hex = btn.getAttribute("data-hex");
      var done = function () {
        document.querySelectorAll(".color.copied").forEach(function (b) { b.classList.remove("copied"); });
        btn.classList.add("copied");
        if (note) note.textContent = hex + " copied";
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(hex).then(done, function () { if (note) note.textContent = hex; });
      } else if (note) { note.textContent = hex; }
    });
  });
})();
