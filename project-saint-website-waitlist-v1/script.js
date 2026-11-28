const form = document.getElementById("waitlistForm");

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const note = document.getElementById("formNote");
    const emailEl = document.getElementById("email");
    const email = (emailEl?.value || "").trim();

    if (!email) return;

    // UI: loading state
    const btn = form.querySelector('button[type="submit"]');
    const originalBtnText = btn?.textContent;
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Submitting…";
    }
    if (note) note.textContent = "";

    try {
      const res = await fetch("/.netlify/functions/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.ok) {
        if (note) note.textContent = data.message || "You're on the list.";
        form.reset();
      } else {
        if (note) note.textContent = data.message || "Something went wrong. Try again.";
      }
    } catch (err) {
      if (note) note.textContent = "Network error. Please try again.";
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = originalBtnText || "Notify Me";
      }
    }
  });
}
