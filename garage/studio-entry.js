const $ = (s) => document.querySelector(s);
const credits = $("#credits");
$("#info").addEventListener("click", () => credits.showModal());
const enter = $("#enter"),
  landing = $("#landing"),
  experience = $("#experience");
let started = false;
async function flat(reason = "chosen") {
  try {
    const m = await import("./flat-tour.js?v=nightshift2");
    m.openFlatTour(reason);
  } catch (e) {
    console.error("Image tour unavailable", e);
    experience.hidden = false;
    landing.hidden = true;
    $("#loadText").textContent = "The studio could not start in this browser.";
    $("#loadPct").textContent = "";
    $("#progress").hidden = true;
    $("#load p").textContent =
      "You can still see our real projects and choose a service.";
    $("#retry").hidden = false;
    $("#retry").onclick = () => location.reload();
  }
}
async function init() {
  if (started) return;
  started = true;
  landing.hidden = true;
  experience.hidden = false;
  enter.disabled = true;
  try {
    const mod = await import("./studio.js?v=nightshift2");
    await mod.startStudio();
  } catch (e) {
    console.warn("3D unavailable; showing image tour", e);
    await flat("unavailable");
  }
}
enter.addEventListener("click", init);
$("#enterFlat").addEventListener("click", () => flat());
$("#flatFallback").addEventListener("click", () => flat());
