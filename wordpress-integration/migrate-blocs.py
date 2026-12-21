"""Reprise du contenu actuel dans les blocs (champ ACF « blocs »).

Lit les champs historiques d'une page via l'API REST publique (valeurs brutes : identifiants
d'images, liens) et écrit le contenu équivalent en blocs dans un fichier JSON, prêt à être
envoyé à WordPress (POST /wp-json/wp/v2/pages/{id} avec {"acf": {"blocs": [...]}}).
Ne modifie rien dans WordPress : les champs historiques restent intacts.
Page absente de WordPress (contact, newsletter, groupes-locaux…) : le fichier porte "id": null, son
titre et son adresse, à créer avec POST /wp-json/wp/v2/pages {"title", "slug", "status": "publish", "acf"}.

    python wordpress-integration/migrate-blocs.py accueil les-egc a-propos --out dossier/
"""
import argparse, functools, html, json, pathlib, urllib.request

API = "https://admin.lesetatsgenerauxcommunaux.org/wp-json/wp/v2"


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "egc-migration", "Accept": "application/json"})
    return json.load(urllib.request.urlopen(req, timeout=60))


def page_raw(slug, required=True):
    pages = get(f"{API}/pages?slug={slug}&_fields=id,slug,title,acf")
    if not pages:
        if required:
            raise SystemExit(f"Page introuvable : {slug}")
        return {"id": None, "slug": slug, "title": {"rendered": ""}, "acf": {}}
    return pages[0]


@functools.cache
def archives():
    """Titres et sous-titres des pages de liste (options du thème)."""
    data = get(API.replace("/wp/v2", "/mytheme/v1/titres-pages-darchives"))
    return d(data.get("acf", data))


def s(value, default=""):
    """Texte ; vide → texte par défaut affiché aujourd'hui."""
    return value.strip() if isinstance(value, str) and value.strip() else default


def d(value):
    return value if isinstance(value, dict) else {}


def lst(value):
    return value if isinstance(value, list) else []


def link(value):
    v = d(value)
    # Lien vide : null (l'API ACF refuse une chaîne vide pour un champ lien)
    return {"title": v.get("title", ""), "url": v.get("url", ""), "target": v.get("target", "")} if v.get("url") else None


def image_id(value):
    if isinstance(value, int):
        return value
    if isinstance(value, dict):
        return value.get("ID") or value.get("id") or None
    return None


@functools.cache
def home():
    """Champs de l'accueil : certaines pages affichaient des contenus saisis sur l'accueil (frises, plaidoyer, vidéos)."""
    return page_raw("accueil").get("acf") or {}


def page_title(page, default):
    return s(html.unescape(d(page.get("title")).get("rendered", "")), default)


def etapes(links):
    return [{"libelle": s(e.get("libelle")), "lien": link(e.get("lien")), "texte": s(e.get("texte")), "icone": image_id(e.get("icone"))}
            for e in map(d, lst(links))]


def organisations(items):
    return [{"nom": s(o.get("nom")), "descriptif": s(o.get("descriptif")), "logo": image_id(o.get("logo")), "lien": s(o.get("lien"))}
            for o in map(d, lst(items))]


def block(layout, **fields):
    return {"acf_fc_layout": layout, "afficher": fields.pop("afficher", True), **fields}


