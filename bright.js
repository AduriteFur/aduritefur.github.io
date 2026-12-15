const theme = window.matchMedia("(prefers-color-scheme: dark)");

function updateTheme() {
  document.documentElement.dataset.theme = theme.matches ? "dark" : "light";
}

updateTheme();
theme.addEventListener("change", updateTheme);
