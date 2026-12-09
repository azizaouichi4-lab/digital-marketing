# MenuTalk by Menu4All : le menu qui vous parle

**Projet : De l'idéation à la conception d'une application intelligente en Marketing Digital (Chapitre 2)**

Med Aziz Aouichi · 2e année Systèmes d'Information de Gestion · ESSECT · 2026

> **En une phrase :** le client scanne le QR code de sa table et **discute avec le menu** (« quelque chose de sain, sans lactose, 15 DT max »). Un assistant IA lui propose les bons produits du café, prépare sa commande, et un **club fidélité** intégré au même QR (facultatif) cumule ses points et permet au café de lui envoyer des offres personnalisées.

**Démo interactive :** https://menutalk-demo.vercel.app · **Dépôt GitHub :** https://github.com/azizaouichi4-lab/digital-marketing

---

## Étape 1 : du problème à l'idée

| Élément | Réponse |
|---|---|
| **Problème** | **Côté client :** le menu QR classique est un PDF qu'on fait défiler sans fin. Impossible de filtrer selon son budget, ses allergies ou ses envies, et il faut appeler le serveur pour chaque question. **Côté café :** le client part et le café perd tout contact avec lui. La carte de fidélité en papier se perd et le café ne connaît pas les goûts de ses clients. |
| **Cible** | **Clients finaux :** clients des cafés et restaurants (étudiants, jeunes actifs, familles), notamment ceux qui ont un budget, un régime ou une allergie. **Clients payants :** les cafés et restaurants locaux en Tunisie (déjà clients de Menu4All pour leurs menus QR et sites web). |
| **Solution** | Un menu QR **conversationnel** : un assistant IA connaît le vrai menu du café (ingrédients, allergènes, prix, stock), conseille le client et prépare sa commande. Il est couplé à un **club fidélité** (points, récompenses) et à des **notifications ciblées** envoyées par le café. |
| **Nom** | **MenuTalk**, « le menu qui parle ». Court, et il dit exactement ce que fait l'application. |

---

## Étape 2 : fonctionnalités et originalité

### Trois fonctionnalités (services concrets)

1. **Assistant de commande conversationnel.** Le client écrit ou dit ce qu'il veut : budget, sucré/salé, sain, ingrédients à éviter ou souhaités. L'assistant filtre le menu, propose des produits et des **combos dans le budget**, puis les ajoute au panier. La commande est envoyée au serveur, qui la valide.
2. **Club fidélité intégré au QR (facultatif).** Le client donne son prénom et son numéro s'il le veut. 1 visite = 1 point ; à 10 points il reçoit une boisson offerte (à 15, un dessert…). Pas d'application à télécharger, pas de carte papier.
3. **Campagnes de notifications personnalisées pour le café.** Happy hour, événement, anniversaire, « on ne vous a pas vu depuis 2 semaines », offre ciblée selon les goûts du client. Envoyées uniquement aux clients qui ont accepté, avec 2 notifications par semaine au maximum.

### Originalité (la valeur ajoutée, pas seulement « il y a de l'IA »)

- **Tout dans un seul QR, sans application :** menu, conseil, commande et fidélité. Aujourd'hui ces services sont séparés (menu PDF, carte papier, application de fidélité à télécharger).
- **Un assistant ancré dans le vrai menu du café**, contrairement à un chatbot généraliste comme ChatGPT, qui ne connaît ni les prix, ni les ingrédients, ni le stock du jour. Chaque proposition est **vérifiée** (prix, allergènes, disponibilité) avant d'être affichée.
- **La boucle fidélité → personnalisation :** l'assistant se souvient des goûts du client (avec son accord) et lui fait des suggestions. Le café envoie des offres qui correspondent vraiment à ce que le client aime, pas du spam.
- **Adapté au contexte local :** l'assistant parle français, arabe, darija et anglais, et il est vendu par Menu4All, qui équipe déjà des cafés locaux.
- À notre connaissance, aucun café local ne propose aujourd'hui un menu avec lequel on peut **parler**.

