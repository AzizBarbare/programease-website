# Site programease.com

Angular 22, Tailwind 4, Three.js, GSAP ScrollTrigger et Lenis. Trois pages prérendues : `/` (anglais), `/fr/`, `/ar/` (droite à gauche).

```bash
pnpm install
pnpm start    # http://localhost:4200, ou : pnpm start --port 4300
pnpm test
pnpm build    # site statique dans dist/website/browser
```

| Où | Quoi |
| --- | --- |
| `src/app/content/*.json` | tous les textes, mêmes clés dans les trois langues |
| `src/styles.css` | couleurs et polices de la charte (`@theme`) |
| `src/app/core/scene.ts` | scène 3D ; chaque section choisit son modèle (`models.ts`) avec `data-form` |
| `src/app/core/stage.ts` | effets de défilement, réunis dans `effects()` |
| `src/app/demos/` | démos interactives (données fictives) |
| `functions/contact.ts` | envoi du formulaire par e-mail (fonction Cloudflare) |

Les effets et la 3D s'arrêtent si le visiteur a demandé moins d'animations. Sans WebGL ou sans JavaScript, le texte reste lisible.

Le site est publié par Cloudflare Pages à chaque push sur `master` (commande `pnpm build`, réglages dans `wrangler.toml`).

## Formulaire de démo

`functions/contact.ts` répond à l'adresse `/contact` et envoie la demande par SMTP. Réglages dans Cloudflare, section « Variables et secrets », tous de type **Secret** :

| Nom | Rôle |
| --- | --- |
| `CONTACT_TO`, `CONTACT_CC` | destinataires ; séparer plusieurs adresses par une virgule |
| `CONTACT_FROM` | expéditeur, une adresse que le compte SMTP a le droit d'utiliser |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | compte d'envoi ; port 465 (TLS direct) uniquement |
| `CONTACT_MAX_PER_IP`, `CONTACT_WINDOW_MINUTES`, `CONTACT_MAX_PER_DAY` | limites, facultatives : 5 par visiteur en 10 minutes, 100 par jour pour le site |

Les envois sont comptés en mémoire et dans le cache de Cloudflare, sans base de données. Chaque centre Cloudflare compte de son côté : la limite est donc approximative.

Un secret modifié ne s'applique qu'au déploiement suivant. En cas d'échec, la réponse de `/contact` donne un code : `ECONFIG` (variables absentes, nommées), `ESOCKET` ou `ETIMEDOUT` (mauvais `SMTP_HOST` ou `SMTP_PORT`), `EAUTH` (mauvais identifiants).
