"use strict";
const menu = {
  Antipasti: [
    ["Burrata & pomodori", "Creamy burrata, heritage tomatoes, basil, extra virgin olive oil.", 13, "V"],
    ["Bruschetta al pomodoro", "Grilled sourdough, marinated tomatoes, garlic and fresh basil.", 9, "VG"],
    ["Carpaccio di manzo", "Beef carpaccio, rocket, shaved Parmigiano and lemon.", 16, ""],
    ["Focaccia della casa", "Warm house focaccia, rosemary, sea salt and olive oil.", 7, "VG"]
  ],
  Pasta: [
    ["Tagliatelle al ragù", "Handmade tagliatelle, slow-braised beef ragù and Parmigiano.", 22, ""],
    ["Ravioli ricotta e spinaci", "Fresh ravioli filled with ricotta and spinach, sage butter.", 19, "V"],
    ["Spaghetti alle vongole", "Spaghetti, clams, garlic, white wine and parsley.", 24, ""],
    ["Pappardelle ai funghi", "Wide ribbons of pasta, woodland mushrooms and thyme.", 20, "V"]
  ],
  Secondi: [
    ["Pollo alla cacciatora", "Free-range chicken, tomato, olives and seasonal vegetables.", 25, ""],
    ["Branzino al forno", "Oven-roasted sea bass, lemon, herbs and potatoes.", 29, ""],
    ["Melanzane alla parmigiana", "Baked aubergine, tomato, mozzarella and basil.", 19, "V"],
    ["Tagliata di manzo", "Grilled sliced steak, rocket, Parmigiano and balsamic.", 32, ""]
  ],
  Dolci: [
    ["Tiramisù della casa", "Espresso-soaked savoiardi, mascarpone and cocoa.", 9, "V"],
    ["Panna cotta", "Silky vanilla cream and seasonal berry compote.", 8, ""],
    ["Torta al limone", "Lemon tart with light mascarpone cream.", 8, "V"],
    ["Affogato", "Vanilla gelato with a shot of hot Italian espresso.", 7, "V"]
  ]
};

const html = (tag, cls, value) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (value !== undefined) node.textContent = value;
  return node;
};
const createDish = ([name, description, price, diet]) => {
  const dish = html("article", "dish");
  const heading = html("h3", "", name);
  if (diet) heading.append(html("span", "diet", diet));
  dish.append(heading, html("span", "price", "€" + price), html("p", "dish-description", description));
  return dish;
};
const tabs = Array.from(document.querySelectorAll("[data-category]"));
const dishes = document.querySelector("#dishes");
function selectCategory(category) {
  const selected = tabs.find(tab => tab.dataset.category === category);
  if (!selected) return;
  tabs.forEach(tab => {
    const active = tab === selected;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  dishes.setAttribute("aria-labelledby", selected.id);
  dishes.replaceChildren(...menu[category].map(createDish));
}
tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectCategory(tab.dataset.category));
  tab.addEventListener("keydown", event => {
    const moves = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 };
    if (moves[event.key] === undefined) return;
    event.preventDefault();
    const next = tabs[moves[event.key]];
    selectCategory(next.dataset.category);
    next.focus();
  });
});
selectCategory("Antipasti");

const printSheet = document.querySelector("#print-sheet");
document.querySelector("#print-menu").addEventListener("click", () => {
  const head = html("h1", "", "bellavita — Italian Table");
  const sections = Object.entries(menu).map(([category, items]) => {
    const section = html("section");
    section.append(html("h2", "", category), ...items.map(createDish));
    return section;
  });
  printSheet.replaceChildren(head, ...sections, html("p", "", "V Vegetarian · VG Vegan • Prices in EUR • Portfolio concept"));
  window.print();
});

