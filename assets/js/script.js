/* ==========================================================================
   SCRIPT PRINCIPAL DU PORTFOLIO - VICKY DERAMBURE (BTS SIO SLAM)
   Gère :
   1. Le menu burger responsive (ouverture / fermeture sur mobile)
   2. Le filtrage dynamique des projets (page Projets)
   3. L'accordéon cliquable et les filtres des expériences (page Expériences)
   4. La validation et l'envoi du formulaire de contact (page Contact)
   ========================================================================== */

// On attend que tout le DOM (HTML) soit chargé avant d'exécuter le script
document.addEventListener("DOMContentLoaded", () => {

    /* ======================================================================
       1. GESTION DU MENU RESPONSIVE (TÉLÉPHONE & TABLETTE)
       ====================================================================== */
    const burgerBtn = document.getElementById("burgerBtn");       // Bouton icône menu
    const sidebar = document.getElementById("sidebar");           // Barre latérale <aside>
    const overlay = document.getElementById("sidebarOverlay");    // Fond sombre derrière le menu

    // Fonction permettant d'ouvrir ou fermer la sidebar
    function toggleMenu() {
        if (!sidebar || !overlay) return;

        // Ajoute ou retire la classe "open" sur la sidebar et "active" sur l'overlay
        const estOuvert = sidebar.classList.toggle("open");
        overlay.classList.toggle("active", estOuvert);

        // Change l'icône du bouton burger (liste <-> croix)
        const icone = burgerBtn.querySelector("i");
        if (icone) {
            icone.className = estOuvert ? "bi bi-x-lg" : "bi bi-list";
        }
    }

    // Écouteur de clic sur le bouton burger
    if (burgerBtn) {
        burgerBtn.addEventListener("click", toggleMenu);
    }

    // Ferme le menu si l'utilisateur clique sur le fond sombre à côté
    if (overlay) {
        overlay.addEventListener("click", toggleMenu);
    }


    /* ======================================================================
       2. FILTRAGE DES PROJETS (PAGE PROJETS)
       ====================================================================== */
    const boutonsFiltreProjet = document.querySelectorAll("[data-filter-project]");
    const cartesProjet = document.querySelectorAll("[data-project-category]");

    // Si on se trouve sur la page Projets (les boutons existent)
    if (boutonsFiltreProjet.length > 0) {
        boutonsFiltreProjet.forEach((bouton) => {
            bouton.addEventListener("click", () => {
                // Récupère la catégorie choisie (ex: "all", "web", "jeu")
                const categorieChoisie = bouton.dataset.filterProject;

                // Met à jour le style du bouton actif
                boutonsFiltreProjet.forEach((btn) => btn.classList.remove("active"));
                bouton.classList.add("active");

                // Parcourt chaque projet pour l'afficher ou le masquer
                cartesProjet.forEach((carte) => {
                    const categorieCarte = carte.dataset.projectCategory;

                    if (categorieChoisie === "all" || categorieCarte === categorieChoisie) {
                        carte.classList.remove("cache"); // Affiche la carte
                    } else {
                        carte.classList.add("cache");    // Masque la carte
                    }
                });
            });
        });
    }


    /* ======================================================================
       3. CARTES CLIQUABLES & FILTRES (PAGE EXPÉRIENCES / PARCOURS)
       ====================================================================== */
    const cartesExperience = document.querySelectorAll(".exp-carte");

    // Permet de cliquer sur une expérience pour déplier / replier ses missions
    cartesExperience.forEach((carte) => {
        carte.addEventListener("click", () => {
            // Bascule la classe "open" qui affiche .exp-details en CSS
            carte.classList.toggle("open");

            // Met à jour l'attribut d'accessibilité aria-expanded
            const estDepliee = carte.classList.contains("open");
            carte.setAttribute("aria-expanded", estDepliee);
        });

        // Permet aussi d'ouvrir/fermer au clavier (touche Entrée ou Espace)
        carte.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                carte.click();
            }
        });
    });

    // Gestion des boutons de filtre d'expériences (Toutes / Informatique / Autres)
    const boutonsFiltreExp = document.querySelectorAll("[data-filter-exp]");
    if (boutonsFiltreExp.length > 0) {
        boutonsFiltreExp.forEach((bouton) => {
            bouton.addEventListener("click", () => {
                const typeChoisi = bouton.dataset.filterExp;

                // Met à jour le bouton actif
                boutonsFiltreExp.forEach((btn) => btn.classList.remove("active"));
                bouton.classList.add("active");

                // Affiche uniquement les expériences correspondant au filtre
                cartesExperience.forEach((carte) => {
                    const typeCarte = carte.dataset.expType;
                    if (typeChoisi === "all" || typeCarte === typeChoisi) {
                        carte.classList.remove("cache");
                    } else {
                        carte.classList.add("cache");
                    }
                });
            });
        });
    }


    /* ======================================================================
       4. GESTION DU FORMULAIRE DE CONTACT (PAGE CONTACT)
       ====================================================================== */
    const contactForm = document.getElementById("contactForm");
    const formFeedback = document.getElementById("formFeedback");

    if (contactForm && formFeedback) {
        contactForm.addEventListener("submit", async (event) => {
            // Empêche le rechargement brutal de la page lors de la soumission
            event.preventDefault();

            // Récupération et nettoyage (.trim()) des valeurs saisies par l'utilisateur
            const nom = document.getElementById("nom").value.trim();
            const email = document.getElementById("email").value.trim();
            const sujet = document.getElementById("sujet").value.trim();
            const message = document.getElementById("message").value.trim();

            // Vérification simple des champs obligatoires côté client
            if (!nom || !email || !message) {
                afficherMessage("Veuillez remplir tous les champs obligatoires.", "erreur");
                return;
            }

            // Vérification du format de l'adresse email avec une expression régulière (Regex)
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                afficherMessage("Veuillez saisir une adresse email valide.", "erreur");
                return;
            }

            // Récupère l'URL d'action du formulaire (ex: Formspree ou script PHP/Flask)
            const actionUrl = contactForm.getAttribute("action");

            // Si un endpoint externe (ex: Formspree) est configuré, on envoie en AJAX (fetch)
            if (actionUrl && actionUrl.startsWith("https://formspree.io/")) {
                try {
                    const reponse = await fetch(actionUrl, {
                        method: "POST",
                        headers: { "Accept": "application/json" },
                        body: new FormData(contactForm)
                    });

                    if (reponse.ok) {
                        afficherMessage("Merci " + nom + " ! Votre message a bien été envoyé.", "succes");
                        contactForm.reset(); // Vide le formulaire après l'envoi
                    } else {
                        afficherMessage("Une erreur est survenue lors de l'envoi. Vous pouvez m'écrire directement par email.", "erreur");
                    }
                } catch (erreur) {
                    afficherMessage("Impossible de contacter le serveur d'envoi. Vérifiez votre connexion.", "erreur");
                }
            } else {
                // Mode par défaut (sans serveur) : ouvre le client mail avec le message pré-rempli
                const mailtoLien = `mailto:vicky.derambure62@gmail.com?subject=${encodeURIComponent(sujet + " - " + nom)}&body=${encodeURIComponent("Nom : " + nom + "\nEmail : " + email + "\n\nMessage :\n" + message)}`;
                window.location.href = mailtoLien;

                afficherMessage("Votre messagerie va s'ouvrir avec votre message pré-rempli. Merci " + nom + " !", "succes");
                contactForm.reset();
            }
        });
    }

    // Fonction utilitaire pour afficher un bandeau de confirmation ou d'erreur sous le formulaire
    function afficherMessage(texte, type) {
        formFeedback.textContent = texte;
        formFeedback.className = "message-retour " + type;
    }

});
