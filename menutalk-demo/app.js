/* MenuTalk demo — simulated multi-agent + RAG assistant (runs fully in the browser) */

// ---------- Knowledge base (the "RAG" source: the café's real menu sheet) ----------
const MENU = [
  { id: 1, name: "Espresso", cat: "boisson", price: 3.5, em: "☕", tags: ["chaud"], ing: ["cafeine"], pop: 9 },
  { id: 2, name: "Cappuccino", cat: "boisson", price: 5.5, em: "☕", tags: ["chaud"], ing: ["cafeine", "lait"], pop: 8 },
  { id: 3, name: "Latte noisette", cat: "boisson", price: 7, em: "🥛", tags: ["chaud", "sucre"], ing: ["cafeine", "lait", "noix", "sucre"], pop: 7 },
  { id: 4, name: "Thé à la menthe", cat: "boisson", price: 3, em: "🍵", tags: ["chaud", "sain"], ing: ["menthe"], pop: 8 },
  { id: 5, name: "Citronnade maison", cat: "boisson", price: 5, em: "🍋", tags: ["froid", "sucre"], ing: ["citron", "menthe", "sucre"], pop: 10 },
  { id: 6, name: "Smoothie vert", cat: "boisson", price: 9, em: "🥬", tags: ["froid", "sain"], ing: ["epinard", "pomme", "kiwi", "gingembre"], pop: 6 },
  { id: 7, name: "Jus d'orange pressé", cat: "boisson", price: 6, em: "🍊", tags: ["froid", "sain"], ing: ["orange"], pop: 8 },
  { id: 8, name: "Frappuccino caramel", cat: "boisson", price: 9.5, em: "🧋", tags: ["froid", "sucre"], ing: ["cafeine", "lait", "caramel", "sucre"], pop: 7 },
  { id: 9, name: "Bowl quinoa poulet", cat: "sale", price: 18, em: "🥗", tags: ["sain"], ing: ["quinoa", "viande", "avocat", "tomate"], pop: 7 },
  { id: 10, name: "Salade César", cat: "sale", price: 16, em: "🥗", tags: [], ing: ["viande", "lait", "gluten", "oeuf"], pop: 6 },
  { id: 11, name: "Sandwich thon-harissa", cat: "sale", price: 9, em: "🥪", tags: [], ing: ["viande", "harissa", "olive", "oeuf", "gluten"], pop: 9 },
  { id: 12, name: "Wrap halloumi", cat: "sale", price: 12, em: "🌯", tags: [], ing: ["lait", "poivron", "gluten"], pop: 6 },
  { id: 13, name: "Avocado toast", cat: "sale", price: 13, em: "🥑", tags: ["sain"], ing: ["avocat", "oeuf", "gluten"], pop: 7 },
  { id: 14, name: "Croissant au beurre", cat: "sucre", price: 2.5, em: "🥐", tags: [], ing: ["gluten", "lait", "oeuf"], pop: 8 },
  { id: 15, name: "Bambalouni", cat: "sucre", price: 2, em: "🍩", tags: [], ing: ["gluten", "sucre"], pop: 9 },
  { id: 16, name: "Cheesecake fruits rouges", cat: "sucre", price: 9, em: "🍰", tags: [], ing: ["lait", "gluten", "oeuf", "sucre", "fraise"], pop: 8, stock: false },
  { id: 17, name: "Fondant au chocolat", cat: "sucre", price: 8, em: "🍫", tags: ["chaud"], ing: ["chocolat", "lait", "oeuf", "gluten", "sucre"], pop: 9 },
  { id: 18, name: "Bowl açaï granola", cat: "sucre", price: 14, em: "🫐", tags: ["sain"], ing: ["acai", "banane", "gluten", "noix"], pop: 6 },
  { id: 19, name: "Salade de fruits frais", cat: "sucre", price: 7, em: "🍓", tags: ["sain"], ing: ["fraise", "banane", "orange", "kiwi"], pop: 7 },
];
MENU.forEach(m => {
  m.veg = !m.ing.includes("viande");
  m.vegan = m.veg && !m.ing.includes("lait") && !m.ing.includes("oeuf");
  if (m.stock === undefined) m.stock = true;
});
const CAT_LABEL = { boisson: "Boissons", sale: "Salé", sucre: "Sucré" };
const ING_LABEL = {
  cafeine: "café", lait: "lait", noix: "fruits à coque", sucre: "sucre", menthe: "menthe", citron: "citron",
  epinard: "épinards", pomme: "pomme", kiwi: "kiwi", gingembre: "gingembre", orange: "orange", caramel: "caramel",
  quinoa: "quinoa", viande: "viande/poisson", avocat: "avocat", tomate: "tomate", gluten: "gluten", oeuf: "œuf",
  harissa: "harissa", olive: "olive", poivron: "poivron", fraise: "fraise", chocolat: "chocolat", acai: "açaï", banane: "banane",
};

