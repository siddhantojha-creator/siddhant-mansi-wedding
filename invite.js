"use strict";

const venues = {
  kanpur: {
    city: "Kanpur, Uttar Pradesh",
    name: "Pavani Villa",
    address: "Kazi Khera, Lal Bangla, Kanpur 208007",
  },
  phagwara: {
    city: "Phagwara, Punjab",
    name: "Maharaja Palace",
    address: "Banga Road, opposite Vishwakarma Mandir, Phagwara",
    placeId: "ChIJv0NcYKT0GjkR-UZu62zvJhs",
  },
  reception: {
    city: "Kanpur, Uttar Pradesh",
    name: "The Anantya Resort",
    address: "169–170 Kanpur–Prayagraj Highway, Chakeri Ward, Rooma, Kanpur 209402",
  },
};

const events = [
  { id: "sundarkand", name: "Sundarkand", day: "01", starts: "2026-12-01T17:00:00+05:30", time: "5:00 PM", venue: "kanpur", note: "Join the Ojha family for a Sundarkand recitation and offer your blessings as the wedding celebrations begin.", invitation: "sundarkand.html" },
  { id: "haldi", name: "Haldi", day: "07", starts: "2026-12-07T17:00:00+05:30", time: "5:00 PM", venue: "kanpur", note: "Join the family for the Haldi ceremony in Kanpur." },
  { id: "mehendi", name: "Mehendi", day: "07", starts: "2026-12-07T20:00:00+05:30", time: "8:00 PM", venue: "kanpur", note: "Spend the evening with us for Mehendi." },
  { id: "baraat", name: "Baraat departure", day: "08", starts: "2026-12-08T17:00:00+05:30", time: "5:00 PM", venue: "kanpur", note: "The bus departs from Pavani Villa in Kanpur for Maharaja Palace in Phagwara." },
  { id: "wedding", name: "Wedding ceremony", day: "09", starts: "2026-12-09T20:00:00+05:30", time: "8:00 PM", venue: "phagwara", note: "Join us for the wedding ceremony and bless the couple as they begin their married life." },
  { id: "reception", name: "Reception & dinner", day: "12", starts: "2026-12-12T19:00:00+05:30", time: "7:00 PM", venue: "reception", note: "Celebrate with us over dinner at The Anantya Resort in Kanpur." },
];

const select = (id) => document.getElementById(id);
const waNumber = "917007710172";
const mapUrl = (venue) => {
  const params = new URLSearchParams({
    api: "1",
    destination: `${venue.name}, ${venue.address}`,
  });
  if (venue.placeId) params.set("destination_place_id", venue.placeId);
  return `https://www.google.com/maps/dir/?${params}`;
};

const icsEscape = (text) => text.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
const icsDate = (date) => new Date(date).toISOString().replace(/[-:]|\.\d{3}/g, "");

function foldCalendarLine(line) {
  const encoder = new TextEncoder();
  let folded = "";
  let bytes = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (bytes + size > 75) {
      folded += "\r\n ";
      bytes = 1;
    }
    folded += character;
    bytes += size;
  }
  return folded;
}

