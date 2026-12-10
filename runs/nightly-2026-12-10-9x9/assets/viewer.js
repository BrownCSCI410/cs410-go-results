// Go Arena game viewer. It only displays positions the engine computed at build time
// (positions[k] = board after k moves, "." empty, "B" black, "W" white); it has no Go rules.
(function () {
  "use strict";
  var el = document.getElementById("game-data");
  if (!el) return;
  var g = JSON.parse(el.textContent);
  var N = g.size, n = g.positions.length - 1, ply = 0, timer = null;
  var board = document.getElementById("board");
  var cellPx = Math.max(36, Math.min(72, Math.floor(360 / N)));
  board.style.setProperty("--cell", cellPx + "px");
  board.style.gridTemplateColumns = "20px repeat(" + N + ", " + cellPx + "px)";
  board.style.gridTemplateRows = "20px repeat(" + N + ", " + cellPx + "px)";

  function div(cls, text) { var d = document.createElement("div"); d.className = cls; if (text !== undefined) d.textContent = text; return d; }
  board.appendChild(div("lbl", ""));
  for (var c = 0; c < N; c++) board.appendChild(div("lbl", String.fromCharCode(97 + c)));
  var cells = [];
  for (var r = 0; r < N; r++) {
    board.appendChild(div("lbl", String(r)));
    for (var c2 = 0; c2 < N; c2++) {
      var cls = "cell" + (c2 === 0 ? " c0" : "") + (c2 === N - 1 ? " cN" : "") + (r === 0 ? " r0" : "") + (r === N - 1 ? " rN" : "");
      var cell = div(cls);
      cell.title = String.fromCharCode(97 + c2) + r + " (" + (r * N + c2) + ")";
      board.appendChild(cell);
      cells.push(cell);
    }
  }

  var list = document.getElementById("movelist");
  var items = [];
  for (var i = 0; i < g.moves.length; i++) {
    var li = document.createElement("li");
    li.textContent = (g.players[i] === 0 ? "B " : "W ") + g.labels[i];
    if (g.removed[i] && g.removed[i].length) {
      var x = document.createElement("span"); x.className = "x"; x.textContent = " x" + g.removed[i].length;
      x.title = "captured " + g.removed[i].length; li.appendChild(x);
    }
    li.setAttribute("data-ply", i + 1);
    li.addEventListener("click", function () { stop(); show(parseInt(this.getAttribute("data-ply"), 10)); });
    list.appendChild(li);
    items.push(li);
  }

  var slider = document.getElementById("slider");
  slider.max = n;
  var status = document.getElementById("status");
  var caps = document.getElementById("caps");
  var playBtn = document.getElementById("play");

  function show(k) {
    ply = Math.max(0, Math.min(n, k));
    var pos = g.positions[ply];
    var lastMove = ply > 0 ? g.moves[ply - 1] : -1;
    var removed = ply > 0 ? (g.removed[ply - 1] || []) : [];
    for (var p = 0; p < cells.length; p++) {
      var cell = cells[p];
      cell.textContent = "";
      var s = pos.charAt(p);
      if (s === "B" || s === "W") {
        var st = div("stone " + (s === "B" ? "b" : "w") + (p === lastMove ? " last" : ""));
        cell.appendChild(st);
      }
      if (removed.indexOf(p) >= 0) cell.appendChild(div("cap", "×"));
    }
    var txt;
    if (ply === 0) txt = "Start position (" + n + " moves)";
    else txt = "Move " + ply + " / " + n + ": " + (g.players[ply - 1] === 0 ? "Black " : "White ") + g.labels[ply - 1] +
      (removed.length ? " (captures " + removed.length + ")" : "");
    status.textContent = txt;
    caps.textContent = "Stones captured so far: by Black " + g.captures[ply][0] + ", by White " + g.captures[ply][1];
    slider.value = ply;
    for (var j = 0; j < items.length; j++) items[j].className = (j === ply - 1) ? "cur" : "";
    if (ply > 0) {
      var cur = items[ply - 1], box = list;
      if (cur.offsetTop < box.scrollTop || cur.offsetTop > box.scrollTop + box.clientHeight - 20) box.scrollTop = cur.offsetTop - 40;
    }
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } playBtn.textContent = "▶"; playBtn.title = "Play"; }
  function play() {
    if (timer) { stop(); return; }
    if (ply >= n) show(0);
    playBtn.textContent = "❚❚"; playBtn.title = "Pause";
    var ms = parseInt(document.getElementById("speed").value, 10);
    timer = setInterval(function () { if (ply >= n) { stop(); return; } show(ply + 1); }, ms);
  }
  document.getElementById("first").onclick = function () { stop(); show(0); };
  document.getElementById("prev").onclick = function () { stop(); show(ply - 1); };
  document.getElementById("next").onclick = function () { stop(); show(ply + 1); };
  document.getElementById("last").onclick = function () { stop(); show(n); };
  playBtn.onclick = play;
  document.getElementById("speed").onchange = function () { if (timer) { stop(); play(); } };
  slider.oninput = function () { stop(); show(parseInt(slider.value, 10)); };
  document.addEventListener("keydown", function (e) {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")) return;
    if (e.key === "ArrowLeft") { stop(); show(ply - 1); e.preventDefault(); }
    else if (e.key === "ArrowRight") { stop(); show(ply + 1); e.preventDefault(); }
    else if (e.key === "Home") { stop(); show(0); e.preventDefault(); }
    else if (e.key === "End") { stop(); show(n); e.preventDefault(); }
    else if (e.key === " ") { play(); e.preventDefault(); }
  });
  var start = parseInt((location.hash || "").replace("#", ""), 10);
  show(isNaN(start) ? n : start);
})();
