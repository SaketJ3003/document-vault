// Runs before the page is drawn, so a saved theme never flashes the wrong colours first.
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
  document.documentElement.dataset.theme = savedTheme;
  for (const meta of document.querySelectorAll('meta[name=theme-color]')) {
    meta.content = savedTheme === 'dark' ? '#0d1330' : '#e8edfb';
  }
}
