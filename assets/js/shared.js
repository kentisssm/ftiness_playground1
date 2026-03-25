import { supabase, storageBucket } from "./supabase-config.js";

const defaultSiteContent = {
  id: 1,
  hero_title: "Fitness Playground",
  hero_tagline: "Your journey to fitness starts here.",
  hero_button_text: "Join Today",
  about_title: "About Us",
  about_mission_title: "Built for every body",
  about_body: "Fitness Playground is a modern training space focused on strength, movement, and community.",
  about_body_second: "Use the admin dashboard to update this content anytime.",
  contact_title: "Contact Us",
  address: "123 Sample Street, Your City",
  weekday_hours: "Mon - Fri: 6:00 AM - 10:00 PM",
  weekend_hours: "Sat - Sun: 7:00 AM - 9:00 PM",
  email: "hello@fitnessplayground.com",
  facebook_url: "https://facebook.com/",
  instagram_url: "https://instagram.com/",
  hero_image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80",
  logo_image: ""
};

const defaultServices = [
  {
    title: "Personal Training",
    description: "One-on-one coaching tailored to your goals.",
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=900&q=80",
    sort_order: 1
  },
  {
    title: "Strength & Conditioning",
    description: "Structured workouts to build power, endurance, and confidence.",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80",
    sort_order: 2
  },
  {
    title: "Group Classes",
    description: "High-energy sessions that keep you motivated and consistent.",
    image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80",
    sort_order: 3
  }
];

const defaultRates = [
  {
    title: "Starter Plan",
    front_image: "https://images.unsplash.com/photo-1599058917765-a780eda07a3e?auto=format&fit=crop&w=900&q=80",
    back_image: "https://images.unsplash.com/photo-1571019613914-85f342c55f55?auto=format&fit=crop&w=900&q=80",
    sort_order: 1
  }
];

const defaultGallery = [
  {
    image: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=900&q=80",
    alt_text: "Gym floor",
    sort_order: 1
  },
  {
    image: "https://images.unsplash.com/photo-1517963879433-6ad2b056d712?auto=format&fit=crop&w=900&q=80",
    alt_text: "Training session",
    sort_order: 2
  },
  {
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=900&q=80",
    alt_text: "Coach assisting member",
    sort_order: 3
  },
  {
    image: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=900&q=80",
    alt_text: "Workout area",
    sort_order: 4
  }
];

export function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) {
    console.log(message);
    return;
  }

  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function ensureArray(data) {
  return Array.isArray(data) ? data : [];
}

export async function getSiteContent() {
  const { data, error } = await supabase
    .from("site_content")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) throw error;
  return data || { ...defaultSiteContent };
}

export async function saveSiteContent(payload) {
  const cleanPayload = { ...payload, id: 1, updated_at: new Date().toISOString() };
  const { error } = await supabase.from("site_content").upsert(cleanPayload, { onConflict: "id" });
  if (error) throw error;
}

export async function listCollection(table) {
  const { data, error } = await supabase
    .from(table)
    .select("*")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) throw error;
  return ensureArray(data);
}

export async function createItem(table, payload) {
  const { data, error } = await supabase
    .from(table)
    .insert([{ ...payload, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateItem(table, id, payload) {
  const { data, error } = await supabase
    .from(table)
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function removeItem(table, id) {
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw error;
}

export async function uploadImage(file, folder = "general") {
  const safeName = file.name.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9._-]/g, "");
  const path = `${folder}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(storageBucket)
    .upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type || undefined });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from(storageBucket).getPublicUrl(path);
  return data.publicUrl;
}

export async function deleteImageByUrl(url) {
  if (!url || !url.includes(`/storage/v1/object/public/${storageBucket}/`)) return;
  const path = url.split(`/storage/v1/object/public/${storageBucket}/`)[1];
  if (!path) return;
  const { error } = await supabase.storage.from(storageBucket).remove([path]);
  if (error) throw error;
}

export async function ensureSeedData() {
  const site = await getSiteContent();
  if (!site?.hero_title) {
    await saveSiteContent(defaultSiteContent);
  }

  const services = await listCollection("services");
  if (!services.length) {
    const { error } = await supabase.from("services").insert(defaultServices);
    if (error) throw error;
  }

  const rates = await listCollection("rates");
  if (!rates.length) {
    const { error } = await supabase.from("rates").insert(defaultRates);
    if (error) throw error;
  }

  const gallery = await listCollection("gallery");
  if (!gallery.length) {
    const { error } = await supabase.from("gallery").insert(defaultGallery);
    if (error) throw error;
  }
}