// word (accent-free) -> canonical ingredient
const SYN = {
  lait: "lait", lactose: "lait", laitier: "lait", laitiers: "lait", milk: "lait", creme: "lait", fromage: "lait", halloumi: "lait", dairy: "lait",
  gluten: "gluten", ble: "gluten", pain: "gluten", farine: "gluten",
  oeuf: "oeuf", oeufs: "oeuf", egg: "oeuf", eggs: "oeuf",
  noix: "noix", noisette: "noix", noisettes: "noix", amande: "noix", amandes: "noix", nuts: "noix", arachide: "noix", cacahuete: "noix",
  viande: "viande", poulet: "viande", thon: "viande", poisson: "viande", meat: "viande", chicken: "viande",
  sucre: "sucre", sugar: "sucre",
  cafe: "cafeine", cafeine: "cafeine", coffee: "cafeine", espresso: "cafeine",
  chocolat: "chocolat", chocolate: "chocolat", avocat: "avocat", avocado: "avocat", fraise: "fraise", fraises: "fraise",
  banane: "banane", menthe: "menthe", citron: "citron", orange: "orange", kiwi: "kiwi", gingembre: "gingembre",
  harissa: "harissa", olive: "olive", olives: "olive", tomate: "tomate", caramel: "caramel", quinoa: "quinoa", epinard: "epinard", epinards: "epinard",
};
const MOODS = {
  sain: ["sain", "saine", "healthy", "leger", "legere", "light", "regime", "diet", "equilibre", "fit", "sport"],
  sucre: ["sucre", "sucree", "sweet", "dessert", "gourmand", "gateau", "patisserie"],
  sale: ["sale", "salee", "salty", "faim", "manger", "plat", "dejeuner", "sandwich", "repas"],
  froid: ["froid", "froide", "frais", "fraiche", "glace", "glacee", "cold", "rafraichissant"],
  chaud: ["chaud", "chaude", "hot"],
  boisson: ["boisson", "boire", "drink", "soif", "jus"],
  vegan: ["vegan", "vegane", "vegetalien"],
  veg: ["vegetarien", "vegetarienne", "vegetarian"],
};
const EXCL_TRIGGERS = ["sans", "pas de", "pas d", "without", "no", "ni", "allergique a", "allergique au", "allergique aux", "intolerant au", "intolerant a", "intolerante au", "j aime pas", "je n aime pas", "evite", "pas du", "pas des"];

// ---------- State ----------
const S = {
  member: false, consent: false, name: "", points: 0, history: [], cart: [],
  notifsThisWeek: 0, orderNo: 127, orders: 31, members: 248,
};

