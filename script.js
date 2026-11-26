const weddingDate=new Date("2027-05-14T15:00:00+02:00");
function tick(){const d=weddingDate-new Date();if(d<=0)return;const vals=[Math.floor(d/86400000),Math.floor(d%86400000/3600000),Math.floor(d%3600000/60000),Math.floor(d%60000/1000)];["days","hours","minutes","seconds"].forEach((id,i)=>document.getElementById(id).textContent=String(vals[i]).padStart(i?2:3,"0"))}tick();setInterval(tick,1000);
const obs=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add("visible")),{threshold:.12});document.querySelectorAll(".reveal").forEach(e=>obs.observe(e));
const menu=document.querySelector(".menu"),links=document.querySelector(".links");menu.onclick=()=>links.classList.toggle("open");links.querySelectorAll("a").forEach(a=>a.onclick=()=>links.classList.remove("open"));
const box=document.getElementById("lightbox"),pic=box.querySelector("img");document.querySelectorAll(".gallery-item").forEach(b=>b.onclick=()=>{pic.src=b.dataset.image;box.showModal()});box.querySelector("button").onclick=()=>box.close();box.onclick=e=>e.target===box&&box.close();

/* Connexion de convenance uniquement : GitHub Pages expose ce code et le CSV.
 * Ne pas utiliser cette vérification pour protéger des données confidentielles.
 */
const guestListUrl =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQzBZ73RCzdztMxVx_nZFO8LRnOL9QTWGqS6iXu1Ed6W8PsmOz-J2-fPTaG9nSK7XbwSfnvy2EZljae/pub?gid=0&single=true&output=csv";
const sharedGuestPassword = "140527";
const rsvpAppUrl = "https://script.google.com/macros/s/AKfycbzOhlCitYPfCy7WZTAGe9_k7vfZLW3WPyzmPMgPFRaNRUF0DMG5-yA0jKFc6mcXVfbQqA/exec";

function openRsvpForm(identifier, password) {
  const frame = document.getElementById("custom-rsvp-frame");
  const setupMessage = document.getElementById("rsvp-setup-message");
  if (!rsvpAppUrl.startsWith("https://script.google.com/macros/s/")) {
    setupMessage.hidden = false;
    frame.hidden = true;
    return;
  }

  setupMessage.hidden = true;
  frame.hidden = false;
  frame.addEventListener("load", () => {
    frame.contentWindow.postMessage({
      type: "wedding-login",
      identifier,
      password
    }, "*");
  });
  frame.src = rsvpAppUrl;
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') {
        value += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (char === "," && !quoted) {
      row.push(value);
      value = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(value);
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      value = "";
    } else {
      value += char;
    }
  }
  row.push(value);
  if (row.some((cell) => cell.trim() !== "")) rows.push(row);
  return rows;
}

async function handleGuestLogin(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const identifierInput = document.getElementById("guest-id");
  const passwordInput = document.getElementById("guest-password");
  const message = document.getElementById("login-message");
  const submitButton = form.querySelector('button[type="submit"]');
  const identifier = identifierInput.value.trim().toLocaleLowerCase("fr");

  message.textContent = "";
  if (!identifier) {
    message.textContent = "Veuillez saisir votre identifiant.";
    identifierInput.focus();
    return;
  }

  if (passwordInput.value !== sharedGuestPassword) {
    message.textContent = "Identifiant ou mot de passe incorrect.";
    passwordInput.select();
    return;
  }

  submitButton.disabled = true;
  message.textContent = "Vérification en cours…";
  const invitation = document.getElementById("invitation-personnelle");
  const family = document.getElementById("invitation-famille");
  const people = document.getElementById("invitation-personnes");

  try {
    const response = await fetch(guestListUrl);
    if (!response.ok) throw new Error("Liste des invités inaccessible");

    const rows = parseCsv(await response.text());
    if (rows.length < 2) throw new Error("Liste des invités vide");

    const headers = rows[0].map((header) =>
      header.trim().replace(/^\uFEFF/, "").toLowerCase()
    );
    const idIndex = headers.indexOf("id");
    const firstNameIndex = headers.indexOf("prenom");

    if (idIndex < 0 || firstNameIndex < 0) {
      throw new Error("Colonnes CSV invalides");
    }

    const guests = rows.slice(1).filter((row) => {
      const id = (row[idIndex] || "").trim();
      const firstName = (row[firstNameIndex] || "").trim();
      const login = id || firstName;
      return login.toLocaleLowerCase("fr") === identifier;
    });
    if (!guests.length) throw new Error("Invitation inconnue");

    const names = guests
      .map((guest) => (guest[firstNameIndex] || "").trim())
      .filter(Boolean);

    if (!names.length) throw new Error("Aucun prénom pour cette invitation");

    family.hidden = true;
    people.textContent = names.join(", ");
    invitation.hidden = false;
    openRsvpForm(identifierInput.value.trim(), passwordInput.value);
    document.getElementById("login-gate").hidden = true;
    document.getElementById("site-content").hidden = false;
    message.textContent = "";
  } catch (error) {
    console.error(error);
    message.textContent = error.message === "Invitation inconnue"
      ? "Identifiant ou mot de passe incorrect."
      : "Impossible de vérifier l’invitation. Réessayez plus tard.";
  } finally {
    submitButton.disabled = false;
  }
}

document.getElementById("login-form").addEventListener("submit", handleGuestLogin);
/* Programme modulaire
 * Pour ajouter, retirer ou réordonner une étape, modifiez uniquement ce tableau.
 * time, title, description et image sont indépendants du HTML.
 */
