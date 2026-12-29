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
| `src/app/core/scene.ts` | cube 3D ; chaque section choisit sa forme avec `data-form` |
| `src/app/core/stage.ts` | effets de défilement, réunis dans `effects()` |
| `src/app/demos/` | démos interactives (données fictives) |
| `src/environments/` | adresse du site et de la page PHP du formulaire |
| `server/` | page PHP qui envoie le formulaire par e-mail |

Les effets et la 3D s'arrêtent si le visiteur a demandé moins d'animations. Sans WebGL ou sans JavaScript, le texte reste lisible.

`dist/website/browser` se dépose tel quel sur un hébergement statique, à la racine du domaine.

## Formulaire de démo

`server/public/contact.php` envoie la demande par SMTP (PHPMailer, PHP 8.1 ou plus). Les destinataires (`CONTACT_TO`, `CONTACT_CC`), les sites autorisés et le compte SMTP se règlent dans `server/.env`, sur le modèle de `.env.example`.

Les envois sont limités par visiteur (5 en 10 minutes) et pour tout le site (100 en 24 heures) : `CONTACT_MAX_PER_IP`, `CONTACT_WINDOW_MINUTES` et `CONTACT_MAX_PER_DAY`. Au-delà, le visiteur est invité à réessayer plus tard.

Sur l'hébergement PHP, seul `contact.php` va dans le dossier public ; `lib` et `.env` vont dans le dossier au-dessus :

```
.env
lib/PHPMailer/
public_html/contact.php
```

Si le site et la page PHP sont sur deux serveurs, mettre l'adresse complète de la page dans `contactUrl` (`environment.prod.ts`) et celle du site dans `CONTACT_ORIGINS`.

En local : ajouter `http://localhost:4200` à `CONTACT_ORIGINS`, puis `php -S localhost:8090 -t server/public`.
