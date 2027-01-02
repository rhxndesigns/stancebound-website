const $ = (s) => document.querySelector(s);
const credits = $("#credits");
$("#info").addEventListener("click", () => credits.showModal());
const enter = $("#enter"),
  landing = $("#landing"),
  experience = $("#experience");
let started = false;
async function init() {
  if (started) return;
  started = true;
  landing.hidden = true;
  experience.hidden = false;
  enter.disabled = true;
  try {
    const mod = await import("./studio.js?v=nightshift1");
    await mod.startStudio();
  } catch (e) {
    console.error("Garage unavailable", e);
    $("#loadText").textContent = "3D is unavailable on this device.";
    $("#loadPct").textContent = "";
    $("#progress").hidden = true;
    $("#load p").textContent =
      "You can still see our real projects and choose a service.";
    $("#retry").hidden = false;
    $("#retry").onclick = () => location.reload();
  }
}
enter.addEventListener("click", init);
