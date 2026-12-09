# Digital Marketing · ESSECT 2026

Med Aziz Aouichi · 2e année Systèmes d'Information de Gestion · ESSECT, Tunis

Ce dépôt contient deux travaux du cours de Marketing Digital (Karima Tekaya).

## 1. Projet d'examen : MenuTalk by Menu4All

**Le menu qui vous parle.** Le client scanne le QR code de sa table et discute avec le menu (« sain, sans lactose, 15 DT max »). Un assistant IA (RAG + multi-agents) lui propose les bons produits, prépare la commande et cumule ses points dans un club fidélité facultatif. Le café, lui, envoie des offres personnalisées.

| | |
|---|---|
| 📄 **Les 7 étapes du chapitre 2** | [`projet/MenuTalk_7_etapes.md`](projet/MenuTalk_7_etapes.md) (avec préparation à l'oral) |
| 📱 **Démo interactive (téléphone)** | https://menutalk-demo.vercel.app · code : [`menutalk-demo/`](menutalk-demo/) |

Dans la démo : téléphone au centre (côté client), tableau de bord du gérant à gauche (campagnes), et **« Coulisses IA »** à droite, qui montre en direct le travail de l'Agent Assistant, du RAG, de l'Agent Contrôleur et de l'Agent Fidélité.

> Prototype : l'assistant est simulé dans le navigateur (aucune clé API) et le menu du « Café Jasmin » est fictif.

## 2. CC : Portfolio personnel

| | |
|---|---|
| 🌐 **Site en ligne** | https://aziz-aouichi.vercel.app |
| 💻 **Code** | [`portfolio/`](portfolio/) (HTML, CSS, JavaScript, déployé sur Vercel) |

## Lancer en local

Les deux sites sont statiques (aucune installation) : ouvrez `index.html`, ou bien :

```bash
python -m http.server 5173
# puis http://localhost:5173/portfolio/ et http://localhost:5173/menutalk-demo/
```
