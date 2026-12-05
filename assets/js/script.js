// On attend que tout le DOM (HTML) soit chargé avant d'exécuter le script
document.addEventListener("DOMContentLoaded", () => {

    // Constante de configuration facile à modifier si besoin
    const EMAIL_CONTACT = "vicky.derambure62@gmail.com";


    /* 1. GESTION DU MENU RESPONSIVE (TÉLÉPHONE & TABLETTE) */

    const burgerBtn = document.getElementById("burgerBtn");
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebarOverlay");

    function toggleMenu() {
        if (!sidebar || !overlay) return;

        // Ajoute ou retire la classe "open" sur la sidebar et synchronise l'overlay
        const estOuvert = sidebar.classList.toggle("open");
        overlay.classList.toggle("active", estOuvert);

        // Met à jour l'icône et l'accessibilité du bouton burger s'il existe
        if (burgerBtn) {
            burgerBtn.setAttribute("aria-expanded", String(estOuvert));

            const icone = burgerBtn.querySelector("i");
            if (icone) {
                icone.classList.toggle("bi-x-lg", estOuvert);
                icone.classList.toggle("bi-list", !estOuvert);
            }
        }
    }

    if (burgerBtn) {
        burgerBtn.addEventListener("click", toggleMenu);
    }

    if (overlay) {
        overlay.addEventListener("click", toggleMenu);
    }

    // Ferme le menu avec la touche Échap s'il est ouvert
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && sidebar && sidebar.classList.contains("open")) {
            toggleMenu();
        }
    });


    /* 2. FONCTION RÉUTILISABLE POUR LES FILTRES (PROJETS & EXPÉRIENCES) */

    function initialiserFiltres(selecteurBoutons, selecteurElements, cleBouton, cleElement) {
        const boutons = document.querySelectorAll(selecteurBoutons);
        const elements = document.querySelectorAll(selecteurElements);

        if (boutons.length === 0 || elements.length === 0) return;

        boutons.forEach((bouton) => {
            bouton.addEventListener("click", () => {
                const categorieChoisie = bouton.dataset[cleBouton];

                // Met à jour le style du bouton actif
                boutons.forEach((btn) => btn.classList.remove("active"));
                bouton.classList.add("active");

                // Affiche ou masque chaque élément selon le filtre sélectionné
                elements.forEach((element) => {
                    const categorieElement = element.dataset[cleElement];
                    const doitAfficher = categorieChoisie === "all" || categorieElement === categorieChoisie;

                    element.classList.toggle("cache", !doitAfficher);
                });
            });
        });
    }

    // Initialisation des filtres sur la page Projets et la page Expériences
    initialiserFiltres("[data-filter-project]", "[data-project-category]", "filterProject", "projectCategory");
    initialiserFiltres("[data-filter-exp]", ".exp-carte", "filterExp", "expType");


    /* 3. CARTES CLIQUABLES (PAGE EXPÉRIENCES / PARCOURS) */

    const cartesExperience = document.querySelectorAll(".exp-carte");

    function toggleCarteExperience(carte) {
        const estDepliee = carte.classList.toggle("open");
        carte.setAttribute("aria-expanded", String(estDepliee));
    }

    cartesExperience.forEach((carte) => {
        carte.addEventListener("click", () => {
            toggleCarteExperience(carte);
        });

        // Ouverture et fermeture au clavier (Entrée ou Espace)
        carte.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggleCarteExperience(carte);
            }
        });
    });


    /* 4. GESTION DU FORMULAIRE DE CONTACT (PAGE CONTACT) */

    const contactForm = document.getElementById("contactForm");
    const formFeedback = document.getElementById("formFeedback");

    function afficherMessage(texte, type) {
        if (!formFeedback) return;
        formFeedback.textContent = texte;
        formFeedback.className = `message-retour ${type}`;
    }

    if (contactForm && formFeedback) {
        const champNom = document.getElementById("nom");
        const champEmail = document.getElementById("email");
        const champSujet = document.getElementById("sujet");
        const champMessage = document.getElementById("message");
        const boutonEnvoi = contactForm.querySelector('button[type="submit"]');

        contactForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            if (!champNom || !champEmail || !champMessage) return;

            const nom = champNom.value.trim();
            const email = champEmail.value.trim();
            const sujet = champSujet ? champSujet.value.trim() : "";
            const message = champMessage.value.trim();

            // Vérification des champs obligatoires côté client
            if (!nom || !email || !message) {
                afficherMessage("Veuillez remplir tous les champs obligatoires.", "erreur");
                return;
            }

            // Vérification du format de l'adresse email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                afficherMessage("Veuillez saisir une adresse email valide.", "erreur");
                return;
            }

            const actionUrl = contactForm.getAttribute("action");

            // Envoi en AJAX si un endpoint Formspree est configuré
            if (actionUrl && actionUrl.startsWith("https://formspree.io/")) {
                if (boutonEnvoi) boutonEnvoi.disabled = true;

                try {
                    const reponse = await fetch(actionUrl, {
                        method: "POST",
                        headers: { "Accept": "application/json" },
                        body: new FormData(contactForm)
                    });

                    if (reponse.ok) {
                        afficherMessage(`Merci ${nom} ! Votre message a bien été envoyé.`, "succes");
                        contactForm.reset();
                    } else {
                        afficherMessage("Une erreur est survenue lors de l'envoi. Vous pouvez m'écrire directement par email.", "erreur");
                    }
                } catch (erreur) {
                    afficherMessage("Impossible de contacter le serveur d'envoi. Vérifiez votre connexion.", "erreur");
                } finally {
                    // Réactive toujours le bouton, même en cas d'erreur réseau
                    if (boutonEnvoi) boutonEnvoi.disabled = false;
                }
            } else {
                // Mode par défaut sans serveur : ouverture du client mail pré-rempli
                const objetMail = sujet ? `${sujet} - ${nom}` : `Contact portfolio - ${nom}`;
                const corpsMail = `Nom : ${nom}\nEmail : ${email}\n\nMessage :\n${message}`;
                const mailtoLien = `mailto:${EMAIL_CONTACT}?subject=${encodeURIComponent(objetMail)}&body=${encodeURIComponent(corpsMail)}`;

                window.location.href = mailtoLien;

                afficherMessage(`Votre messagerie va s'ouvrir avec votre message pré-rempli. Merci ${nom} !`, "succes");
                contactForm.reset();
            }
        });
    }


    /* 5. VISIONNEUSE D'APERÇUS & ACCORDÉONS (PAGES PROJETS INDIVIDUELLES) */

    const boutonsOngletVisuel = document.querySelectorAll("[data-visual-tab]");
    const panneauxVisuel = document.querySelectorAll("[data-visual-panel]");

    function activerOngletVisuel(cible) {
        if (boutonsOngletVisuel.length === 0 || panneauxVisuel.length === 0) return;

        boutonsOngletVisuel.forEach((bouton) => {
            const estActif = bouton.dataset.visualTab === cible;
            bouton.classList.toggle("active", estActif);
            bouton.setAttribute("aria-selected", String(estActif));
        });

        panneauxVisuel.forEach((panneau) => {
            const doitAfficher = panneau.dataset.visualPanel === cible;
            panneau.classList.toggle("cache", !doitAfficher);
        });
    }

    boutonsOngletVisuel.forEach((bouton) => {
        bouton.addEventListener("click", () => {
            activerOngletVisuel(bouton.dataset.visualTab);
        });
    });

    // Raccourcis depuis le Hero pour ouvrir directement un aperçu ou le schéma technique
    const liensOuvertureVisuel = document.querySelectorAll("[data-open-visual]");
    liensOuvertureVisuel.forEach((lien) => {
        lien.addEventListener("click", () => {
            activerOngletVisuel(lien.dataset.openVisual);
        });
    });

    // Accordéons réutilisables (extrait de code & obstacles techniques)
    const boutonsAccordeon = document.querySelectorAll(".accord-bouton");
    boutonsAccordeon.forEach((bouton) => {
        bouton.addEventListener("click", () => {
            const item = bouton.closest(".accord-item");
            if (!item) return;

            const estOuvert = item.classList.toggle("open");
            bouton.setAttribute("aria-expanded", String(estOuvert));
        });
    });

});