---

## Étape 3 : choisir et justifier l'approche IA

**Choix : combinaison RAG + multi-agents.**

| Approche | Pourquoi elle est utile ici |
|---|---|
| **RAG** | L'IA doit répondre à partir des **connaissances propres au café** : menu du jour, ingrédients, allergènes, prix, stock, règles du club fidélité. Le RAG va chercher ces informations dans la base du café et les donne au modèle, ce qui évite qu'il invente un prix ou un ingrédient. |
| **Multi-agents** | Il y a **plusieurs missions spécialisées** à coordonner : **1. Agent Assistant de commande** (comprend la demande, dialogue, utilise l'outil panier) ; **2. Agent Contrôleur** (vérifie prix, allergènes et stock, et renvoie à l'Assistant si c'est faux) ; **3. Agent Fidélité/CRM** (points, récompenses, segmentation des goûts, propose des campagnes). |

**Justification :** il faut à la fois des **connaissances spécifiques** (le menu, donc RAG) et des **actions et une collaboration** (commander, vérifier, fidéliser, donc agents). C'est le cas « Combinaison » du cours.
**Alternative simple :** un agent unique + RAG reste possible pour un petit café. Le multi-agents se justifie parce que le **contrôle** (sécurité allergènes) doit être séparé de la **rédaction**, et la fidélité est une mission à part.

---

## Étape 4 : données, connaissances et outils

| Données | Source | Utilité |
|---|---|---|
| Envie, budget, ingrédients à éviter | Message du client (chat) | Comprendre et personnaliser |
| Café et numéro de table | QR code scanné | Savoir où servir la commande |
| Menu, prix, stock du jour | Catalogue du café (mis à jour par le gérant) | Proposer et vérifier les faits |
| Ingrédients et allergènes | Fiches produits du café (**RAG**) | Respecter les exclusions et la sécurité |
| Règles fidélité et offres en cours | Documents du café (**RAG**) | Calculer points et récompenses |
| Prénom, téléphone, historique, consentement | Formulaire d'inscription **facultatif** | Fidéliser, personnaliser les offres |
| Calendrier (événements, happy hours) | Saisi par le gérant | Déclencher les campagnes |

- **Modèle IA :** un modèle de langage (GPT, Gemini ou Claude) pour comprendre la demande et rédiger les réponses en plusieurs langues.
- **Outils :** recherche dans le menu (RAG), **panier / envoi de commande** à la caisse du serveur, **base fidélité** (points), **envoi de notifications** (SMS / WhatsApp / web push), tableau de bord du gérant.
- **Principe du cours respecté :** chaque donnée sert une fonctionnalité précise, sans technologie inutile. Les filtres simples (prix ≤ budget, sans lactose) sont faits par du code classique, et l'IA sert au dialogue.

---

## Étape 5 : schéma de fonctionnement

```
Entrées : scan du QR (café + table) · message du client (envie, budget, exclusions)
          · profil fidélité (si le client a accepté)
                               ↓
Agent Assistant de commande : comprend la demande, pose une question si c'est flou
                               ↓ interroge
RAG : base du café (menu, ingrédients/allergènes, prix, stock, règles fidélité)
                               ↓ propositions
Agent Contrôleur : vérifie prix, allergènes, stock
          ↺ si une erreur est trouvée, il renvoie à l'Assistant pour correction
                               ↓
Validation humaine : le client confirme son panier → le SERVEUR valide la commande
                               ↓
Agent Fidélité / CRM : +1 point, récompense à 10 points, mémorise les goûts,
          propose des campagnes → le GÉRANT valide avant envoi
                               ↓
Résultat : commande rapide et adaptée · client fidélisé · café qui garde le contact
```

**Entrées → rôles → interactions (boucle de correction) → validation humaine → résultat** : tous les éléments demandés par la checklist sont présents.

---

## Étape 6 : scénario concret d'utilisation

**Aziz s'assoit à la table 4 du Café Jasmin (données fictives).**

1. Aziz scanne le QR code. Le menu MenuTalk s'ouvre, sans application à installer. On lui propose de rejoindre le club fidélité ; il accepte (prénom, téléphone, accord pour recevoir des offres).
2. Il écrit : **« sain, sans lactose, 15 DT max »**.
3. L'**Agent Assistant** comprend : budget ≤ 15 DT, sans lait, sain. Le **RAG** cherche dans les 19 produits et trouve 6 résultats (thé à la menthe 3 DT, jus d'orange 6 DT, salade de fruits 7 DT, smoothie vert 9 DT, avocado toast 13 DT, bowl açaï 14 DT).
4. Le **Contrôleur** vérifie : aucun produit ne contient de lait, les prix sont exacts, le cheesecake en rupture de stock est retiré.
5. L'assistant propose un **combo dans le budget** : salade de fruits + jus d'orange pressé = **13 DT**. Aziz l'ajoute au panier et envoie la commande.
6. Le **serveur valide** la commande. L'**Agent Fidélité** ajoute 1 point.
7. Deux semaines plus tard, le gérant lance une offre ciblée. Aziz reçoit : **« Vous aimez la salade de fruits ? Essayez le bowl açaï : -15 % cette semaine. »** Il revient : 9/10 points, « plus qu'une visite pour une boisson offerte ! »

