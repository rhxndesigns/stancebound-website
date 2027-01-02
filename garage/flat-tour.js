import { areas } from "./tour-data.js?v=nightshift2";
const $ = (s) => document.querySelector(s),
  labels = {
    front: "Front three-quarter",
    side: "Side profile",
    rear: "Rear three-quarter",
    driver: "Driver’s position",
    cabin: "Interior seats",
    engine: "Illustrative engine bay",
    boot: "Boot and load area",
    paint: "Paintwork inspection",
    wheel: "Wheel and tyre detail",
    lamp: "Headlight lens detail",
    wash: "Exterior wash area",
  };
let ready = false,
  step = 0;
const photos = {
  wash: "rear",
  front: "front",
  side: "side",
  rear: "rear",
  driver: "driver",
  cabin: "cabin",
  engine: "engine",
  boot: "boot",
  paint: "paint",
  wheel: "wheel",
  lamp: "lamp",
};
export function openFlatTour(reason) {
  document.querySelector("#landing").hidden = true;
  document.querySelector("#experience").hidden = true;
  $("#flatTour").hidden = false;
  window.dispatchEvent(new Event("garage:flat"));
  $("#flatReason").textContent =
    reason === "unavailable"
      ? "Your browser could not start 3D. Explore the same model and services using the lightweight image tour."
      : "Explore still images from the interactive model, with no 3D graphics required.";
  if (ready) return;
  ready = true;
  const image = $("#flatImage");
  let view = "front";
  function show(key) {
    view = key;
    image.src = "./models/flat-" + photos[key] + ".webp";
    image.alt = "Illustrative GT-R model: " + labels[key];
    $("#flatCaption").textContent = labels[key];
    for (const button of document.querySelectorAll("[data-flat-view]"))
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.flatView === key),
      );
  }
  function select(i, showImage = true) {
    step = (i + areas.length) % areas.length;
    const a = areas[step];
    $("#flatStep").textContent = a.category;
    $("#flatNum").textContent = `${step + 1} of ${areas.length}`;
    $("#flatTitle").textContent = a.title;
    $("#flatDescription").textContent = a.description;
    $("#flatSteps").replaceChildren(
      ...a.steps.map((t) => {
        const li = document.createElement("li");
        li.textContent = t;
        return li;
      }),
    );
    $("#flatNote").textContent = a.note;
    $("#flatLink").href = a.href;
    if (showImage) show(a.view);
  }
  for (const b of document.querySelectorAll("[data-flat-view]"))
    b.addEventListener("click", () => show(b.dataset.flatView));
  $("#flatShow").addEventListener("click", () => show(areas[step].view));
  $("#flatNext").addEventListener("click", () => select(step + 1));
  $("#flatPrev").addEventListener("click", () => select(step - 1));
  $("#flatRetry").addEventListener("click", () => location.reload());
  show("front");
  select(0, false);
}