def accueil(acf):
    hero, videos = d(acf.get("section_hero")), d(acf.get("section_videos"))
    rows = {r.get("acf_fc_layout") or r.get("section"): r for r in lst(acf.get("sections_accueil")) if isinstance(r, dict)}
    order = [r.get("acf_fc_layout") or r.get("section") for r in lst(acf.get("sections_accueil")) if isinstance(r, dict)] or [
        "presentation", "ressources", "partenaires", "carte", "actualites", "evenements", "reseaux"]

    def texts(section):
        r = d(rows.get(section))
        shown = r.get("afficher", True) not in (False, 0, "0")
        return shown, s(r.get("titre")), s(r.get("sous_titre")), link(r.get("bouton"))

    left, right = d(hero.get("cta_de_gauche")), d(hero.get("cta_de_droite"))
    groups = d(acf.get("section_groupes_evenements"))
    out = []
    for section in order:
        shown, titre, sous_titre, bouton = texts(section)
        if section == "presentation":
            out.append(block(
                "entete", afficher=shown, presentation="encadree", badge="",
                titre=s(hero.get("titre"), "Faire commune pour refaire République"),
                sous_titre=s(hero.get("sous-titre")), chapeau=s(hero.get("chapeau")),
                boutons=[
                    {"libelle": s(left.get("libelle_de_gauche"), "Organiser une Assemblée citoyenne communale"),
                     "lien": link(left.get("lien_de_gauche")) or {"title": "", "url": "/contact", "target": ""}, "style": "principal"},
                    {"libelle": s(right.get("libelle_de_droite"), "Notre ambition"),
                     "lien": link(right.get("lien_de_droite")) or {"title": "", "url": "/les-egc", "target": ""}, "style": "secondaire"},
                ],
                videos=[{"titre": s(v.get("titre")), "video": s(v.get("video"))} for v in lst(videos.get("videos")) if s(d(v).get("video"))],
                chaine_youtube=s(hero.get("playlist_youtube")),
                videos_titre=s(videos.get("titre"), "Les EGC en vidéos"),
                videos_sous_titre=s(videos.get("sous-titre")),
                videos_lien_libelle=s(d(videos.get("cta")).get("libelle")),
            ))
        elif section == "ressources":
            selection = [x if isinstance(x, int) else d(x).get("ID") for x in lst(acf.get("ressources_a_la_une"))]
            out.append(block("ressources", afficher=shown, titre=titre, sous_titre=sous_titre, bouton=bouton,
                             selection=[x for x in selection if x]))
        elif section == "partenaires":
            out.append(block("partenaires", afficher=shown, titre=titre))
        elif section == "carte":
            out.append(block("carte_groupes", afficher=shown,
                             titre=titre or s(groups.get("titre_groupes_locaux")),
                             sous_titre=sous_titre or s(groups.get("soustitre_groupes_locaux")), bouton=bouton))
        elif section in ("actualites", "evenements"):
            out.append(block(section, afficher=shown, titre=titre, sous_titre=sous_titre, bouton=bouton))
        elif section == "reseaux":
            out.append(block("reseaux", afficher=shown, titre=titre, sous_titre=sous_titre))
    return out


