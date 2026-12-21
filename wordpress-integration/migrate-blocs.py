"""Reprise du contenu actuel dans les blocs (champ ACF « blocs »).

Lit les champs historiques d'une page via l'API REST publique (valeurs brutes : identifiants
d'images, liens) et écrit le contenu équivalent en blocs dans un fichier JSON, prêt à être
envoyé à WordPress (POST /wp-json/wp/v2/pages/{id} avec {"acf": {"blocs": [...]}}).
Ne modifie rien dans WordPress : les champs historiques restent intacts.

    python wordpress-integration/migrate-blocs.py accueil les-egc --out dossier/
"""
import argparse, json, pathlib, urllib.request

API = "https://admin.lesetatsgenerauxcommunaux.org/wp-json/wp/v2"


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "egc-migration", "Accept": "application/json"})
    return json.load(urllib.request.urlopen(req, timeout=60))


def page_raw(slug):
    pages = get(f"{API}/pages?slug={slug}&_fields=id,slug,acf")
    if not pages:
        raise SystemExit(f"Page introuvable : {slug}")
    return pages[0]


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


MIGRATIONS = {"accueil": accueil, "les-egc": les_egc}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("slugs", nargs="+", choices=sorted(MIGRATIONS))
    ap.add_argument("--out", default=".")
    args = ap.parse_args()
    for slug in args.slugs:
        page = page_raw(slug)
        blocs = MIGRATIONS[slug](page.get("acf") or {})
        path = pathlib.Path(args.out) / f"blocs-{slug}.json"
        path.write_text(json.dumps({"id": page["id"], "acf": {"blocs": blocs}}, ensure_ascii=False, indent=1), encoding="utf8")
        print(f"{slug} (page {page['id']}) : {len(blocs)} blocs -> {path}")
