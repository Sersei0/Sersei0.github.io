const langBoutton = document.getElementById("langBoutton");

function updateLanguage() {
    const lang = langBoutton.checked ? "fr" : "en";

    document.querySelectorAll("[data-en][data-fr]").forEach(element => {
        element.textContent = element.dataset[lang];
    });
}

langBoutton.addEventListener("change", updateLanguage);

// Langue par défaut au chargement
updateLanguage();