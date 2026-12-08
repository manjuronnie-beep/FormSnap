new MutationObserver(() => {
  const mod = document.getElementById("mod");
  const mc = document.getElementById("mc");
  if (!mod.classList.contains("on")) return;
  setTimeout(() => {
    if (mc.children.length > 0) return;
    const name = document.getElementById("mt").textContent || "this lift";
    const sub = document.getElementById("ms").textContent || "";
    const parts = sub.split("•").map(s => s.trim());
    const target = (parts[0] || "target muscle").toLowerCase();
    const gear = (parts[1] || "controlled form").toLowerCase();
    mc.innerHTML = [
      `Set up with ${gear}, brace your core, and keep a neutral spine.`,
      `Perform ${name} by driving through your ${target} with full range.`,
      `Pause briefly at peak tension without snapping or locking joints.`,
      `Lower slowly (2–3 sec) under full control before the next rep.`
    ].map(t => `<li>${t}</li>`).join("");
  }, 40);
}).observe(document.getElementById("mod"), { attributes: true });
