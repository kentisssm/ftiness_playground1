import { getSiteContent, listCollection, showToast } from "./shared.js";

function setText(id, value, fallback = "") {
  const el = document.getElementById(id);
  if (el) el.textContent = value || fallback;
}

function setAttr(id, attr, value, fallback = "") {
  const el = document.getElementById(id);
  if (el) el.setAttribute(attr, value || fallback);
}

function renderServices(items) {
  const grid = document.getElementById("servicesGrid");
  if (!grid) return;
  if (!items.length) {
    grid.innerHTML = `<div class="empty-state">No services yet.</div>`;
    return;
  }

  grid.innerHTML = items.map((item) => `
    <article class="card">
      <img src="${item.image || ""}" alt="${item.title || "Service"}" />
      <h3>${item.title || ""}</h3>
      <p class="muted">${item.description || ""}</p>
    </article>
  `).join("");
}

function renderRates(items) {
  const grid = document.getElementById("ratesGrid");
  if (!grid) return;
  if (!items.length) {
    grid.innerHTML = `<div class="empty-state">No rates yet.</div>`;
    return;
  }

  grid.innerHTML = items.map((item) => `
    <article class="card">
      <img src="${item.front_image || ""}" alt="${item.title || "Rate card"} front" />
      <h3>${item.title || ""}</h3>
      ${item.back_image ? `<img style="margin-top:.8rem" src="${item.back_image}" alt="${item.title || "Rate card"} back" />` : ""}
    </article>
  `).join("");
}

function renderGallery(items) {
  const grid = document.getElementById("galleryGrid");
  if (!grid) return;
  if (!items.length) {
    grid.innerHTML = `<div class="empty-state">No gallery images yet.</div>`;
    return;
  }

  grid.innerHTML = items.map((item) => `
    <article class="image-card">
      <img src="${item.image || ""}" alt="${item.alt_text || "Gallery image"}" />
    </article>
  `).join("");
}

async function init() {
  try {
    const [site, services, rates, gallery] = await Promise.all([
      getSiteContent(),
      listCollection("services"),
      listCollection("rates"),
      listCollection("gallery")
    ]);

    setText("heroTitle", site.hero_title, "Fitness Playground");
    setText("heroTagline", site.hero_tagline, "Your journey to fitness starts here.");
    setText("aboutTitle", site.about_title, "About Us");
    setText("aboutMissionTitle", site.about_mission_title, "Built for every body");
    setText("aboutBody", site.about_body, "");
    setText("aboutBodySecond", site.about_body_second, "");
    setText("contactTitle", site.contact_title, "Contact Us");
    setText("addressText", site.address, "");
    setText("weekdayHours", site.weekday_hours, "");
    setText("weekendHours", site.weekend_hours, "");
    setText("emailLink", site.email, site.email || "");

    setAttr("heroImage", "src", site.hero_image, "");
    setAttr("emailLink", "href", site.email ? `mailto:${site.email}` : "#");
    setAttr("facebookLink", "href", site.facebook_url, "#");
    setAttr("instagramLink", "href", site.instagram_url, "#");

    const heroButton = document.getElementById("heroButton");
    if (heroButton) heroButton.textContent = site.hero_button_text || "Join Today";

    renderServices(services);
    renderRates(rates);
    renderGallery(gallery);
  } catch (error) {
    console.error(error);
    showToast(`Failed to load site data: ${error.message || error}`);
  }
}

init();
