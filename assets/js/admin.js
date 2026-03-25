import { supabase } from "./supabase-config.js";
import {
  ensureSeedData,
  getSiteContent,
  saveSiteContent,
  listCollection,
  createItem,
  updateItem,
  removeItem,
  uploadImage,
  deleteImageByUrl,
  showToast
} from "./shared.js";

const state = {
  services: [],
  rates: [],
  gallery: []
};

function setDashboardVisible(isVisible) {
  const loginPanel = document.getElementById("loginPanel");
  const dashboardSection = document.getElementById("dashboardSection");
  if (loginPanel) loginPanel.classList.toggle("hidden", isVisible);
  if (dashboardSection) dashboardSection.classList.toggle("hidden", !isVisible);
}

function setValue(id, value) {
  const el = document.getElementById(id);
  if (el) el.value = value ?? "";
}

function populateSiteForm(site = {}) {
  setValue("heroTitleInput", site.hero_title);
  setValue("heroTaglineInput", site.hero_tagline);
  setValue("heroButtonTextInput", site.hero_button_text);
  setValue("aboutTitleInput", site.about_title);
  setValue("aboutMissionTitleInput", site.about_mission_title);
  setValue("aboutBodyInput", site.about_body);
  setValue("aboutBodySecondInput", site.about_body_second);
  setValue("contactTitleInput", site.contact_title);
  setValue("addressInput", site.address);
  setValue("weekdayHoursInput", site.weekday_hours);
  setValue("weekendHoursInput", site.weekend_hours);
  setValue("emailInput", site.email);
  setValue("facebookUrlInput", site.facebook_url);
  setValue("instagramUrlInput", site.instagram_url);
  setValue("heroImageInput", site.hero_image);
  setValue("logoImageInput", site.logo_image);
}

function renderCollection(listId, items, type) {
  const list = document.getElementById(listId);
  if (!list) return;

  if (!items.length) {
    list.innerHTML = `<div class="empty-state">No ${type} yet.</div>`;
    return;
  }

  list.innerHTML = items.map((item) => {
    if (type === "services") {
      return `
        <article class="data-card">
          <h4>${item.title || ""}</h4>
          <p>${item.description || ""}</p>
          <p><strong>Image:</strong> ${item.image || "None"}</p>
          <p><strong>Sort:</strong> ${item.sort_order ?? 1}</p>
          <div class="row-actions">
            <button class="btn btn-secondary" type="button" data-type="services" data-action="edit" data-id="${item.id}">Edit</button>
            <button class="btn btn-primary" type="button" data-type="services" data-action="delete" data-id="${item.id}">Delete</button>
          </div>
        </article>
      `;
    }

    if (type === "rates") {
      return `
        <article class="data-card">
          <h4>${item.title || ""}</h4>
          <p><strong>Front:</strong> ${item.front_image || "None"}</p>
          <p><strong>Back:</strong> ${item.back_image || "None"}</p>
          <p><strong>Sort:</strong> ${item.sort_order ?? 1}</p>
          <div class="row-actions">
            <button class="btn btn-secondary" type="button" data-type="rates" data-action="edit" data-id="${item.id}">Edit</button>
            <button class="btn btn-primary" type="button" data-type="rates" data-action="delete" data-id="${item.id}">Delete</button>
          </div>
        </article>
      `;
    }

    return `
      <article class="data-card">
        <h4>${item.alt_text || "Gallery Item"}</h4>
        <p><strong>Image:</strong> ${item.image || "None"}</p>
        <p><strong>Sort:</strong> ${item.sort_order ?? 1}</p>
        <div class="row-actions">
          <button class="btn btn-secondary" type="button" data-type="gallery" data-action="edit" data-id="${item.id}">Edit</button>
          <button class="btn btn-primary" type="button" data-type="gallery" data-action="delete" data-id="${item.id}">Delete</button>
        </div>
      </article>
    `;
  }).join("");
}

function fillServiceForm(item = {}) {
  setValue("serviceId", item.id || "");
  setValue("serviceTitle", item.title || "");
  setValue("serviceDescription", item.description || "");
  setValue("serviceImage", item.image || "");
  setValue("serviceSortOrder", item.sort_order ?? 1);
}

function fillRateForm(item = {}) {
  setValue("rateId", item.id || "");
  setValue("rateTitle", item.title || "");
  setValue("rateFrontImage", item.front_image || "");
  setValue("rateBackImage", item.back_image || "");
  setValue("rateSortOrder", item.sort_order ?? 1);
}

