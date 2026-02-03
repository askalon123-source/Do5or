(function applyTheme() {
    const isDarkMode = localStorage.getItem("theme_mode") === "true";

    if (isDarkMode) {
        document.documentElement.classList.add("dark");
    } else {
        document.documentElement.classList.remove("dark");
    }
})();
