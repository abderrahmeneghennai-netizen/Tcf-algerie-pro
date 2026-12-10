# Guide Google Search Console — site vitrine TCF Pro

Site : https://abderrahmeneghennai-netizen.github.io/Tcf-algerie-pro/

## 1. Ajouter le site
1. Ouvrez https://search.google.com/search-console avec votre compte Google.
2. Cliquez sur **Ajouter une propriété** puis choisissez **Préfixe d'URL** (et non « Domaine »).
3. Saisissez exactement : `https://abderrahmeneghennai-netizen.github.io/Tcf-algerie-pro/`

## 2. Vérifier la propriété (balise HTML)
1. Choisissez la méthode **Balise HTML** et copiez la ligne `<meta name="google-site-verification" content="XXXX">`.
2. Dans `index.html` (branche `v4-development`), remplacez la ligne commentée `<!-- <meta name="google-site-verification" ... -->` par la vraie balise (sans les `<!-- -->`).
3. Attendez 1 à 2 minutes que GitHub Pages republie, puis cliquez sur **Valider** dans Search Console.
Ne supprimez jamais cette balise : Google revérifie régulièrement.

## 3. Envoyer le sitemap
Menu **Sitemaps** > saisissez `sitemap.xml` > **Envoyer**. Statut attendu : « Réussite ».

## 4. Demander l'indexation
1. Menu **Inspection de l'URL** > collez l'adresse du site.
2. Cliquez sur **Tester l'URL en direct** (doit afficher « L'URL peut être indexée »).
3. Cliquez sur **Demander une indexation**. Délai habituel : de quelques heures à quelques semaines.

## 5. Vérifier l'indexation
- Dans Google, tapez `site:abderrahmeneghennai-netizen.github.io/Tcf-algerie-pro` : la page doit apparaître.
- Search Console > **Pages** : « Indexée » attendu. En cas de « Détectée, actuellement non indexée », patientez et améliorez le contenu.
- Search Console > **Performances** : suivez les requêtes « TCF Pro », « télécharger TCF Pro », « TCF Canada Algérie ».
- Contrôlez aussi **Expérience > Ergonomie mobile / Core Web Vitals** et **Améliorations** (données structurées).

## 6. Pour mieux apparaître sur « TCF Pro »
- Partagez le lien du site (Facebook, WhatsApp, groupes TCF Algérie) pour obtenir des liens entrants.
- Placez le lien du site dans la description du dépôt GitHub (Settings > About > Website) et dans toute page de profil de l'application.
- Un nom de domaine propre (ex. tcfpro.app) améliorerait nettement le classement ; si vous en achetez un, mettez à jour le canonical, `robots.txt`, `sitemap.xml` et les URL Open Graph.
- Le site doit rester en HTTPS (Settings > Pages > Enforce HTTPS).
