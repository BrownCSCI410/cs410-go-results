// Go Arena: table filter for the games list (no external code).
(function () {
  "use strict";
  var inputs = document.querySelectorAll("input.filter[data-table]");
  Array.prototype.forEach.call(inputs, function (inp) {
    var table = document.getElementById(inp.getAttribute("data-table"));
    if (!table) return;
    inp.addEventListener("input", function () {
      var q = inp.value.toLowerCase().trim();
      Array.prototype.forEach.call(table.tBodies[0].rows, function (row) {
        row.style.display = !q || row.textContent.toLowerCase().indexOf(q) >= 0 ? "" : "none";
      });
    });
  });
})();