// ---------- Helpers ----------
const $ = s => document.querySelector(s);
const norm = t => t.toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/['’]/g, " ");
const fmt = p => (p % 1 ? p.toFixed(1).replace(".", ",") : p) + " DT";
const byId = id => MENU.find(m => m.id === id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const escapeHtml = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

let logStarted = false;
function log(cls, who, html) {
  const ol = $("#log");
  if (!logStarted) { ol.innerHTML = ""; logStarted = true; }
  const li = document.createElement("li");
  li.className = cls;
  li.innerHTML = `<b>${who}</b>${html}`;
  ol.appendChild(li);
  ol.scrollTop = ol.scrollHeight;
}

// ---------- NLU: the Assistant agent's understanding of the request ----------
function understand(raw) {
  let t = " " + norm(raw).replace(/[,.!?;:()]/g, " ").replace(/\s+/g, " ") + " ";
  const intent = { budget: null, sans: new Set(), avec: new Set(), moods: new Set(), surprise: false, order: false, greet: false, loyalty: false };

  const bm = t.match(/(\d+(?:[.,]\d+)?)\s*(dt|tnd|dinars?|d)\b/) || t.match(/(?:budget|max|maximum|moins de|pas plus de|j ai|jusqu a)\s*(?:de\s*)?(\d+(?:[.,]\d+)?)/);
  if (bm) intent.budget = parseFloat(bm[1].replace(",", "."));

  // exclusions: a trigger ("sans", "pas de", "allergique au"…) followed by ingredient words
  const tok = t.trim().split(" ");
  const used = new Array(tok.length).fill(false);
  const ARTS = new Set(["le", "la", "les", "l", "du", "de", "des", "d", "au", "aux", "a"]);
  const trigs = EXCL_TRIGGERS.map(x => x.split(" ")).sort((a, b) => b.length - a.length);
  for (let i = 0; i < tok.length; i++) {
    const trig = trigs.find(tr => tr.every((w, k) => tok[i + k] === w));
    if (!trig) continue;
    let j = i + trig.length, found = false;
    while (j < tok.length) {
      const w = tok[j];
      if (SYN[w]) { intent.sans.add(SYN[w]); found = true; j++; continue; }
      const conn = w === "ni" || w === "et" || w === "ou";
      if ((ARTS.has(w) && SYN[tok[j + 1]]) || (conn && (SYN[tok[j + 1]] || (ARTS.has(tok[j + 1]) && SYN[tok[j + 2]])))) { j++; continue; }
      break;
    }
    if (found) { for (let k = i; k < j; k++) used[k] = true; i = j - 1; }
  }
  const rest = " " + tok.filter((_, k) => !used[k]).join(" ") + " ";

  rest.split(" ").forEach(w => { if (SYN[w] && !intent.sans.has(SYN[w])) intent.avec.add(SYN[w]); });
  // "sucre" as a word is more often a mood ("sucré") than an ingredient request
  if (intent.avec.has("sucre")) { intent.avec.delete("sucre"); intent.moods.add("sucre"); }
  const words = new Set(rest.split(" "));
  for (const [mood, list] of Object.entries(MOODS)) if (list.some(w => words.has(w))) intent.moods.add(mood);
  if (intent.avec.has("cafeine")) intent.moods.add("boisson");

  intent.surprise = /surpren|surprise|conseill|recommand|idee|suggest|quoi prendre|choisis/.test(t);
  intent.order = /commander|valider|mon panier|c est tout|c est bon|confirm/.test(t);
  intent.greet = /^\s*(bonjour|salut|salam|aslema|hello|hi|bonsoir|cc|coucou)\b/.test(t);
  intent.loyalty = /point|fidelite|recompense|cadeau|offert/.test(t);
  return intent;
}

// ---------- Retrieval (RAG over the menu sheet) ----------
function retrieve(intent, relax = false) {
  const catMoods = ["sucre", "sale", "boisson"].filter(m => intent.moods.has(m));
  return MENU.filter(m => {
    if ([...intent.sans].some(i => m.ing.includes(i))) return false;
    if (intent.budget && m.price > intent.budget) return false;
    if (intent.avec.size && ![...intent.avec].some(i => m.ing.includes(i))) return false;
    if (catMoods.length && !catMoods.some(c => m.cat === c || (c === "sucre" && m.tags.includes("sucre")))) return false;
    if (relax) return true;
    if (intent.moods.has("sain") && !m.tags.includes("sain")) return false;
    if (intent.moods.has("froid") && !m.tags.includes("froid")) return false;
    if (intent.moods.has("chaud") && !m.tags.includes("chaud")) return false;
    if (intent.moods.has("vegan") && !m.vegan) return false;
    if (intent.moods.has("veg") && !m.veg) return false;
    return true;
  });
}

function bestCombo(list, budget) {
  const drinks = list.filter(m => m.cat === "boisson");
  const foods = list.filter(m => m.cat !== "boisson");
  let best = null;
  drinks.forEach(d => foods.forEach(f => {
    const s = d.price + f.price;
    if (s <= budget && (!best || s > best.sum)) best = { d, f, sum: s };
  }));
  return best;
}

function describeIntent(i) {
  const parts = [];
  if (i.budget) parts.push(`budget ≤ ${fmt(i.budget)}`);
  if (i.sans.size) parts.push("sans " + [...i.sans].map(x => ING_LABEL[x]).join(", "));
  if (i.avec.size) parts.push("avec " + [...i.avec].map(x => ING_LABEL[x]).join(", "));
  const ml = { sain: "sain", sucre: "sucré", sale: "salé", froid: "froid", chaud: "chaud", boisson: "boisson", vegan: "vegan", veg: "végétarien" };
  i.moods.forEach(m => parts.push(ml[m]));
  return parts;
}

// ---------- Chat UI ----------
function addMsg(who, html, isText = false) {
  const div = document.createElement("div");
  div.className = "msg " + who;
  if (isText) div.textContent = html; else div.innerHTML = html;
  $("#chat").appendChild(div);
  $("#chat").scrollTop = $("#chat").scrollHeight;
  return div;
}
async function botSay(html, delay = 700) {
  const d = addMsg("bot", '<span class="typing"><i></i><i></i><i></i></span>');
  await sleep(delay);
  d.innerHTML = html;
  $("#chat").scrollTop = $("#chat").scrollHeight;
  return d;
}
function recoHtml(list) {
  return `<div class="recos">${list.map(m => `
    <div class="reco"><span class="em">${m.em}</span>
      <div><b>${m.name}</b><small>${fmt(m.price)} · ${m.ing.map(i => ING_LABEL[i]).join(", ")}</small></div>
      <button data-add="${m.id}">+ Ajouter</button></div>`).join("")}</div>`;
}

let busy = false;
async function handleUser(text) {
  if (busy || !text.trim()) return;
  busy = true;
  addMsg("me", text, true);
  const intent = understand(text);
  const desc = describeIntent(intent);
  log("a1", "Agent Assistant", `Intention détectée : <code>${desc.length ? escapeHtml(desc.join(" · ")) : intent.surprise ? "suggestion" : intent.order ? "commander" : intent.greet ? "salutation" : intent.loyalty ? "fidélité" : "non claire"}</code>`);

  try {
    if (intent.order && !desc.length) { openCart(); await botSay("J'ouvre votre panier 🛒 Vérifiez puis envoyez la commande au serveur."); return; }
    if (intent.loyalty && !desc.length) { await loyaltyAnswer(); return; }
    if (intent.greet && !desc.length && !intent.surprise) { await botSay(`Bonjour${S.name ? " " + escapeHtml(S.name) : ""} 👋 Dites-moi ce qui vous ferait plaisir : sucré ou salé, un budget, un ingrédient à éviter…`); return; }
    if (intent.surprise && !desc.length) { await surprise(); return; }
    if (!desc.length) {
      log("a1", "Agent Assistant", "Demande ambiguë → je pose une question au lieu d'inventer.");
      await botSay("Je veux être sûr de bien vous conseiller 🙂 Vous avez plutôt envie de <b>sucré</b>, de <b>salé</b> ou d'une <b>boisson</b> ? Un budget ou un ingrédient à éviter ?");
      return;
    }

    let found = retrieve(intent);
    log("a2", "RAG · fiche menu", `Recherche dans ${MENU.length} produits (ingrédients, allergènes, prix) → <code>${found.length} résultat(s)</code>`);
    let relaxed = false;
    if (!found.length) {
      found = retrieve(intent, true);
      relaxed = found.length > 0;
      if (relaxed) log("a1", "Agent Assistant", "Aucun résultat exact → j'assouplis les préférences (pas les allergies ni le budget).");
    }

    // Controller agent: stock + allergen + price verification
    const out = found.filter(m => !m.stock);
    found = found.filter(m => m.stock);
    await sleep(250);
    if (out.length) log("a3", "Agent Contrôleur", `Retiré : <code>${out.map(m => m.name).join(", ")}</code> (rupture de stock)`);
    const checks = [`prix conformes au menu du jour ✔`];
    if (intent.sans.size) checks.push(`aucun produit proposé ne contient : ${[...intent.sans].map(x => ING_LABEL[x]).join(", ")} ✔`);
    if (intent.budget) checks.push(`tous ≤ ${fmt(intent.budget)} ✔`);
    log("a3", "Agent Contrôleur", checks.join("<br>"));

    if (!found.length) {
      await botSay(`Désolé, rien sur la carte ne correspond à <b>${escapeHtml(desc.join(", "))}</b>. Je préfère vous le dire plutôt que d'inventer 🙏 Voulez-vous changer un critère (budget, ingrédient…) ?`);
      return;
    }

    found.sort((a, b) => intent.budget ? b.pop - a.pop || a.price - b.price : b.pop - a.pop);
    const shown = found.slice(0, 4);
    let html = `${relaxed ? "Rien d'exactement comme ça, mais voici le plus proche" : "Voici ce que je vous propose"} (${escapeHtml(desc.join(", "))}) :` + recoHtml(shown);

    if (intent.budget) {
      const combo = bestCombo(found, intent.budget);
      if (combo) {
        html += `<div class="combo">💡 <b>Combo dans votre budget :</b> ${combo.d.em} ${combo.d.name} + ${combo.f.em} ${combo.f.name} = <b>${fmt(combo.sum)}</b><br><button data-combo="${combo.d.id},${combo.f.id}">Ajouter le combo</button></div>`;
        log("a1", "Agent Assistant", `Combo optimisé pour le budget : <code>${combo.d.name} + ${combo.f.name} = ${fmt(combo.sum)}</code>`);
      }
    }
    if (intent.sans.size) html += `<span class="verified">✔ Vérifié sur la fiche ingrédients. En cas d'allergie sévère, confirmez avec le serveur.</span>`;
    else html += `<span class="verified">✔ Prix et disponibilité vérifiés</span>`;
    await botSay(html, 900);
    await loyaltyNudge();
  } finally {
    busy = false;
  }
}

async function surprise() {
  let pick, why;
  if (S.member && S.history.length) {
    const last = byId(S.history[S.history.length - 1]);
    const cands = MENU.filter(m => m.stock && !S.history.includes(m.id) && m.cat === last.cat).sort((a, b) => b.pop - a.pop);
    pick = cands[0] || MENU.find(m => m.id === 5);
    why = `Vous avez aimé <b>${last.name}</b> la dernière fois, alors je pense que ceci va vous plaire :`;
    log("a4", "Agent Fidélité", `Historique du client utilisé (avec consentement) : <code>${S.history.map(i => byId(i).name).join(", ")}</code>`);
  } else {
    pick = MENU.filter(m => m.stock).sort((a, b) => b.pop - a.pop)[0];
    why = "La spécialité la plus commandée ici en ce moment :";
    log("a2", "RAG · fiche menu", "Pas d'historique → produit le plus populaire du café.");
  }
  log("a3", "Agent Contrôleur", `${pick.name} : en stock ✔ prix ${fmt(pick.price)} ✔`);
  await botSay(`${why}${recoHtml([pick])}<span class="verified">✔ Prix et disponibilité vérifiés</span>`, 800);
  await loyaltyNudge();
}

async function loyaltyAnswer() {
  if (!S.member) {
    log("a4", "Agent Fidélité", "Client sans compte → je propose l'inscription, sans insister.");
    await botSay(`Vous n'êtes pas encore membre du club. C'est facultatif : 1 visite = 1 point, et <b>10 points = 1 boisson offerte</b>. <button class="b-text" style="width:auto;margin:0;color:var(--green)" data-join>Rejoindre →</button>`);
  } else {
    log("a4", "Agent Fidélité", `Solde : <code>${S.points}/10 points</code>`);
    await botSay(S.points >= 10 ? "🎁 Vous avez 10 points ! Votre boisson offerte est disponible : montrez l'onglet Fidélité au serveur." : `Vous avez <b>${S.points}/10 points</b>. Encore ${10 - S.points} visite(s) avant votre boisson offerte ☕`);
  }
}

async function loyaltyNudge() {
  if (!S.member) return;
  if (S.points === 9) {
    log("a4", "Agent Fidélité", "Client à 9/10 → message de motivation (sans pousser à consommer plus).");
    await botSay("⭐ Au fait : votre prochaine commande vous fait passer à <b>10 points</b>, ce qui débloque une <b>boisson offerte</b> !", 500);
  } else if (S.points >= 10) {
    await botSay("🎁 Rappel : vous avez une boisson offerte à utiliser aujourd'hui.", 500);
  }
}

// ---------- Cart ----------
function addToCart(id, btn) {
  S.cart.push(id);
  renderCart();
  if (btn) { btn.textContent = "✓ Ajouté"; btn.classList.add("done"); }
  log("a1", "Agent Assistant", `Outil panier : <code>+ ${byId(id).name}</code>`);
}
function renderCart() {
  $("#cart-count").textContent = S.cart.length;
  const box = $("#cart-items");
  if (!S.cart.length) { box.innerHTML = '<p class="empty">Votre panier est vide. Demandez conseil à l\'assistant 💬</p>'; }
  else box.innerHTML = S.cart.map((id, i) => `<div class="cart-line"><span>${byId(id).em} ${byId(id).name}</span><span>${fmt(byId(id).price)}<button data-rm="${i}" aria-label="Retirer">✕</button></span></div>`).join("");
  const total = S.cart.reduce((s, id) => s + byId(id).price, 0);
  $("#cart-total").textContent = fmt(Math.round(total * 10) / 10);
  $("#send-order").disabled = !S.cart.length;
  $("#send-order").style.opacity = S.cart.length ? 1 : .5;
}
function openCart() { renderCart(); $("#sheet").classList.add("open"); }
function closeCart() { $("#sheet").classList.remove("open"); }

async function sendOrder() {
  if (!S.cart.length) return;
  const items = [...S.cart];
  const total = items.reduce((s, id) => s + byId(id).price, 0);
  S.orderNo++; S.orders++;
  $("#kpi-orders").textContent = S.orders;
  closeCart();
  log("a3", "Agent Contrôleur", `Commande #${S.orderNo} : ${items.length} article(s), total recalculé ${fmt(Math.round(total * 10) / 10)} ✔`);
  showTab("t-chat");
  await botSay(`📨 Commande <b>#${S.orderNo}</b> envoyée au serveur…`, 400);
  await sleep(900);
  log("hu", "Validation humaine", `Le serveur a confirmé la commande #${S.orderNo} ✔`);
  await botSay(`✅ Le serveur a confirmé votre commande. Elle arrive à la table 4 !`, 500);
  S.history.push(...items);
  S.cart = [];
  renderCart();
  if (S.member) {
    await addPoint("commande");
  } else {
    await botSay(`Psst… avec le club fidélité (facultatif), cette commande vous aurait rapporté 1 point. <button class="b-text" style="width:auto;margin:0;color:var(--green)" data-join>Rejoindre →</button>`, 600);
  }
}

async function addPoint(reason) {
  S.points = Math.min(S.points + 1, 10);
  updatePoints(true);
  log("a4", "Agent Fidélité", `+1 point (${reason}) → <code>${S.points}/10</code>`);
  if (S.points === 10) {
    await botSay("🎉 <b>10 points !</b> Votre boisson offerte est débloquée. Montrez l'onglet Fidélité au serveur.", 500);
    notify("🎁 Récompense débloquée !", `Bravo ${S.name || ""} ! Votre boisson offerte vous attend au Café Jasmin.`);
  } else if (reason === "commande") {
    await botSay(`⭐ +1 point de fidélité. Vous êtes à <b>${S.points}/10</b>.`, 500);
  }
  if ($("#t-loyal").classList.contains("active")) renderLoyal();
}
function updatePoints(bump) {
  $("#points-pill").hidden = !S.member;
  $("#pts").textContent = S.points;
  if (bump) { const p = $("#points-pill"); p.classList.add("bump"); setTimeout(() => p.classList.remove("bump"), 500); }
}

// ---------- Menu & loyalty tabs ----------
function renderMenu() {
  $("#menu-list").innerHTML = Object.entries(CAT_LABEL).map(([cat, label]) => `<h5>${label}</h5>` +
    MENU.filter(m => m.cat === cat).map(m => `
      <div class="item"><span class="em">${m.em}</span>
        <div><b>${m.name}</b><small>${m.ing.map(i => ING_LABEL[i]).join(", ")}${m.vegan ? " · vegan" : m.veg ? " · végétarien" : ""}</small></div>
        <div>${m.stock ? `<span class="price">${fmt(m.price)}</span><button data-add="${m.id}">+</button>` : '<small>Rupture</small>'}</div>
      </div>`).join("")).join("");
}
function renderLoyal() {
  if (!S.member) {
    $("#loyal").innerHTML = `<div class="no-account"><p style="font-size:2rem">⭐</p><p>Le club fidélité est <b>facultatif</b>.<br>1 visite = 1 point · 10 points = 1 boisson offerte.</p><button class="b b-main" data-join>Rejoindre le club</button></div>`;
    return;
  }
  const stamps = Array.from({ length: 10 }, (_, i) => `<span class="${i < S.points ? "on" : ""}">${i < S.points ? "☕" : ""}</span>`).join("");
  const rewards = [
    { at: 5, label: "🍪 -10 % sur une pâtisserie" },
    { at: 10, label: "☕ Une boisson offerte" },
    { at: 15, label: "🍰 Un dessert offert" },
  ];
  $("#loyal").innerHTML = `
    <div class="card-loyal"><h4>Club Café Jasmin</h4><p>${escapeHtml(S.name || "Membre")} · ${S.consent ? "offres activées" : "offres désactivées"}</p>
      <div class="stamps">${stamps}</div><p>${S.points}/10 points${S.points >= 10 ? " · récompense disponible 🎁" : ""}</p></div>
    <div class="rewards">${rewards.map(r => `<div class="reward ${S.points >= r.at ? "unlocked" : ""}"><span>${r.label}</span><em>${S.points >= r.at ? "Disponible ✔" : r.at + " pts"}</em></div>`).join("")}</div>
    <p class="tiny" style="margin-top:1rem">Vos données : prénom, téléphone, historique de commandes. Supprimables à tout moment.</p>`;
}
function showTab(id) {
  document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.id === id));
  document.querySelectorAll(".tabbar [data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === id));
  if (id === "t-menu") renderMenu();
  if (id === "t-loyal") renderLoyal();
}

// ---------- Screens ----------
function showScreen(id) { document.querySelectorAll(".screen").forEach(s => s.classList.toggle("active", s.id === id)); }

async function enterApp() {
  showScreen("s-app");
  $("#hello").textContent = S.member ? `Bonjour ${S.name} · Table 4` : "Table 4";
  updatePoints();
  if (!$("#chat").children.length) {
    await botSay(`Bonjour${S.name ? " " + escapeHtml(S.name) : ""} 👋 Je suis l'assistant du <b>Café Jasmin</b>. Dites-moi ce dont vous avez envie : sucré ou salé, votre budget, un ingrédient à éviter… et je vous trouve le bon choix.`, 600);
  }
}

// ---------- Notifications & campaigns ----------
let notifTimer;
let pendingOffer = null;
function notify(title, body) {
  $("#notif-title").textContent = title;
  $("#notif-body").textContent = body;
  const n = $("#notif");
  n.classList.add("show");
  clearTimeout(notifTimer);
  notifTimer = setTimeout(() => n.classList.remove("show"), 5000);
}
const CAMPAIGNS = {
  happy: () => ({ t: "🎉 Happy hour au Café Jasmin", b: "De 16h à 18h : -20 % sur toutes les boissons. On vous garde une table ?" }),
  miss: () => ({ t: `☕ Vous nous manquez${S.name ? ", " + S.name : ""} !`, b: `Ça fait 2 semaines… Passez nous voir : vous êtes à ${S.points}/10 points.` }),
  bday: () => ({ t: `🎂 Joyeux anniversaire${S.name ? " " + S.name : ""} !`, b: "Un dessert vous est offert cette semaine au Café Jasmin." }),
  match: () => {
    const fav = S.history.length ? byId(S.history[S.history.length - 1]) : byId(5);
    const shared = m => m.tags.filter(t => fav.tags.includes(t)).length;
    const sim = MENU.filter(m => m.cat === fav.cat && !S.history.includes(m.id) && m.stock)
      .sort((a, b) => shared(b) - shared(a) || b.pop - a.pop)[0] || byId(5);
    log("a4", "Agent Fidélité", `Segmentation : client qui aime <code>${fav.name}</code> → suggestion <code>${sim.name}</code>`);
    return { t: "🎯 Rien que pour vous", b: `Vous aimez ${fav.name} ? Essayez ${sim.name} : -15 % cette semaine.` };
  },
};
async function sendCampaign(key) {
  const c = CAMPAIGNS[key]();
  log("a4", "Agent Fidélité", `Le gérant prépare la campagne « ${escapeHtml(c.t)} »`);
  if (!S.member || !S.consent) {
    log("a3", "Agent Contrôleur", "Ce client n'a <b>pas donné son accord</b> → aucune notification envoyée (protection des données).");
    return;
  }
  if (S.notifsThisWeek >= 2) {
    log("a3", "Agent Contrôleur", "Limite anti-spam atteinte (<b>2 notifications / semaine</b>) → envoi bloqué.");
    return;
  }
  log("a3", "Agent Contrôleur", "Offre vérifiée : remise réelle, produits en stock, dates valides ✔");
  await sleep(300);
  log("hu", "Validation humaine", "Le gérant a validé l'envoi ✔");
  S.notifsThisWeek++;
  pendingOffer = c;
  notify(c.t, c.b);
}

// ---------- QR graphic ----------
(function drawQR() {
  let d = "", seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const finder = (x, y) => { d += `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`; };
  finder(0, 0); finder(22, 0); finder(0, 22);
  for (let y = 0; y < 29; y++) for (let x = 0; x < 29; x++) {
    const inF = (x < 8 && y < 8) || (x > 20 && y < 8) || (x < 8 && y > 20);
    if (!inF && rnd() > 0.52) d += `M${x} ${y}h1v1h-1z`;
  }
  $("#qrpath").setAttribute("d", d);
  $("#qrpath").setAttribute("fill-rule", "evenodd");
})();

// ---------- Events ----------
$("#open-menu").addEventListener("click", () => {
  log("sys", "", "QR scanné : <code>cafe=jasmin&table=4</code>");
  log("a2", "RAG · chargement", `Base du café chargée : menu (${MENU.length} produits), allergènes, stock, règles fidélité.`);
  showScreen("s-optin");
});
$("#join").addEventListener("click", () => {
  S.member = true;
  S.name = $("#in-name").value.trim().slice(0, 20) || "Client";
  S.consent = $("#in-consent").checked;
  S.points = Math.max(S.points, 1);
  S.members++;
  $("#kpi-members").textContent = S.members;
  log("a4", "Agent Fidélité", `Nouveau membre : <code>${escapeHtml(S.name)}</code> · consentement offres : <code>${S.consent ? "oui" : "non"}</code> · +1 point de bienvenue`);
  enterApp();
});
$("#skip").addEventListener("click", () => {
  log("a4", "Agent Fidélité", "Client sans compte : aucune donnée personnelle enregistrée.");
  enterApp();
});
$("#composer").addEventListener("submit", e => {
  e.preventDefault();
  const v = $("#msg").value;
  $("#msg").value = "";
  handleUser(v);
});
$("#chips").addEventListener("click", e => {
  if (e.target.tagName === "BUTTON") handleUser(e.target.textContent.replace(/^\S+\s/, ""));
});
document.querySelector(".tabbar").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id === "cart-btn") openCart(); else showTab(b.dataset.tab);
});
$("#phone").addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  if (add) { addToCart(+add.dataset.add, add); return; }
  const combo = e.target.closest("[data-combo]");
  if (combo) { combo.dataset.combo.split(",").forEach(id => addToCart(+id)); combo.textContent = "✓ Combo ajouté"; combo.disabled = true; return; }
  const rm = e.target.closest("[data-rm]");
  if (rm) { S.cart.splice(+rm.dataset.rm, 1); renderCart(); return; }
  if (e.target.closest("[data-join]")) { showScreen("s-optin"); return; }
});
$("#close-sheet").addEventListener("click", closeCart);
$("#sheet").addEventListener("click", e => { if (e.target.id === "sheet") closeCart(); });
$("#send-order").addEventListener("click", sendOrder);
$("#notif").addEventListener("click", async () => {
  $("#notif").classList.remove("show");
  if (!$("#s-app").classList.contains("active")) await enterApp();
  showTab("t-chat");
  if (pendingOffer) { await botSay(`📣 <b>${escapeHtml(pendingOffer.t)}</b><br>${escapeHtml(pendingOffer.b)}<br>Je vous prépare quelque chose ?`, 500); pendingOffer = null; }
});
document.querySelectorAll("[data-camp]").forEach(b => b.addEventListener("click", () => sendCampaign(b.dataset.camp)));
$("#sim-visit").addEventListener("click", async () => {
  if (!S.member) { log("a4", "Agent Fidélité", "Pas de compte fidélité : rejoignez le club dans le téléphone d'abord."); return; }
  await addPoint("visite");
});
$("#sim-loyal").addEventListener("click", async () => {
  S.member = true; S.consent = true; S.name = S.name || "Aziz"; S.points = 9; S.history = [5, 15, 5];
  log("a4", "Agent Fidélité", "Profil démo chargé : Aziz, 9/10 points, aime la citronnade et le bambalouni.");
  await enterApp();
  updatePoints(true);
  if ($("#t-loyal").classList.contains("active")) renderLoyal();
});
$("#reset").addEventListener("click", () => location.reload());

// Clock
const tick = () => { const d = new Date(); $("#clock").textContent = d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0"); };
tick(); setInterval(tick, 30000);
renderCart();
