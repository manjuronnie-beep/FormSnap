const mc = document.getElementById("mc");
new MutationObserver(() => {
  if (mc.children.length > 0) return;
  const name = document.getElementById("mt").textContent || "this exercise";
  const sub = document.getElementById("ms").textContent || "";
  const [target = "target muscle", gear = "controlled form"] = sub.split("•").map(s => s.trim());
  mc.innerHTML = [
    `Set up with ${gear.toLowerCase()}, brace your core, and keep your spine neutral.`,
    `Initiate ${name} by contracting your ${target.toLowerCase()} through a full range of motion.`,
    `Pause briefly at peak tension without locking out your joints.`,
    `Lower the weight slowly (2–3 seconds) under full control before starting the next rep.`
  ].map(t => `<li>${t}</li>`).join("");
}).observe(mc, { childList: true });