def les_egc(acf):
    hero = d(acf.get("hero_section"))
    what, who, ctx = d(acf.get("what_section")), d(acf.get("who_section")), d(acf.get("context_section"))
    why, how, dol = d(acf.get("why_commune_section")), d(acf.get("how_to_act_section")), d(acf.get("doleances_section"))
    org, after = d(acf.get("who_can_organize_section")), d(acf.get("after_elections_section"))
    lnk, helpb, cta = d(acf.get("link_egc_acc_section")), d(acf.get("help_section")), d(acf.get("cta_section"))
    out = [
        block("entete", presentation="centree",
              badge=s(hero.get("badge"), "États Généraux Communaux"),
              titre=s(hero.get("title"), "Les États Généraux Communaux"),
              sous_titre=s(hero.get("subtitle"), "Une initiative citoyenne pour l'avenir de nos communes"),
              chapeau=s(hero.get("description"), "Construisons ensemble une République plus juste, écologique et démocratique"),
              boutons=[], videos=[]),
        block("texte_image", titre=s(what.get("title"), "C'est quoi les EGC ?"), contenu=s(what.get("content")),
              image=image_id(what.get("image")), position_image="droite", titre_centre=False),
        block("texte_image", titre=s(who.get("title"), "C'est qui les EGC ?"), contenu=s(who.get("content")),
              image=image_id(who.get("image")), position_image="gauche", titre_centre=False),
        block("encadre", couleur="rouge", icone="Calendar", titre=s(ctx.get("title"), "Le contexte"),
              sous_titre=s(ctx.get("subtitle"), "Les prochaines élections municipales"),
              titre_encadre=s(ctx.get("election_title"), "Élections municipales 2026"),
              contenu=s(ctx.get("election_content")), mise_en_avant=s(ctx.get("highlight")), mise_en_avant_centree=False),
        block("cartes", colonnes="3", titre=s(why.get("title"), "Pourquoi la commune ?"),
              cartes=[{"icone": s(c.get("icon"), "Users"), "titre": s(c.get("title")), "texte": s(c.get("content"))} for c in map(d, lst(why.get("cards")))]),
        block("texte_image", titre_centre=True, titre=s(how.get("title"), "Comment agir ?"),
              sous_titre=s(how.get("subtitle"), "En organisant une Assemblée Citoyenne Communale"),
              points=[{"icone": s(p.get("icon"), "Users"), "titre": s(p.get("title")), "texte": s(p.get("content"))} for p in map(d, lst(how.get("action_points")))],
              mise_en_avant=s(how.get("highlight")), image=image_id(how.get("image")), position_image="droite"),
        block("encadre", couleur="jaune", titre=s(dol.get("title"), "Les cahiers de doléances"),
              sous_titre=s(dol.get("subtitle"), "Un trésor national"), contenu=s(dol.get("content")),
              mise_en_avant=s(dol.get("highlight")), mise_en_avant_centree=False),
        block("cartes", colonnes="4", titre=s(org.get("title"), "Qui peut organiser une ACC ?"),
              cartes=[{"icone": s(c.get("icon"), "Users"), "titre": s(c.get("title")), "texte": s(c.get("description"))} for c in map(d, lst(org.get("actor_cards")))],
              note_titre=s(org.get("condition_title"), "Condition sine qua non"), note_texte=s(org.get("condition_content"))),
        block("colonnes", titre=s(after.get("title"), "Et après les élections municipales ?"), colonnes=[
            {"pastille": "✓", "couleur": "vert", "titre": s(after.get("scenario_adopted_title"), "Si le manifeste est adopté"),
             "texte": s(after.get("scenario_adopted_content"))},
            {"pastille": "?", "couleur": "jaune", "titre": s(after.get("scenario_not_adopted_title"), "Si le manifeste n'est pas adopté"),
             "texte": s(after.get("scenario_not_adopted_content"))},
        ]),
        block("encadre", couleur="rouge", titre=s(lnk.get("title"), "Le lien entre EGC et ACC"), contenu=s(lnk.get("content")),
              mise_en_avant=s(lnk.get("highlight")), mise_en_avant_centree=True),
        block("aide_contact", afficher=bool(s(helpb.get("title")) or s(helpb.get("content"))),
              titre=s(helpb.get("title"), "Comment se faire aider ?"), contenu=s(helpb.get("content")),
              site_url=s(helpb.get("website_url")), site_texte=s(helpb.get("website_text")),
              telephone=s(helpb.get("phone")), telephone_texte=s(helpb.get("phone_text"))),
        block("appel_action", titre=s(cta.get("title"), "Rejoignez le mouvement des EGC"),
              chapeau=s(cta.get("description"), "L'avenir de nos communes se construit ensemble"), texte="",
              boutons=[{"libelle": s(b.get("text")), "lien": {"title": "", "url": s(b.get("url"), "#"), "target": ""},
                        "style": "secondaire" if s(b.get("style")) == "secondary" else "principal"} for b in map(d, lst(cta.get("buttons")))]),
    ]
    return out


def a_propos(acf, page):
    hist, combat, plaidoyer = d(home().get("historique")), d(home().get("historique_egc")), d(home().get("section_manifeste"))
    left, right = d(plaidoyer.get("cta_de_gauche")), d(plaidoyer.get("cta_de_droite"))
    boutons = [{"libelle": s(left.get("libelle_de_gauche")), "lien": link(left.get("lien_de_gauche")), "style": "principal"},
               {"libelle": s(right.get("libelle_de_droite")), "lien": link(right.get("lien_de_droite")), "style": "secondaire"}]
    return [
        block("entete", presentation="centree", badge="", titre=s(acf.get("titre_principal"), "À propos"),
              sous_titre=s(acf.get("sous-titre_principal")), chapeau=s(acf.get("chapeau")), boutons=[], videos=[]),
        block("frise", afficher=bool(lst(hist.get("liste_des_liens"))), sens="horizontal", titre=s(hist.get("titre")),
              sous_titre=s(hist.get("sous-titre")), etapes=etapes(hist.get("liste_des_liens"))),
        block("appel_action", afficher=bool(plaidoyer), titre=s(plaidoyer.get("titre")), chapeau=s(plaidoyer.get("chapeau")),
              texte=s(plaidoyer.get("texte")), boutons=[b for b in boutons if b["libelle"]]),
        block("frise", afficher=bool(lst(combat.get("liste_des_liens"))), sens="vertical", titre=s(combat.get("titre")),
              sous_titre=s(combat.get("sous-titre")), etapes=etapes(combat.get("liste_des_liens"))),
        block("organisations", titre="Fondateurs", sous_titre="Les personnes à l'origine de notre projet",
              grands_logos=False, dans_bandeau=False, organisations=organisations(acf.get("fondateurs"))),
        block("organisations", titre="Partenaires", sous_titre="Les organisations qui nous accompagnent dans notre mission",
              grands_logos=True, dans_bandeau=True, organisations=organisations(acf.get("partenaires"))),
    ]