**Exemple de réponse de l'assistant :**
> « Voici ce que je vous propose (budget ≤ 15 DT, sans lait, sain) : thé à la menthe, jus d'orange pressé, salade de fruits frais, avocado toast. 💡 Combo dans votre budget : jus d'orange + salade de fruits = 13 DT. ✔ Vérifié sur la fiche ingrédients. En cas d'allergie sévère, confirmez avec le serveur. »

---

## Étape 7 : contraintes et responsabilité

### Contrainte technique / économique

**Problème :** chaque message envoyé au modèle IA coûte de l'argent, et un café a un petit budget. Il faut aussi une connexion internet.
**Mesures :**
- Les **filtres simples sont faits par du code**, pas par l'IA (prix ≤ budget, exclusion d'un ingrédient) ; l'IA n'est appelée que pour comprendre et formuler.
- **Cache** des questions fréquentes (« c'est quoi le plat du jour ? »).
- Un modèle léger et peu coûteux, et une limite de messages par session.
- **Abonnement mensuel** Menu4All par café (par exemple 49 DT/mois) qui couvre les coûts. Le menu classique reste affiché si la connexion est mauvaise.

### Enjeux éthiques

1. **Données personnelles :** l'inscription est **facultative**, elle demande un consentement explicite et ne collecte que le minimum (prénom, téléphone). Le client peut se désinscrire en un clic et supprimer ses données, conformément à la loi organique tunisienne n°2004-63 sur les données personnelles (INPDP) et à l'esprit du RGPD.
2. **Sécurité alimentaire :** une IA qui se trompe sur une allergie peut être **dangereuse**. Le Contrôleur vérifie chaque produit sur la **fiche ingrédients officielle**, l'assistant affiche « en cas d'allergie sévère, confirmez avec le serveur », et le **serveur valide** chaque commande.
3. **Pas de manipulation ni de spam :** 2 notifications maximum par semaine. Les offres sont vérifiées (vraie remise, produit en stock) et **validées par le gérant**. L'assistant ne pousse pas le client à dépenser plus que son budget.
4. **Transparence :** l'IA dit quand elle ne trouve rien (« je préfère vous le dire plutôt que d'inventer ») et pose une question quand la demande est floue.

---

## Checklist finale