const mobileToggle = document.querySelector(".mobile-menu");
const nav = document.querySelector("#nav");
function closeNav() {
  nav.classList.remove("open");
  mobileToggle.setAttribute("aria-expanded", "false");
  mobileToggle.setAttribute("aria-label", "Open menu");
}
mobileToggle.addEventListener("click", () => {
  const opening = !nav.classList.contains("open");
  nav.classList.toggle("open", opening);
  mobileToggle.setAttribute("aria-expanded", String(opening));
  mobileToggle.setAttribute("aria-label", opening ? "Close menu" : "Open menu");
});
nav.addEventListener("click", event => { if (event.target.closest("a")) closeNav(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeNav(); });

const dialog = document.querySelector("#booking");
const form = document.querySelector("#booking-form");
const date = document.querySelector("#booking-date");
const guests = document.querySelector("#guests");
const slots = document.querySelector("#time-slots");
const error = document.querySelector("#form-error");
const notice = document.querySelector("#date-notice");
const submit = document.querySelector("#submit-booking");
const formView = document.querySelector("#booking-form-view");
const successView = document.querySelector("#booking-success");
const localISO = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
const parseDate = value => new Date(value + "T12:00:00");
const nextOpen = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  while (d.getDay() === 1) d.setDate(d.getDate() + 1);
  return localISO(d);
};
const times = ["12:00","12:30","13:00","13:30","14:00","18:00","18:30","19:00","19:30","20:00","20:30","21:00"];
let selectedTime = "";
let lastTrigger;
function timeOptions() {
  selectedTime = "";
  slots.replaceChildren();
  error.textContent = "";
  notice.textContent = "";
  const today = localISO(new Date());
  if (!date.value || date.value < today || date.value > date.max) {
    notice.textContent = "Please choose a valid date within the next three months.";
    submit.disabled = true;
    return;
  }
  if (parseDate(date.value).getDay() === 1) {
    notice.textContent = "We are closed on Mondays. Please choose another date.";
    submit.disabled = true;
    return;
  }
  const now = new Date();
  const available = times.filter(t => date.value !== today || Number(t.replace(":", "")) > Number(String(now.getHours()).padStart(2,"0") + String(now.getMinutes()).padStart(2,"0")));
  if (!available.length) {
    notice.textContent = "There are no times left today. Choose another date.";
    submit.disabled = true;
    return;
  }
  submit.disabled = false;
  available.forEach(time => {
    const button = html("button", "", time);
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      selectedTime = time;
      Array.from(slots.children).forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      error.textContent = "";
    });
    slots.append(button);
  });
}
function openBooking(trigger) {
  lastTrigger = trigger;
  closeNav();
  form.reset();
  formView.hidden = false;
  successView.hidden = true;
  dialog.setAttribute("aria-labelledby", "booking-title");
  const latest = new Date();
  latest.setDate(latest.getDate() + 90);
  date.min = localISO(new Date());
  date.max = localISO(latest);
  date.value = nextOpen();
  timeOptions();
  dialog.showModal();
  date.focus();
}
document.querySelectorAll("[data-book]").forEach(button => button.addEventListener("click", () => openBooking(button)));
document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());
document.querySelector("#done").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener("close", () => { if (lastTrigger) lastTrigger.focus(); });
date.addEventListener("change", timeOptions);
guests.addEventListener("change", () => { error.textContent = ""; });
form.addEventListener("submit", event => {
  event.preventDefault();
  if (!form.checkValidity()) { form.reportValidity(); return; }
  if (submit.disabled || !selectedTime) {
    error.textContent = "Please select an available time.";
    return;
  }
  const name = document.querySelector("#guest-name").value.trim();
  if (!name) {
    error.textContent = "Please enter your name.";
    return;
  }
  const friendly = parseDate(date.value).toLocaleDateString("en-GB", {weekday:"long", day:"numeric", month:"long", year:"numeric"});
  document.querySelector("#success-copy").textContent = "Thank you, " + name + ". Your demo reservation has been created.";
  const details = [["Date",friendly],["Time",selectedTime],["Guests",guests.value],["Reference","BV-" + Math.random().toString(36).slice(2,8).toUpperCase()]];
  const detailList = document.querySelector("#reservation-details");
  detailList.replaceChildren(...details.map(([label, value]) => {
    const item = html("div");
    item.append(html("dt", "", label),html("dd", "", value));
    return item;
  }));
  formView.hidden = true;
  successView.hidden = false;
  dialog.setAttribute("aria-labelledby", "booking-success-title");
  document.querySelector("#done").focus();
});

const gallery = document.querySelector("#gallery");
const pictures = [
  ["assets/hero.webp", "The Bellavita dining room", "The dining room"],
  ["assets/table.webp", "A table set with fresh bread and linen", "At our table"],
  ["assets/food.webp", "Handmade tagliatelle with slow-cooked ragù", "From the kitchen"]
];
let pictureIndex = 0;
let galleryTrigger;
function showPicture(index) {
  pictureIndex = (index + pictures.length) % pictures.length;
  const [src, alt, caption] = pictures[pictureIndex];
  const image = document.querySelector("#gallery-image");
  image.src = src;
  image.alt = alt;
  document.querySelector("#gallery-caption").textContent = caption;
}
document.querySelectorAll("[data-gallery]").forEach(button => button.addEventListener("click", () => {
  galleryTrigger = button;
  closeNav();
  showPicture(0);
  gallery.showModal();
  document.querySelector("#close-gallery").focus();
}));
document.querySelector("#gallery-prev").addEventListener("click", () => showPicture(pictureIndex - 1));
document.querySelector("#gallery-next").addEventListener("click", () => showPicture(pictureIndex + 1));
document.querySelector("#close-gallery").addEventListener("click", () => gallery.close());
gallery.addEventListener("click", event => { if (event.target === gallery) gallery.close(); });
gallery.addEventListener("keydown", event => {
  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    event.preventDefault();
    showPicture(pictureIndex + (event.key === "ArrowRight" ? 1 : -1));
  }
});
gallery.addEventListener("close", () => { if (galleryTrigger) galleryTrigger.focus(); });