def les_doleances(acf, page):
    cta, synthese = d(acf.get("cta")), d(acf.get("bandeau_synthese"))
    boutons = []
    if s(cta.get("texte_du_cta_gauche")) or s(cta.get("texte_du_cta_droite")):
        boutons = [{"libelle": s(cta.get("texte_du_cta_gauche"), "CTA Gauche"),
                    "lien": link(cta.get("lien_du_cta_de_gauche")) or {"title": "", "url": "#", "target": ""}, "style": "principal"},
                   {"libelle": s(cta.get("texte_du_cta_droite"), "CTA Droite"),
                    "lien": link(cta.get("lien_du_cta_de_droite")) or {"title": "", "url": "#", "target": ""}, "style": "secondaire"}]
    out = [
        block("entete", presentation="surlignee", badge="", titre=s(acf.get("titre"), "Les Doléances"), sous_titre="",
              chapeau=s(acf.get("chapeau")), boutons=boutons, videos=[]),
        block("documents", afficher=bool(synthese), titre=s(synthese.get("titre")), descriptif=s(synthese.get("descriptif")),
              image_gauche=image_id(synthese.get("image_couleur")), lien_gauche=link(synthese.get("lien_couleur")),
              image_droite=image_id(synthese.get("image_noir_et_blanc")), lien_droite=link(synthese.get("lien_noir_et_blanc"))),
    ]
    for axe in map(d, lst(acf.get("axes"))):
        agir = d(axe.get("encadre_comment_agir"))
        out.append(block("theme", titre=s(axe.get("titre")), chapeau=s(axe.get("chapeau")),
                         vignettes=[{"titre": s(v.get("titre")), "texte": s(v.get("texte"))} for v in map(d, lst(axe.get("contenu")))],
                         encadre_titre=s(agir.get("titre_comment_agir")), encadre_texte=s(agir.get("contenu"))))
    return out


def demander_les_doleances(acf, page):
    out = [block("entete", presentation="surlignee", badge="", titre=s(acf.get("titre"), "Demander les doléances"), sous_titre="",
                 chapeau="", boutons=[], videos=[])]
    for item in map(d, lst(acf.get("contenu"))):
        out.append(block("encadre", couleur="jaune", titre="", sous_titre="", titre_encadre=s(item.get("sous-titre")),
                         contenu=s(item.get("contenu")), mise_en_avant="", mise_en_avant_centree=False))
    return out


def participer(acf, page):
    return [
        block("entete", presentation="centree", badge="", titre=s(acf.get("titre"), "Participer"), sous_titre="",
              chapeau=s(acf.get("chapeau"), "Rejoignez-nous et participez à nos actions citoyennes."), boutons=[], videos=[]),
        block("formulaire", formulaire="participer"),
    ]


def videos(acf, page):
    section, hero = d(home().get("section_videos")), d(home().get("section_hero"))
    items = [{"titre": s(v.get("titre")), "rubrique": s(v.get("rubrique")), "video": s(v.get("video"))} for v in map(d, lst(acf.get("videos")))]
    if not items:
        items = [{"titre": s(v.get("titre")), "rubrique": "Notre sélection", "video": s(v.get("video"))} for v in map(d, lst(section.get("videos")))]
    chaine = link(d(section.get("cta")).get("lien"))
    if chaine:
        chaine["title"] = "Notre chaîne YouTube"
    return [
        block("entete", presentation="sobre", badge="", titre=page_title(page, "Toutes nos vidéos"), sous_titre="",
              chapeau=s(acf.get("introduction")) or s(section.get("sous-titre"),
                                                      "Webinaires, témoignages et éclairages pour faire vivre la démocratie communale."),
              boutons=[], videos=[]),
        block("videotheque", videos=[v for v in items if v["video"]],
              afficher_chaine=acf.get("afficher_chaine") not in (False, 0, "0"),
              chaine_youtube=s(hero.get("playlist_youtube")), lien_chaine=chaine),
    ]


