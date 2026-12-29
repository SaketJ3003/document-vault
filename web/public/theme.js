// Runs before the page is drawn, so a saved theme never flashes the wrong colours first.
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
  document.documentElement.dataset.theme = savedTheme;
}