- [x] Problème, cible et solution clairement nommée (**MenuTalk**)
- [x] Trois fonctionnalités + une valeur ajoutée
- [x] Approche IA adaptée et justifiée (**RAG + multi-agents**)
- [x] Données, sources et outils identifiés
- [x] Schéma : entrées, rôles, interactions, résultat
- [x] Scénario concret (Aziz, table 4, 15 DT, sans lactose)
- [x] Mesures face à une contrainte (coût) et à des enjeux éthiques (données, allergies, spam)

---

## Préparation à l'oral : réponses courtes (30 secondes chacune)

**Q1. Quel problème résolvez-vous, et pour qui ?**
Le menu QR actuel est un PDF : on perd du temps à chercher, on ne peut pas filtrer par budget ou allergie, et le café perd le contact avec ses clients. Ma cible : les cafés et restaurants locaux (que Menu4All équipe déjà) et leurs clients. Ma solution, MenuTalk, est un menu avec lequel on parle.

**Q2. Quelles sont vos trois fonctionnalités et qu'est-ce qui est original ?**
1. L'assistant de commande conversationnel.
2. Le club fidélité dans le même QR.
3. Les campagnes de notifications ciblées.

L'originalité : tout est dans un seul QR sans application, l'IA s'appuie sur le vrai menu du café et ses réponses sont vérifiées. Un chatbot généraliste ne connaît pas les prix ni les allergènes du café.

**Q3. Pourquoi RAG + multi-agents ?**
RAG, parce que l'IA doit répondre à partir des données du café (menu, allergènes, stock) sans inventer. Multi-agents, parce qu'il y a trois missions différentes : conseiller, contrôler, fidéliser. Le contrôle doit être séparé pour la sécurité des allergies. Pour un très petit café, un agent unique + RAG suffirait.

**Q4. Quelles données et quels outils ?**
La demande du client, le QR (table), le menu/prix/stock, les fiches allergènes (RAG), les règles fidélité, et le profil client s'il a accepté. Outils : recherche menu, panier/commande, base fidélité, envoi SMS/WhatsApp. Le modèle de langage peut être GPT, Gemini ou Claude.

**Q5. Expliquez votre schéma.**
Entrées → Agent Assistant → RAG → Agent Contrôleur (qui renvoie à l'Assistant s'il y a une erreur) → le client confirme et le serveur valide → Agent Fidélité → résultat : commande rapide et client fidélisé.

**Q6. Donnez un exemple concret.**
« Sain, sans lactose, 15 DT max » : 6 produits trouvés, le cheesecake en rupture est retiré, combo salade de fruits + jus d'orange à 13 DT, le serveur valide et le client gagne +1 point. Deux semaines après, une offre ciblée le fait revenir.

**Q7. Quelles contraintes et quels risques éthiques ?**
Le coût des appels IA : on filtre par code, on met en cache, on utilise un modèle léger, et c'est financé par l'abonnement. Les données personnelles : opt-in, minimum de données, désinscription (loi 2004-63). Les allergies : vérification sur fiche, confirmation par le serveur. Le spam : 2 notifications par semaine maximum, validées par le gérant.

**Questions pièges possibles**

- *« Ça existe déjà ? »* Les menus QR existent, mais ce sont des PDF statiques ; les cartes de fidélité existent, mais en papier ou dans une application séparée. La combinaison menu conversationnel + commande + fidélité dans un seul QR, vérifiée sur les données du café, n'existe pas dans les cafés locaux à notre connaissance.
- *« Et si l'IA se trompe ? »* Trois sécurités : le Contrôleur compare aux fiches officielles, l'IA dit quand elle ne sait pas, et l'humain valide (client, puis serveur).
- *« Comment gagnez-vous de l'argent ? »* Abonnement mensuel pour le café, ajouté à l'offre Menu4All existante (menu QR + site web).
- *« Comment mesurer le succès ? »* KPI : temps de prise de commande, panier moyen, nombre d'inscrits au club, taux de retour des clients, taux d'ouverture des notifications.
