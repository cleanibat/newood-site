# Newood : refonte orientée conversion (V1, décembre 2026)

Newood = meubles sur mesure en kit de Menuiserie HM (Hugo Michel, client de Julien Favreau). Dossier client : `../menuiserie-hm/README.md`. Plan d'origine : `../menuiserie-hm/newood/plan-conversion.md`.

- Aperçu (pixel Meta coupé, **aucun envoi vers Supabase**, comptes désactivés) : https://cleanibat.github.io/newood-site/
- Configurateur en aperçu : https://cleanibat.github.io/newood-site/configurateur.html (lien direct : `?type=dressing`, `entree` ou `biblio`)
- `origine/` : les pages telles qu'elles étaient en ligne le 18/12/2026 (newood.be, newood.shop, notices), pour comparer.

Le design de Newood est gardé tel quel (même charte, mêmes textes là où rien ne gênait). Les changements portent sur le parcours.

## Ce qui change

### Un seul site
La landing (`index.html`) et le configurateur (`configurateur.html`) sont sur le même site : on supprime le passage newood.be → newood.shop. Les paramètres de pub (fbclid, UTM, gclid) suivent.

### Landing
- Promesse du haut : « voyez son prix tout de suite, même sans avoir encore mesuré ». Bouton « Voir le prix de mon meuble ».
- Bloc « Commander sur mesure, sans prendre de risque » : prix tout de suite, cotes vérifiées, **Ajusté ou refait**, retrait gratuit ou montage.
- Les 3 familles (dressing, entrée, bibliothèque) ouvrent le configurateur sur le bon type.
- « Comment ça marche » : on compose d'abord, l'atelier vérifie les cotes ensuite.
- WhatsApp dans l'en-tête, en bouton flottant, dans la FAQ et le pied de page.
- FAQ : « pas encore mesuré ? », « où livrez-vous ? », « je peux parler à quelqu'un ? ».
- Les 2 avis (Camille D., Julien M.) sont **masqués** : à remettre seulement si ce sont de vrais clients.

### Configurateur
- **Étape 1** : mur gauche, mur droit et plafond cochés par défaut (renfoncement mur à mur), donc plus de fenêtre d'erreur au premier clic. Le garde-fou demandé par Hugo reste si tout est décoché.
- **Étape 2** : « Pas encore mesuré ? » donne un prix avec une largeur et une hauteur approximatives. La demande arrive marquée « ⚠️ MESURES ESTIMÉES » dans le récap, et `estimation: true` dans la config.
- **Fenêtre d'offre** :
  - plus que 4 champs obligatoires (nom, téléphone, e-mail, code postal) ; adresse et commune deviennent facultatives et repliées ;
  - réassurance sous le bouton et lien WhatsApp ;
  - bouton « Recevoir mon devis gratuit ».
- **Pixel** : nouveaux événements `Etape1Ok` et `MesuresOk` (avec `estimation`), en plus des événements existants.
- **Lien direct** `?type=` depuis les pubs et la landing.

## À valider par Hugo avant toute mise en ligne
1. **Garantie « Ajusté ou refait »** : c'est un engagement commercial nouveau (coût estimé à ~15 € par commande en moyenne). La retirer de `index.html` s'il ne la veut pas.
2. **« L'atelier vérifie vos cotes avant fabrication »** : c'est un nouveau process (photo du mètre ou appel).
3. **WhatsApp +32 492 06 08 10** (numéro d'Hugo) affiché sur Newood.
4. **Murs cochés par défaut** à l'étape 1 : Hugo avait demandé le garde-fou parce que des clients cochaient « Encastré » sans cocher de mur.
5. **Table `leads`** : l'adresse et la commune peuvent arriver vides. Vérifier qu'aucune contrainte Supabase ne les exige (test réel à faire).
6. **Avis** : vrais clients ou non ?

## Mise en ligne (pas faite)
- Rien n'a été touché sur Netlify ni dans Supabase.
- Proposition : publier ce dépôt sur le projet Netlify `newood-be` (connexion Git au lieu du glisser-déposer), puis rediriger newood.shop vers `newood.be/configurateur.html` (le `#cfg=` des liens de reprise est conservé par le navigateur).
- Le code du configurateur vient de celui d'Hugo. Récupérer son dossier source pour fusionner, au cas où sa version locale serait plus récente que celle en ligne.
- `admin` : la page d'administration d'Hugo (si elle existe sur newood.shop) n'est pas reprise ici.