const programEvents = [
  { id: "ceremonie-religieuse", time: "Horaire à définir", title: "Cérémonie religieuse", description: "Nous célébrerons notre union entourés de nos proches.", image: "assets/programme/ceremonie-religieuse.png", alt: "Illustration de la cérémonie religieuse" },
  { id: "photos", time: "Horaire à définir", title: "Photos", description: "Un moment pour immortaliser cette journée avec vous.", image: "assets/programme/photos.png", alt: "Illustration d'un appareil photo" },
  { id: "vin-honneur", time: "Horaire à définir", title: "Vin d'honneur", description: "Un moment convivial pour trinquer ensemble.", image: "assets/programme/vin-honneur.png", alt: "Illustration de coupes de champagne" },
  { id: "diner", time: "Horaire à définir", title: "Dîner", description: "Nous passerons à table pour poursuivre les festivités.", image: "assets/programme/diner.png", alt: "Illustration du dîner" },
  { id: "entree-maries", time: "Horaire à définir", title: "Entrée des mariés", description: "Le début de la soirée tous ensemble.", image: "assets/programme/entree-maries.png", alt: "Illustration de Lucie et Florian" },
  { id: "decoupe-gateau", time: "Horaire à définir", title: "Découpe du gâteau", description: "Place à une petite touche de douceur.", image: "assets/programme/decoupe-gateau.png", alt: "Illustration du gâteau de mariage" },
  { id: "ouverture-bal", time: "Horaire à définir", title: "Ouverture de bal", description: "Nous ouvrirons la piste avant de danser tous ensemble.", image: "assets/programme/ouverture-bal.png", alt: "Illustration de Lucie et Florian dansant" },
  { id: "fin-soiree", time: "Horaire à définir", title: "Fin de soirée", description: "Jusqu'au bout de la nuit.", image: "assets/programme/fin-soiree.png", alt: "Illustration de fin de soirée" }
];

function renderProgram(events = programEvents) {
  const timeline = document.getElementById("program-timeline");
  if (!timeline) return;
  timeline.innerHTML = events.map((event, index) => {
    const side = index % 2 === 0 ? "left" : "right";
    return `
      <article class="program-step ${side} reveal" data-event="${event.id}">
        <div class="program-copy">
          <strong class="program-time">${event.time}</strong>
          <h3>${event.title}</h3>
          <p>${event.description}</p>
        </div>
        <div class="program-marker" aria-hidden="true"><span></span></div>
        <figure class="program-visual">
          <img src="${event.image}" alt="${event.alt}" loading="lazy">
        </figure>
      </article>`;
  }).join("");
  timeline.querySelectorAll(".reveal").forEach(el => obs.observe(el));
}
renderProgram();


/* INFORMATIONS PRATIQUES — modifier uniquement ce tableau.
 * image: placer un PNG/WebP dans assets/infos/ et écrire son chemin ici.
 * Sans image, une icône de remplacement est affichée.
 * Pour ajouter une carte, dupliquer une ligne et changer id, title, description, image.
 * action: facultatif, { label: "...", url: "https://..." }.
 */
const practicalInfos = [
  { id: "lieu", title: "Le lieu", description: "Château Arribas — Condé-Sainte-Libiaire", image: "assets/infos/lieu.png", alt: "Illustration du lieu de réception", action: { label: "Voir l’itinéraire", url: "https://www.google.com/maps/search/?api=1&query=Ch%C3%A2teau+Arribas+Cond%C3%A9-Sainte-Libiaire" } },
  { id: "parking", title: "Parking", description: "Un parking sera disponible directement sur place.", image: "assets/infos/parking.png", alt: "Illustration du parking" },
  { id: "dress-code", title: "Dress code", description: "Nous vous invitons à porter une touche de bordeaux.", image: "assets/infos/dress-code.png", alt: "Illustration du dress code" },
  { id: "adultes", title: "Adultes uniquement", description: "Nous avons choisi de célébrer cette journée sans enfants.", image: "assets/infos/adultes.png", alt: "Illustration adultes uniquement" },
  { id: "hebergement", title: "Hébergement", description: "Des options d'hébergement seront disponibles à proximité.", image: "assets/infos/hebergement.png", alt: "Illustration de l'hébergement" },
  { id: "contact", title: "Contact", description: "Pour plus d'informations, n'hésitez pas à nous contacter.", image: "assets/infos/contact.png", alt: "Illustration du contact" }
];

function renderPracticalInfos(items = practicalInfos) {
  const target = document.getElementById("practical-info-cards");
  if (!target) return;
  target.replaceChildren();
  for (const item of items) {
    const card = document.createElement("article");
    card.className = "info practical-card reveal";
    card.dataset.info = item.id;
    const media = document.createElement("div");
    media.className = "practical-card__media";
    if (item.image) {
      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.alt || "";
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => { media.replaceChildren(); addIcon(); });
      media.append(img);
    } else addIcon();
    function addIcon() {
      const icon = document.createElement("span");
      icon.className = "practical-card__fallback";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = item.icon || "✦";
      media.append(icon);
    }
    const heading = document.createElement("h3");
    heading.textContent = item.title;
    const description = document.createElement("p");
    description.textContent = item.description;
    card.append(media, heading, description);
    if (item.action?.url && /^(https?:\/\/|mailto:|tel:)/i.test(item.action.url)) {
      const link = document.createElement("a");
      link.href = item.action.url;
      link.textContent = item.action.label || "En savoir plus";
      if (/^https?:\/\//i.test(item.action.url)) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      card.append(link);
    }
    target.append(card);
    if (typeof obs !== "undefined") obs.observe(card);
  }
}
renderPracticalInfos();
