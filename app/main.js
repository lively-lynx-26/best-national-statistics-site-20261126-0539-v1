// Boot NusaAngka: bangun navigasi, lalu render halaman dari hash.
(function () {
  const nav = document.getElementById("nav");
  nav.innerHTML = VIEWS.nav.map(function (n) {
    return '<a href="' + n.hash + '">' + n.label + '</a>';
  }).join("");
  document.getElementById("year").textContent = new Date().getFullYear();
  window.addEventListener("hashchange", VIEWS.route);
  VIEWS.route();
})();
