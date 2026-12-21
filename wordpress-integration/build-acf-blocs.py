"""Génère acf-blocs.json : bibliothèque de blocs réutilisables (contenu flexible ACF « blocs »).
Lancer : python wordpress-integration/build-acf-blocs.py, puis importer le JSON dans ACF > Outils."""
import json, pathlib

ICONS = {"Users": "Personnes", "Target": "Cible", "MapPin": "Lieu", "Heart": "Cœur", "FileText": "Document",
         "Calendar": "Calendrier", "Lightbulb": "Idée", "Megaphone": "Porte-voix", "Handshake": "Poignée de main",
         "Home": "Maison", "Scale": "Balance"}
COLORS = {"rouge": "Rouge", "jaune": "Jaune", "vert": "Vert"}

def F(prefix, name, label, typ, **kw):
    d = {"key": f"field_egc_b_{prefix}_{name}", "label": label, "name": name, "type": typ}
    d.update(kw)
    return d

def afficher(l):
    return F(l, "afficher", "Afficher", "true_false", ui=1, default_value=1, ui_on_text="Oui", ui_off_text="Non",
             instructions="« Non » masque le bloc sans perdre son contenu.", wrapper={"width": "25"})

def text(l, name, label, width="50", **kw):
    return F(l, name, label, "text", wrapper={"width": width}, **kw)

def area(l, name, label, rows=3, **kw):
    return F(l, name, label, "textarea", rows=rows, new_lines="", **kw)

def wysiwyg(l, name, label, **kw):
    return F(l, name, label, "wysiwyg", tabs="all", toolbar="full", media_upload=0, **kw)

def icon(l, name="icone", label="Icône", width="25"):
    return F(l, name, label, "select", choices=ICONS, allow_null=1, return_format="value", wrapper={"width": width})

def color(l, name="couleur", label="Couleur", default="rouge", width="25"):
    return F(l, name, label, "select", choices=COLORS, default_value=default, return_format="value", wrapper={"width": width})

def boutons(l):
    return F(l, "boutons", "Boutons", "repeater", layout="table", button_label="Ajouter un bouton", max=3, sub_fields=[
        F(l + "_btn", "libelle", "Libellé", "text"),
        F(l + "_btn", "lien", "Lien", "link", return_format="array"),
        F(l + "_btn", "style", "Style", "select", choices={"principal": "Principal (rouge)", "secondaire": "Secondaire (contour)"},
          default_value="principal", return_format="value"),
    ])

def dyn(l, note, button=True, subtitle=True):
    fields = [afficher(l), F(l, "note", "", "message", message=note, new_lines="", wrapper={"width": "75"}),
              text(l, "titre", "Titre", placeholder="Vide : titre par défaut")]
    if subtitle:
        fields.append(text(l, "sous_titre", "Sous-titre", placeholder="Vide : texte par défaut"))
    if button:
        fields.append(F(l, "bouton", "Bouton", "link", return_format="array", instructions="Facultatif. Vide : bouton par défaut."))
    return fields