function fillGalleryForm(item = {}) {
  setValue("galleryId", item.id || "");
  setValue("galleryImage", item.image || "");
  setValue("galleryAltText", item.alt_text || "");
  setValue("gallerySortOrder", item.sort_order ?? 1);
}

async function loadDashboardData() {
  const [site, services, rates, gallery] = await Promise.all([
    getSiteContent(),
    listCollection("services"),
    listCollection("rates"),
    listCollection("gallery")
  ]);

  state.services = services;
  state.rates = rates;
  state.gallery = gallery;

  populateSiteForm(site);
  renderCollection("servicesList", services, "services");
  renderCollection("ratesList", rates, "rates");
  renderCollection("galleryList", gallery, "gallery");
}

async function handleEditOrDelete(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const { type, action, id } = button.dataset;
  const item = state[type]?.find((entry) => String(entry.id) === String(id));

  if (action === "edit") {
    if (!item) return;
    if (type === "services") fillServiceForm(item);
    if (type === "rates") fillRateForm(item);
    if (type === "gallery") fillGalleryForm(item);
    showToast(`Loaded ${type.slice(0, -1)} for editing.`);
    return;
  }

  if (action === "delete") {
    if (!confirm("Delete this item?")) return;
    try {
      if (type === "gallery" && item?.image) {
        try { await deleteImageByUrl(item.image); } catch (e) { console.warn(e); }
      }
      await removeItem(type, id);
      await loadDashboardData();
      showToast("Item deleted.");
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to delete item.");
    }
  }
}

async function initializeAdmin() {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) throw error;

    if (!session) {
      setDashboardVisible(false);
      return;
    }

    setDashboardVisible(true);
    await ensureSeedData();
    await loadDashboardData();
  } catch (error) {
    console.error(error);
    showToast(error.message || "Failed to initialize admin.");
  }
}

supabase.auth.onAuthStateChange(async (event, session) => {
  if (!session) {
    setDashboardVisible(false);
    return;
  }

  if (["INITIAL_SESSION", "SIGNED_IN", "TOKEN_REFRESHED", "USER_UPDATED"].includes(event)) {
    try {
      setDashboardVisible(true);
      await ensureSeedData();
      await loadDashboardData();
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to load dashboard data.");
    }
  }
});

const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("emailLogin")?.value.trim();
    const password = document.getElementById("passwordLogin")?.value;
    const box = document.getElementById("loginError");

    if (!email || !password) {
      if (box) box.textContent = "Enter your email and password.";
      showToast("Enter your email and password.");
      return;
    }

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (box) box.textContent = "";
      showToast("Login successful.");
    } catch (error) {
      console.error(error);
      if (box) box.textContent = error.message || "Login failed.";
      showToast(error.message || "Login failed.");
    }
  });
}

const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setDashboardVisible(false);
      showToast("Logged out.");
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to log out.");
    }
  });
}

const uploadForm = document.getElementById("uploadForm");
if (uploadForm) {
  uploadForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const file = document.getElementById("uploadInput")?.files?.[0];
    const folder = document.getElementById("uploadFolder")?.value || "general";

    if (!file) {
      showToast("Choose an image first.");
      return;
    }

    try {
      const url = await uploadImage(file, folder);
      const output = document.getElementById("uploadedImagePath");
      if (output) output.value = url;

      if (folder === "gallery") {
        await createItem("gallery", {
          image: url,
          alt_text: file.name,
          sort_order: Date.now()
        });
        await loadDashboardData();
        showToast("Image uploaded and added to gallery.");
        return;
      }

      if (folder === "services") {
        setValue("serviceImage", url);
        showToast("Image uploaded and placed in Service Image URL.");
        return;
      }

      if (folder === "rates") {
        setValue("rateFrontImage", url);
        showToast("Image uploaded and placed in Rate Front Image URL.");
        return;
      }

      if (folder === "branding") {
        setValue("heroImageInput", url);
        showToast("Image uploaded and placed in Hero Image URL.");
        return;
      }

      showToast("Image uploaded to Supabase Storage.");
    } catch (error) {
      console.error(error);
      showToast(error.message || "Upload failed.");
    }
  });
}

