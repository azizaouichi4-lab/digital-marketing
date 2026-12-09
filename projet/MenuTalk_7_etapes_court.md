# MenuTalk by Menu4All : le menu qui vous parle

Med Aziz Aouichi · 2e année SIG · ESSECT 2026 · Démo : https://menutalk-demo.vercel.app

> Le client scanne le QR de sa table et **discute avec le menu**. Un assistant IA lui propose les bons produits, prépare sa commande et cumule ses **points de fidélité**. Le café lui envoie ensuite des **offres personnalisées**.

## 1. Du problème à l'idée

- **Problème :** le menu QR est un PDF qu'on fait défiler, sans filtre par budget, allergie ou envie. Le café perd le contact avec ses clients.
- **Cible :** les cafés et restaurants locaux en Tunisie (clients de Menu4All) et leurs clients.
- **Solution :** un menu QR conversationnel + un club fidélité intégré.
- **Nom :** **MenuTalk**, « le menu qui parle ».

## 2. Fonctionnalités et originalité

1. **Assistant de commande :** « sain, sans lactose, 15 DT max ». Il filtre le menu, propose un combo dans le budget et remplit le panier.
2. **Club fidélité facultatif :** 1 visite = 1 point, 10 points = 1 boisson offerte.
3. **Notifications ciblées :** happy hour, anniversaire, « vous nous manquez », offres selon les goûts.

**Originalité :** menu, commande et fidélité dans **un seul QR, sans application**. L'IA s'appuie sur le **vrai menu** du café (prix, allergènes, stock) et ses réponses sont vérifiées, contrairement à un chatbot généraliste.

## 3. Approche IA : RAG + multi-agents

- **RAG :** l'IA cherche dans la base du café (menu, ingrédients, prix, stock, règles fidélité), donc elle n'invente rien.
- **3 agents :** **Assistant** (comprend et conseille), **Contrôleur** (vérifie prix, allergènes, stock), **Fidélité** (points, offres).
- **Pourquoi :** il faut des connaissances spécifiques (RAG) **et** plusieurs missions à coordonner (agents). Le contrôle est séparé pour la sécurité des allergies.

## 4. Données et outils

| Données | Source | Utilité |
|---|---|---|
| Envie, budget, exclusions | Chat du client | Personnaliser |
| Menu, prix, stock | Catalogue du café | Vérifier les faits |
| Ingrédients, allergènes, règles fidélité | Documents du café (RAG) | Respecter les règles |
| Prénom, téléphone, historique | Inscription facultative | Fidéliser |

**Modèle :** GPT, Gemini ou Claude. **Outils :** recherche menu, panier/commande, base fidélité, envoi SMS/WhatsApp.

## 5. Schéma de fonctionnement

```
Entrées (QR + table, demande du client, profil si accord)
  → Agent Assistant → RAG (menu, allergènes, stock)
  → Agent Contrôleur (renvoie à l'Assistant si erreur)
  → Validation humaine : le client confirme, le serveur valide
  → Agent Fidélité (+1 point, offres validées par le gérant)
  → Résultat : commande rapide, client fidélisé
```

## 6. Scénario concret

Aziz, table 4, écrit « sain, sans lactose, 15 DT max ». Le RAG trouve 6 produits ; le Contrôleur retire le cheesecake (rupture) et vérifie l'absence de lait. L'assistant propose le combo **salade de fruits + jus d'orange = 13 DT**. Le serveur valide et Aziz gagne 1 point. Deux semaines plus tard : « Vous aimez la salade de fruits ? Bowl açaï à -15 % ! »

## 7. Contraintes et responsabilité

- **Coût :** les appels IA coûtent cher. **Mesure :** filtres simples faits par du code, cache des questions fréquentes, modèle léger ; c'est financé par un abonnement mensuel du café.
- **Données personnelles :** inscription facultative, consentement, minimum de données, désinscription en 1 clic (loi tunisienne 2004-63).
- **Allergies :** vérification sur la fiche ingrédients, et le serveur confirme chaque commande.
- **Pas de spam :** 2 notifications par semaine maximum, validées par le gérant.
