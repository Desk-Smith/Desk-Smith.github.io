// Toggle dark mode
const toggle = document.querySelector("#theme-button");

toggle.addEventListener("click", function() {
    document.documentElement.classList.toggle("dark");
    if (toggle.textContent === "◐") {
        toggle.textContent = "◑";
    } else {
        toggle.textContent = "◐";
    }
});

// Mobile menu (hamburger). The button only shows on narrow screens (see style.css).
const navbar = document.querySelector(".navbar");
const navToggle = document.querySelector("#nav-toggle");

function setMenuOpen(open) {
    navbar.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Menu");
}

navToggle.addEventListener("click", function() {
    setMenuOpen(!navbar.classList.contains("is-open"));
});

// Escape closes the menu and returns focus to its button
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape" && navbar.classList.contains("is-open")) {
        setMenuOpen(false);
        navToggle.focus();
    }
});

// Leaving the mobile layout (rotating, resizing) resets the menu
window.matchMedia("(max-width: 40rem)").addEventListener("change", function(event) {
    if (!event.matches) {
        setMenuOpen(false);
    }
});

// Set the current year in the footer
document.querySelector("#current-year").textContent = new Date().getFullYear();