const copyUploadUrl = document.getElementById("copyUploadUrl");
if (copyUploadUrl) {
  copyUploadUrl.addEventListener("click", async () => {
    const value = document.getElementById("uploadedImagePath")?.value;
    if (!value) {
      showToast("No uploaded URL to copy.");
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      showToast("Copied upload URL.");
    } catch (error) {
      console.error(error);
      showToast("Failed to copy URL.");
    }
  });
}

const siteForm = document.getElementById("siteForm");
if (siteForm) {
  siteForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const payload = {
      id: 1,
      hero_title: document.getElementById("heroTitleInput")?.value.trim() || "",
      hero_tagline: document.getElementById("heroTaglineInput")?.value.trim() || "",
      hero_button_text: document.getElementById("heroButtonTextInput")?.value.trim() || "",
      about_title: document.getElementById("aboutTitleInput")?.value.trim() || "",
      about_mission_title: document.getElementById("aboutMissionTitleInput")?.value.trim() || "",
      about_body: document.getElementById("aboutBodyInput")?.value.trim() || "",
      about_body_second: document.getElementById("aboutBodySecondInput")?.value.trim() || "",
      contact_title: document.getElementById("contactTitleInput")?.value.trim() || "",
      address: document.getElementById("addressInput")?.value.trim() || "",
      weekday_hours: document.getElementById("weekdayHoursInput")?.value.trim() || "",
      weekend_hours: document.getElementById("weekendHoursInput")?.value.trim() || "",
      email: document.getElementById("emailInput")?.value.trim() || "",
      facebook_url: document.getElementById("facebookUrlInput")?.value.trim() || "",
      instagram_url: document.getElementById("instagramUrlInput")?.value.trim() || "",
      hero_image: document.getElementById("heroImageInput")?.value.trim() || "",
      logo_image: document.getElementById("logoImageInput")?.value.trim() || ""
    };

    try {
      await saveSiteContent(payload);
      showToast("Website content saved.");
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to save website content.");
    }
  });
}

const serviceForm = document.getElementById("serviceForm");
if (serviceForm) {
  serviceForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const id = document.getElementById("serviceId")?.value;
    const payload = {
      title: document.getElementById("serviceTitle")?.value.trim() || "",
      description: document.getElementById("serviceDescription")?.value.trim() || "",
      image: document.getElementById("serviceImage")?.value.trim() || "",
      sort_order: Number(document.getElementById("serviceSortOrder")?.value || 1)
    };

    try {
      if (id) await updateItem("services", id, payload);
      else await createItem("services", payload);
      fillServiceForm();
      await loadDashboardData();
      showToast(`Service ${id ? "updated" : "created"}.`);
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to save service.");
    }
  });
}

const rateForm = document.getElementById("rateForm");
if (rateForm) {
  rateForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const id = document.getElementById("rateId")?.value;
    const payload = {
      title: document.getElementById("rateTitle")?.value.trim() || "",
      front_image: document.getElementById("rateFrontImage")?.value.trim() || "",
      back_image: document.getElementById("rateBackImage")?.value.trim() || "",
      sort_order: Number(document.getElementById("rateSortOrder")?.value || 1)
    };

    try {
      if (id) await updateItem("rates", id, payload);
      else await createItem("rates", payload);
      fillRateForm();
      await loadDashboardData();
      showToast(`Rate card ${id ? "updated" : "created"}.`);
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to save rate card.");
    }
  });
}

const galleryForm = document.getElementById("galleryForm");
if (galleryForm) {
  galleryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const id = document.getElementById("galleryId")?.value;
    const payload = {
      image: document.getElementById("galleryImage")?.value.trim() || "",
      alt_text: document.getElementById("galleryAltText")?.value.trim() || "",
      sort_order: Number(document.getElementById("gallerySortOrder")?.value || 1)
    };

    try {
      if (id) await updateItem("gallery", id, payload);
      else await createItem("gallery", payload);
      fillGalleryForm();
      await loadDashboardData();
      showToast(`Gallery item ${id ? "updated" : "created"}.`);
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to save gallery item.");
    }
  });
}

document.getElementById("servicesList")?.addEventListener("click", handleEditOrDelete);
document.getElementById("ratesList")?.addEventListener("click", handleEditOrDelete);
document.getElementById("galleryList")?.addEventListener("click", handleEditOrDelete);
document.getElementById("clearServiceBtn")?.addEventListener("click", () => fillServiceForm());
document.getElementById("clearRateBtn")?.addEventListener("click", () => fillRateForm());
document.getElementById("clearGalleryBtn")?.addEventListener("click", () => fillGalleryForm());

initializeAdmin();