function calendarHref(event, venue) {
  const calendar = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Siddhant and Mansi//Wedding invitation//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${event.id}-2026@siddhant-mansi-wedding`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(event.starts)}`,
    `SUMMARY:${icsEscape(event.name + " · Siddhant & Mansi")}`,
    `DESCRIPTION:${icsEscape(event.note)}`,
    ...(venue ? [`LOCATION:${icsEscape(venue.name + ", " + venue.address)}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].map(foldCalendarLine).join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(calendar)}`;
}

function mountProgramme() {
  for (const event of events) {
    const venue = venues[event.venue];
    const card = document.createElement("details");
    card.className = "event";
    card.id = event.id;
    card.open = event.id === "wedding";
    card.innerHTML = `
      <summary><span class="event-day">${event.day} Dec</span><span class="event-name"></span>
        <time class="event-time" datetime="${event.starts}">${event.time}</time><span class="event-toggle" aria-hidden="true"></span></summary>
      <div class="event-info"><p class="note"></p><p class="place"></p>
        <div class="event-links"><a class="directions" target="_blank" rel="noopener noreferrer">Get directions ↗</a>
        <a class="calendar" download="${event.id}.ics">Add to calendar ↓</a></div></div>`;
    card.querySelector(".event-name").textContent = event.name;
    card.querySelector(".note").textContent = event.note;
    card.querySelector(".place").textContent = `${venue.name} · ${venue.address}`;
    card.querySelector(".directions").href = mapUrl(venue);
    card.querySelector(".calendar").href = calendarHref(event, venue);
    if (event.invitation) {
      const link = document.createElement("a");
      link.href = event.invitation;
      link.textContent = "View Sundarkand invitation ↗";
      card.querySelector(".event-links").append(link);
    }
    select("schedule").append(card);
  }
  for (const venue of Object.values(venues)) {
    const card = document.createElement("article");
    card.className = "venue-card";
    card.innerHTML = '<p class="eyebrow"></p><h3></h3><p class="address"></p><a class="text-link" target="_blank" rel="noopener noreferrer">Open directions ↗</a>';
    card.querySelector(".eyebrow").textContent = venue.city;
    card.querySelector("h3").textContent = venue.name;
    card.querySelector(".address").textContent = venue.address;
    card.querySelector("a").href = mapUrl(venue);
    select("venue-list").append(card);
  }
}

function mountRsvp() {
  const form = select("rsvp-form");
  const reply = select("reply");
  const guests = select("guests");
  const eventField = select("rsvp-events");
  const status = select("rsvp-status");
  for (const event of events) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.name = "event";
    input.value = event.name;
    label.append(input, event.name);
    select("checklist").append(label);
  }
  const updateForm = () => {
    const accepting = reply.value === "yes";
    eventField.hidden = !accepting;
    eventField.disabled = !accepting;
    select("guest-field").hidden = !accepting;
    guests.disabled = !accepting;
    status.textContent = "";
  };
  reply.addEventListener("change", updateForm);
  updateForm();
  form.hidden = false;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = data.get("guestName").trim();
    const attending = data.get("reply") === "yes";
    const selectedEvents = data.getAll("event");
    if (!name) {
      status.textContent = "Please enter your name.";
      select("guest-name").focus();
      return;
    }
    if (attending && selectedEvents.length === 0) {
      status.textContent = "Select at least one event.";
      eventField.querySelector("input").focus();
      return;
    }
    const message = attending
      ? `Hi Siddhant, this is ${name}. Thank you for the invitation! I’d love to join the celebrations.\nNumber of guests (including me): ${data.get("guests")}\nEvents: ${selectedEvents.join(", ")}`
      : `Hi Siddhant, this is ${name}. Thank you for the invitation. I’m sorry I won’t be able to attend. Wishing you and Mansi a wonderful celebration!`;
    location.href = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
  });
}

function mountCover(startMusic) {
  const cover = select("cover");
  const mainContent = document.querySelectorAll("body > .skip, body > header, body > main, body > footer, body > .music");
  if (location.hash) return;
  try {
    if (sessionStorage.getItem("wedding-opened")) return;
  } catch {}
  const dismiss = () => {
    cover.classList.add("opening");
    cover.inert = true;
    document.body.style.overflow = "";
    mainContent.forEach((element) => { element.inert = false; });
    select("open-invite").focus({ preventScroll: true });
    try { sessionStorage.setItem("wedding-opened", "yes"); } catch {}
  };
  mainContent.forEach((element) => { element.inert = true; });
  cover.hidden = false;
  document.body.style.overflow = "hidden";
  select("break-seal").addEventListener("click", async () => {
    dismiss();
    await Promise.allSettled(cover.getAnimations().map((animation) => animation.finished));
    startMusic();
  });
  select("skip-cover").addEventListener("click", dismiss);
  cover.addEventListener("keydown", (event) => {
    if (event.key === "Escape") dismiss();
  });
  select("break-seal").focus({ preventScroll: true });
}