LAYOUTS = [
    ("entete", "En-tête de page", lambda l: [
        afficher(l),
        F(l, "presentation", "Présentation", "select", choices={"centree": "Centrée (pages intérieures)", "surlignee": "Centrée, titre surligné en jaune",
                                                           "sobre": "Sobre, alignée à gauche (pages de texte)",
                                                           "compacte": "Compacte, centrée (au-dessus d'une liste)",
                                                           "encadree": "Encadrée, avec vidéos à côté (accueil)"},
          default_value="centree", return_format="value", wrapper={"width": "75"}),
        text(l, "badge", "Badge (petit texte au-dessus du titre)"), text(l, "titre", "Titre", instructions="Le premier en-tête de la page est son titre principal."),
        text(l, "sous_titre", "Sous-titre", width="100"),
        area(l, "chapeau", "Chapeau", instructions="Texte simple ; le HTML (liens, gras) est accepté."), boutons(l),
        F(l, "videos", "Vidéos (présentation encadrée)", "repeater", layout="table", button_label="Ajouter une vidéo", max=12,
          instructions="Vidéos du carrousel affiché à côté du titre. Vide : les 5 dernières vidéos de la chaîne ci-dessous.",
          sub_fields=[F(l + "_vid", "titre", "Titre", "text"), F(l + "_vid", "video", "Vidéo YouTube", "oembed")]),
        text(l, "chaine_youtube", "Chaîne ou playlist YouTube (identifiant ou lien)"),
        text(l, "videos_titre", "Titre du carrousel", placeholder="Les EGC en vidéos"),
        text(l, "videos_sous_titre", "Sous-titre du carrousel"),
        text(l, "videos_lien_libelle", "Libellé du lien vers /videos", placeholder="Voir toutes nos vidéos"),
    ]),
    ("texte_image", "Texte et image", lambda l: [
        afficher(l), F(l, "position_image", "Image", "select", choices={"droite": "À droite", "gauche": "À gauche"}, default_value="droite",
                       return_format="value", wrapper={"width": "25"}),
        F(l, "titre_centre", "Titre centré au-dessus", "true_false", ui=1, wrapper={"width": "25"}),
        text(l, "titre", "Titre"), text(l, "sous_titre", "Sous-titre"), wysiwyg(l, "contenu", "Texte"),
        F(l, "points", "Points à icône", "repeater", layout="table", button_label="Ajouter un point",
          sub_fields=[icon(l + "_pt"), F(l + "_pt", "titre", "Titre", "text"), F(l + "_pt", "texte", "Texte", "textarea", rows=2)]),
        area(l, "mise_en_avant", "Phrase mise en avant (encadré vert)"),
        F(l, "image", "Image", "image", return_format="array", preview_size="medium"),
    ]),
    ("encadre", "Texte encadré", lambda l: [
        afficher(l), color(l), icon(l), text(l, "titre", "Titre de la section"), text(l, "sous_titre", "Sous-titre"),
        text(l, "titre_encadre", "Titre dans l'encadré", width="100"), wysiwyg(l, "contenu", "Texte"),
        area(l, "mise_en_avant", "Phrase mise en avant"),
        F(l, "mise_en_avant_centree", "Phrase centrée", "true_false", ui=1),
    ]),
    ("cartes", "Cartes à icônes", lambda l: [
        afficher(l), F(l, "colonnes", "Cartes par ligne", "select", choices={"3": "3", "4": "4"}, default_value="3", return_format="value",
                       wrapper={"width": "25"}),
        text(l, "titre", "Titre"), text(l, "sous_titre", "Sous-titre"),
        F(l, "cartes", "Cartes", "repeater", layout="table", button_label="Ajouter une carte",
          sub_fields=[icon(l + "_c"), F(l + "_c", "titre", "Titre", "text"), F(l + "_c", "texte", "Texte", "textarea", rows=3)]),
        text(l, "note_titre", "Note en dessous : titre"), area(l, "note_texte", "Note en dessous : texte"),
    ]),
    ("colonnes", "Colonnes", lambda l: [
        afficher(l), text(l, "titre", "Titre", width="75"),
        F(l, "colonnes", "Colonnes", "repeater", layout="block", button_label="Ajouter une colonne", max=3,
          sub_fields=[F(l + "_col", "pastille", "Pastille (1 caractère, ex. ✓)", "text", maxlength=2, wrapper={"width": "25"}),
                      color(l + "_col", default="vert"), F(l + "_col", "titre", "Titre", "text", wrapper={"width": "50"}),
                      F(l + "_col", "texte", "Texte", "textarea", rows=4)]),
    ]),
    ("aide_contact", "Aide et contact", lambda l: [
        afficher(l), text(l, "titre", "Titre", width="75"), wysiwyg(l, "contenu", "Texte"),
        F(l, "note", "", "message", message="Le bouton « Nous écrire » mène toujours à la page Contact.", new_lines=""),
        text(l, "site_url", "Site web (adresse)"), text(l, "site_texte", "Site web (libellé du bouton)"),
        text(l, "telephone", "Téléphone", instructions="Le bouton n'apparaît que si le champ contient un vrai numéro."),
        text(l, "telephone_texte", "Téléphone (libellé du bouton)"),
    ]),
    ("appel_action", "Appel à l'action", lambda l: [
        afficher(l), text(l, "titre", "Titre", width="75"), area(l, "chapeau", "Chapeau (en gras)"),
        wysiwyg(l, "texte", "Texte"), boutons(l),
    ]),
    ("texte", "Texte libre", lambda l: [
        afficher(l), text(l, "titre", "Titre", width="75"), text(l, "sous_titre", "Sous-titre", width="100"), wysiwyg(l, "contenu", "Texte"),
    ]),
    ("frise", "Frise chronologique", lambda l: [
        afficher(l), F(l, "sens", "Sens", "select", choices={"horizontal": "Horizontale", "vertical": "Verticale"}, default_value="horizontal",
                       return_format="value", wrapper={"width": "25"}),
        text(l, "titre", "Titre"), text(l, "sous_titre", "Sous-titre"),
        F(l, "etapes", "Étapes", "repeater", layout="block", button_label="Ajouter une étape",
          sub_fields=[F(l + "_e", "libelle", "Date et intitulé", "text", wrapper={"width": "50"}),
                      F(l + "_e", "lien", "Lien", "link", return_format="array", wrapper={"width": "25"}),
                      F(l + "_e", "icone", "Icône", "image", return_format="array", preview_size="thumbnail", wrapper={"width": "25"}),
                      F(l + "_e", "texte", "Texte", "textarea", rows=3)]),
    ]),
    ("organisations", "Organisations (logos et descriptifs)", lambda l: [
        afficher(l), F(l, "grands_logos", "Grands logos", "true_false", ui=1, wrapper={"width": "25"}),
        F(l, "dans_bandeau", "Dans le bandeau des partenaires", "true_false", ui=1, wrapper={"width": "50"},
          instructions="Ces logos défilent dans le bloc « Bandeau des partenaires »."),
        text(l, "titre", "Titre"), text(l, "sous_titre", "Sous-titre"),
        F(l, "organisations", "Organisations", "repeater", layout="block", button_label="Ajouter une organisation",
          sub_fields=[F(l + "_o", "nom", "Nom", "text", wrapper={"width": "50"}),
                      F(l + "_o", "lien", "Site web", "url", wrapper={"width": "50"}),
                      F(l + "_o", "logo", "Logo", "image", return_format="array", preview_size="thumbnail", wrapper={"width": "25"}),
                      F(l + "_o", "descriptif", "Descriptif", "textarea", rows=3, wrapper={"width": "75"})]),
    ]),
    ("theme", "Thème (vignettes et « Comment agir »)", lambda l: [
        afficher(l), text(l, "titre", "Titre", width="75"), wysiwyg(l, "chapeau", "Chapeau"),
        F(l, "vignettes", "Vignettes (encadrés rouges)", "repeater", layout="block", button_label="Ajouter une vignette",
          sub_fields=[F(l + "_v", "titre", "Titre", "text"), wysiwyg(l + "_v", "texte", "Texte")]),
        text(l, "encadre_titre", "Encadré jaune : titre", width="100", placeholder="Comment agir ?"),
        wysiwyg(l, "encadre_texte", "Encadré jaune : texte"),
    ]),
    ("documents", "Deux documents à télécharger", lambda l: [
        afficher(l), text(l, "titre", "Titre", width="75"), area(l, "descriptif", "Descriptif"),
        F(l, "image_gauche", "Image de gauche (couleur)", "image", return_format="array", preview_size="thumbnail", wrapper={"width": "25"}),
        F(l, "lien_gauche", "Lien de gauche", "link", return_format="array", wrapper={"width": "25"}),
        F(l, "image_droite", "Image de droite (noir et blanc)", "image", return_format="array", preview_size="thumbnail", wrapper={"width": "25"}),
        F(l, "lien_droite", "Lien de droite", "link", return_format="array", wrapper={"width": "25"}),
    ]),
    ("formulaire", "Formulaire", lambda l: [
        afficher(l), F(l, "formulaire", "Formulaire", "select", choices={"participer": "Contact (page Participer)", "newsletter": "Inscription à la lettre d'information"},
                       default_value="participer", return_format="value", wrapper={"width": "75"}),
    ]),
    ("videotheque", "Vidéothèque", lambda l: [
        afficher(l), F(l, "afficher_chaine", "Ajouter les dernières vidéos de la chaîne", "true_false", ui=1, default_value=1, wrapper={"width": "75"}),
        F(l, "videos", "Vidéos choisies", "repeater", layout="table", button_label="Ajouter une vidéo",
          instructions="Les vidéos sont regroupées par rubrique, dans l'ordre. Rubrique vide : « Notre sélection ».",
          sub_fields=[F(l + "_vid", "titre", "Titre", "text"), F(l + "_vid", "rubrique", "Rubrique", "text"),
                      F(l + "_vid", "video", "Vidéo YouTube", "oembed")]),
        text(l, "chaine_youtube", "Chaîne ou playlist YouTube (identifiant ou lien)"),
        F(l, "lien_chaine", "Bouton vers la chaîne", "link", return_format="array", wrapper={"width": "50"}),
    ]),
    ("contact", "Coordonnées de contact", lambda l: [
        afficher(l), F(l, "logo", "Logo animé au-dessus", "true_false", ui=1, default_value=1, wrapper={"width": "75"}),
        text(l, "titre", "Titre", placeholder="Contactez-nous"), text(l, "email", "Adresse e-mail"),
        area(l, "chapeau", "Texte d'introduction"),
        text(l, "note", "Note sous l'adresse", width="100"),
        F(l, "encarts", "Encarts (jaune, rouge, vert dans l'ordre)", "repeater", layout="table", button_label="Ajouter un encart", max=3,
          sub_fields=[F(l + "_enc", "titre", "Titre", "text"), F(l + "_enc", "texte", "Texte", "textarea", rows=2)]),
    ]),
    ("liste", "Liste de la page", lambda l: [
        F(l, "note", "", "message", new_lines="",
                       message="Place de la liste propre à la page : articles (Actualités), événements, groupes locaux ou ressources, "
                               "avec leurs filtres. Sans ce bloc, la liste s'affiche après les autres blocs. Sans effet sur les autres pages."),
    ]),
    ("ressources", "Ressources à la une", lambda l: dyn(l, "Les ressources choisies ci-dessous, complétées par les plus récentes (3 au total).") + [
        F(l, "selection", "Ressources choisies", "relationship", post_type=["ressource"], filters=["search"], max=3, return_format="id"),
    ]),
    ("partenaires", "Bandeau des partenaires", lambda l: dyn(l, "Logos défilants, tirés des blocs « Organisations » de la page À propos cochés « Dans le bandeau des partenaires ».", button=False, subtitle=False)),
    ("carte_groupes", "Carte des groupes locaux", lambda l: dyn(l, "Carte et trois groupes locaux ; la liste se gère dans « Groupes locaux ».")),
    ("actualites", "Dernières actualités", lambda l: dyn(l, "Les 3 derniers articles publiés.")),
    ("evenements", "Événements à venir", lambda l: dyn(l, "Les 3 prochains événements ; le bloc disparaît s'il n'y en a aucun.")),
    ("reseaux", "Réseaux sociaux", lambda l: dyn(l, "Liens vers les réseaux définis dans les options du site.", button=False)),
]

layouts = {}
for name, label, fields in LAYOUTS:
    key = f"layout_egc_b_{name}"
    layouts[key] = {"key": key, "name": name, "label": label, "display": "block", "sub_fields": fields(name), "min": "", "max": ""}

group = [{
    "key": "group_egc_blocs",
    "title": "Blocs de la page",
    "fields": [{
        "key": "field_egc_blocs", "label": "Blocs de la page", "name": "blocs", "type": "flexible_content",
        "instructions": "La page est composée de ces blocs, dans cet ordre. « Ajouter un bloc » propose tous les types ; "
                        "faites glisser un bloc par sa poignée pour le déplacer ; « Afficher : Non » le masque sans perdre son contenu. "
                        "Le premier en-tête est le titre principal de la page.",
        "layouts": layouts, "button_label": "Ajouter un bloc", "min": "", "max": "",
    }],
    "location": [[{"param": "post_type", "operator": "==", "value": "page"}]],
    "menu_order": -2, "position": "acf_after_title", "style": "default", "label_placement": "top",
    "active": True, "show_in_rest": 1,
}]

out = pathlib.Path(__file__).with_name("acf-blocs.json")
out.write_text(json.dumps(group, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
print(f"{out.name} : {len(layouts)} blocs")