def legal(default_title):
    def migrate(acf, page):
        return [
            block("entete", presentation="sobre", badge="", titre=page_title(page, default_title), sous_titre="", chapeau="",
                  boutons=[], videos=[]),
            block("texte", titre="", sous_titre="", contenu=s(acf.get("contenu"))),
        ]
    return migrate


def contact(acf, page):
    return [
        block("contact", logo=True, titre="Contactez-nous", email="lesetatsgenerauxcommunaux@gmail.com",
              chapeau="Pour toute question, suggestion ou pour rejoindre le mouvement des États Généraux Communaux, "
                      "n'hésitez pas à nous écrire.",
              note="Cliquez sur l'adresse email pour nous envoyer un message directement depuis votre client de messagerie.",
              encarts=[{"titre": "Rejoignez-nous", "texte": "Créez vos Etats Généraux Communaux et vos Assemblées citoyennes "
                                                            "communales dans votre territoire."},
                       {"titre": "Posez vos questions", "texte": "Nous sommes là pour répondre à toutes vos interrogations sur notre mouvement."}]),
    ]


def newsletter(acf, page):
    titles = d(archives().get("page_newsletter"))
    return [
        block("entete", presentation="centree", badge="", titre=s(titles.get("titre"), "Newsletter"),
              sous_titre=s(titles.get("sous-titre"), "Restez informé des dernières actualités, événements et initiatives des États "
                                                     "Généraux Communaux. Inscrivez-vous à notre newsletter pour ne rien manquer."),
              chapeau="", boutons=[], videos=[]),
        block("formulaire", formulaire="newsletter"),
    ]


def liste(key, default_title, default_subtitle):
    """Page de liste : en-tête compact (titres d'archives actuels), puis la liste."""
    def migrate(acf, page):
        titles = d(archives().get(key))
        return [
            block("entete", presentation="compacte", badge="", titre=s(titles.get("titre"), default_title),
                  sous_titre=s(titles.get("sous-titre"), default_subtitle), chapeau="", boutons=[], videos=[]),
            block("liste"),
        ]
    return migrate


# Pages à créer si absentes : titre affiché dans l'administration
NEW_PAGES = {"contact": "Contact", "newsletter": "Newsletter", "groupes-locaux": "Groupes locaux",
             "evenements": "Événements", "ressources": "Ressources"}

MIGRATIONS = {
    "accueil": lambda acf, page: accueil(acf),
    "les-egc": lambda acf, page: les_egc(acf),
    "a-propos": a_propos,
    "les-doleances": les_doleances,
    "demander-les-doleances": demander_les_doleances,
    "participer": participer,
    "videos": videos,
    "mentions-legales": legal("Mentions légales"),
    "politique-confidentialite": legal("Politique de confidentialité"),
    "politique-cookies": legal("Politique de cookies"),
    "contact": contact,
    "newsletter": newsletter,
    "groupes-locaux": liste("page_communes", "Groupes Locaux", "Découvrez les groupes locaux de notre réseau partout en France. "
                            "Rejoignez une communauté engagée près de chez vous et participez aux actions citoyennes locales."),
    "evenements": liste("page_evenements", "Événements", "Découvrez tous nos événements, conférences, ateliers et manifestations."),
    "actualites": liste("page_blog", "Tous les articles", "Explorez nos analyses, témoignages et réflexions sur l'engagement "
                        "collectif et les mouvements sociaux."),
    "ressources": liste("page_ressources_et_kits", "Ressources et kits", "Découvrez notre collection de guides, outils et documents "
                        "pour accompagner votre engagement et vos actions collectives."),
}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("slugs", nargs="+", choices=sorted(MIGRATIONS))
    ap.add_argument("--out", default=".")
    args = ap.parse_args()
    for slug in args.slugs:
        page = page_raw(slug, required=slug not in NEW_PAGES)
        blocs = MIGRATIONS[slug](page.get("acf") or {}, page)
        path = pathlib.Path(args.out) / f"blocs-{slug}.json"
        payload = {"id": page["id"], "acf": {"blocs": blocs}}
        if page["id"] is None:
            payload.update(title=NEW_PAGES[slug], slug=slug, status="publish")
        path.write_text(json.dumps(payload, ensure_ascii=False, indent=1), encoding="utf8")
        print(f"{slug} (page {page['id'] or 'à créer'}) : {len(blocs)} blocs -> {path}")