function mountInvitation() {
  const dialog = select("reveal");
  select("open-invite").hidden = false;
  select("open-invite").addEventListener("click", () => dialog.showModal());
  select("close-invite").addEventListener("click", () => dialog.close());
  select("reveal-programme").addEventListener("click", () => dialog.close());
  const dateReveal = select("date-reveal");
  dateReveal.hidden = false;
  dateReveal.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      button.textContent = button.dataset.date;
      button.setAttribute("aria-label", button.dataset.date);
      button.setAttribute("aria-pressed", "true");
    }, { once: true });
  });
}

function mountCountdown() {
  const start = Date.parse(events.find((event) => event.id === "wedding").starts);
  const tick = () => {
    const seconds = Math.max(0, Math.ceil((start - Date.now()) / 1000));
    select("clock").hidden = seconds === 0;
    select("countdown-done").hidden = seconds > 0;
    if (seconds === 0) {
      if (Date.now() >= Date.parse("2026-12-10T00:00:00+05:30")) {
        select("countdown-done").textContent = "Thank you for celebrating with us.";
      }
      return;
    }
    select("days").textContent = Math.floor(seconds / 86400);
    select("hours").textContent = String(Math.floor(seconds / 3600) % 24).padStart(2, "0");
    select("minutes").textContent = String(Math.floor(seconds / 60) % 60).padStart(2, "0");
    select("seconds").textContent = String(seconds % 60).padStart(2, "0");
  };
  tick();
  setInterval(tick, 1000);
}

function mountMusic() {
  const control = select("music");
  const panel = select("soundtrack");
  const video = select("music-video");
  const label = select("music-label");

  const start = () => {
    if (!panel.hidden) return;
    panel.hidden = false;
    control.setAttribute("aria-expanded", "true");
    label.textContent = "Stop music";

    const player = document.createElement("iframe");
    player.title = "Judi Jodi from Ramayana, official music video";
    player.allow = "autoplay; encrypted-media; picture-in-picture";
    player.allowFullscreen = true;
    player.referrerPolicy = "strict-origin-when-cross-origin";
    player.src = "https://www.youtube-nocookie.com/embed/2V9bmrLSM5Y?autoplay=1&playsinline=1";
    video.append(player);
  };

  const stop = () => {
    video.replaceChildren();
    panel.hidden = true;
    control.setAttribute("aria-expanded", "false");
    label.textContent = "Play music";
  };

  control.hidden = false;
  control.addEventListener("click", () => {
    if (panel.hidden) start();
    else stop();
  });
  select("close-music").addEventListener("click", () => {
    stop();
    control.focus();
  });
  return start;
}

function mountShare() {
  const share = select("share");
  const status = select("share-status");
  if (!["http:", "https:"].includes(location.protocol)) return;
  share.hidden = false;
  share.addEventListener("click", async () => {
    const url = new URL(location.href);
    url.hash = "";
    try {
      if (navigator.share) {
        await navigator.share({ title: "Siddhant & Mansi’s wedding", url: url.href });
      } else {
        await navigator.clipboard.writeText(url.href);
        status.textContent = "Invitation link copied.";
      }
    } catch (error) {
      if (error.name !== "AbortError") status.textContent = "Copy the invitation link from your address bar.";
    }
  });
}

if (select("schedule")) {
  mountProgramme();
  mountRsvp();
  mountInvitation();
  mountCountdown();
  const startMusic = mountMusic();
  mountShare();
  mountCover(startMusic);
  const event = events.find(({ id }) => location.hash === `#${id}`);
  if (event) select(event.id).open = true;
} else if (select("sundarkand-calendar")) {
  const event = events.find(({ id }) => id === "sundarkand");
  const venue = venues[event.venue];
  select("sundarkand-calendar").href = calendarHref(event, venue);
  select("sundarkand-calendar").hidden = false;
  select("sundarkand-directions").href = mapUrl(venue);
  select("sundarkand-directions").hidden = false;
}
