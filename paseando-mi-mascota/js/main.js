(() => {
  const header = document.querySelector(".site-header");
  const menuButton = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  const slides = [...document.querySelectorAll(".hero-slide")];
  const dots = [...document.querySelectorAll(".slider-dot")];
  const caption = document.getElementById("slide-caption");
  const captions = [
    "Aventuras que empiezan con una correa",
    "Cuidado cercano en cada paso del camino",
    "Un paseo pensado para cada personalidad"
  ];
  let activeSlide = 0;
  let sliderTimer;
  let touchStartX = 0;

  const setCompactHeader = () => header.classList.toggle("is-compact", window.scrollY > 25);
  setCompactHeader();
  window.addEventListener("scroll", setCompactHeader, { passive: true });

  function closeMenu() {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Abrir menú");
    navLinks.classList.remove("is-open");
    document.body.classList.remove("menu-open");
  }

  menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    navLinks.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  });
  navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });

  function showSlide(index) {
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const selected = i === activeSlide;
      slide.classList.toggle("is-active", selected);
      slide.setAttribute("aria-hidden", String(!selected));
    });
    dots.forEach((dot, i) => {
      const selected = i === activeSlide;
      dot.classList.toggle("is-active", selected);
      dot.setAttribute("aria-current", String(selected));
    });
    caption.textContent = captions[activeSlide];
  }

  function startSlider() {
    window.clearInterval(sliderTimer);
    sliderTimer = window.setInterval(() => showSlide(activeSlide + 1), 6000);
  }

  document.querySelectorAll(".slider-arrow").forEach(button => button.addEventListener("click", () => {
    showSlide(activeSlide + (button.dataset.direction === "next" ? 1 : -1));
    startSlider();
  }));
  dots.forEach(dot => dot.addEventListener("click", () => { showSlide(Number(dot.dataset.go)); startSlider(); }));
  const hero = document.querySelector(".hero");
  hero.addEventListener("mouseenter", () => window.clearInterval(sliderTimer));
  hero.addEventListener("mouseleave", startSlider);
  hero.addEventListener("touchstart", event => { touchStartX = event.changedTouches[0].screenX; }, { passive: true });
  hero.addEventListener("touchend", event => {
    const distance = event.changedTouches[0].screenX - touchStartX;
    if (Math.abs(distance) > 50) showSlide(activeSlide + (distance < 0 ? 1 : -1));
    startSlider();
  }, { passive: true });
  showSlide(0);
  startSlider();

  document.querySelectorAll(".faq-item").forEach(item => {
    item.addEventListener("toggle", () => {
      if (item.open) document.querySelectorAll(".faq-item").forEach(other => { if (other !== item) other.open = false; });
    });
  });

  const canTilt = window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (canTilt) {
    document.querySelectorAll(".tilt-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 6}deg) translateY(-3px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  const API_BASE = "http://127.0.0.1:8000";
  const apiStatus = document.getElementById("api-status");
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const appointmentDate = document.getElementById("cita-fecha");
  appointmentDate.min = localToday;

  async function apiRequest(path, options = {}) {
    let response;
    try {
      response = await fetch(`${API_BASE}${path}`, options);
    } catch (_) {
      throw new Error("No se pudo conectar con la API. Inicia el servidor con: python -m uvicorn main:app --reload");
    }
    let payload = null;
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) payload = await response.json();
    if (!response.ok) throw new Error(payload?.detail || `La API respondió con error ${response.status}`);
    return payload;
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[char]);
  }

  function showStatus(message, isError = false) {
    apiStatus.textContent = message;
    apiStatus.classList.toggle("is-error", isError);
    apiStatus.classList.toggle("is-success", !isError);
  }

  const walkerForm = document.getElementById("form-paseador");
  const petForm = document.getElementById("form-mascota");
  const citaForm = document.getElementById("form-cita");
  const citaResult = document.getElementById("cita-result");
  let walkers = [];
  let pets = [];

  function resetEntityForm(kind) {
    const form = kind === "paseador" ? walkerForm : petForm;
    form.reset();
    form.elements.id.value = "";
    form.querySelector('[type="submit"]').innerHTML = `Guardar ${kind} <span>→</span>`;
    form.querySelector(`[data-cancel="${kind}"]`).hidden = true;
  }

  function renderWalkers() {
    const list = document.getElementById("lista-paseadores");
    list.innerHTML = walkers.length ? walkers.map(walker => `
      <article class="entity-row">
        <div><strong>${escapeHtml(walker.nombre)}</strong><span>${escapeHtml(walker.zona)} · ${escapeHtml(walker.telefono)} · $${Number(walker.precio).toLocaleString("es-CO")}</span></div>
        <div class="entity-row__actions"><button type="button" data-edit-walker="${walker.id}">Editar</button><button type="button" class="delete-action" data-delete-walker="${walker.id}">Eliminar</button></div>
      </article>`).join("") : '<p class="empty-state">Aún no hay paseadores registrados.</p>';
    document.getElementById("cita-paseador").innerHTML = '<option value="">Selecciona un paseador</option>' + walkers.map(walker => `<option value="${walker.id}">${escapeHtml(walker.nombre)}</option>`).join("");
  }

  function renderPets() {
    const list = document.getElementById("lista-mascotas");
    list.innerHTML = pets.length ? pets.map(pet => `
      <article class="entity-row">
        <div><strong>${escapeHtml(pet.nombre)}</strong><span>${escapeHtml(pet.raza)} · ${escapeHtml(pet.edad)} años · Dueño/a: ${escapeHtml(pet.dueno)}</span></div>
        <div class="entity-row__actions"><button type="button" data-edit-pet="${pet.id}">Editar</button><button type="button" class="delete-action" data-delete-pet="${pet.id}">Eliminar</button></div>
      </article>`).join("") : '<p class="empty-state">Aún no hay mascotas registradas.</p>';
    document.getElementById("cita-mascota").innerHTML = '<option value="">Selecciona una mascota</option>' + pets.map(pet => `<option value="${pet.id}">${escapeHtml(pet.nombre)} · ${escapeHtml(pet.dueno)}</option>`).join("");
  }

  function renderAppointments(appointments) {
    const list = document.getElementById("lista-citas");
    list.innerHTML = appointments.length ? appointments.map(appointment => `
      <article class="entity-row appointment-row">
        <div><strong>${escapeHtml(appointment.mascota)} con ${escapeHtml(appointment.paseador)}</strong><span>Dueño/a: ${escapeHtml(appointment.dueno)} · ${escapeHtml(appointment.fecha)} · Estado: ${escapeHtml(appointment.estado)}</span></div>
        <div class="entity-row__actions"><button type="button" class="delete-action" data-delete-appointment="${appointment.id}">Cancelar cita</button></div>
      </article>`).join("") : '<p class="empty-state">Todavía no hay citas agendadas.</p>';
  }

  function renderRatingOptions(appointments) {
    const select = document.getElementById("calificacion-cita");
    select.innerHTML = appointments.length
      ? '<option value="">Elige una cita realizada</option>' + appointments.map(appointment =>
          `<option value="${appointment.id}">${escapeHtml(appointment.fecha)} · ${escapeHtml(appointment.mascota)} con ${escapeHtml(appointment.paseador)}</option>`
        ).join("")
      : '<option value="">No hay citas pasadas pendientes de calificar</option>';
    select.disabled = appointments.length === 0;
    document.querySelector('#form-calificacion button[type="submit"]').disabled = appointments.length === 0;
  }

  function renderRatings(ratings) {
    const list = document.getElementById("lista-calificaciones");
    const summary = document.getElementById("rating-summary");
    if (!ratings.length) {
      list.innerHTML = '<p class="empty-state">Aún no hay calificaciones de citas realizadas.</p>';
      summary.textContent = "Aún no hay calificaciones.";
      return;
    }
    const average = ratings.reduce((total, rating) => total + Number(rating.puntuacion), 0) / ratings.length;
    summary.textContent = `★ ${average.toFixed(1)} / 5 · ${ratings.length} ${ratings.length === 1 ? "opinión" : "opiniones"}`;
    list.innerHTML = ratings.map(rating => {
      const score = Number(rating.puntuacion);
      const date = new Date(`${rating.fecha_creacion.replace(" ", "T")}Z`);
      const created = Number.isNaN(date.getTime()) ? rating.fecha_cita : date.toLocaleDateString("es-CO");
      return `<article class="review-card">
        <div class="review-card__stars" aria-label="${score} de 5 estrellas">${"★".repeat(score)}${"☆".repeat(5 - score)}</div>
        <h4>${escapeHtml(rating.dueno)} · ${escapeHtml(rating.mascota)}</h4>
        <span class="review-card__meta">Paseo con ${escapeHtml(rating.paseador)} · ${escapeHtml(created)}</span>
        ${rating.comentario ? `<p>${escapeHtml(rating.comentario)}</p>` : ""}
      </article>`;
    }).join("");
  }

  async function loadData() {
    showStatus("Conectando con la base de datos…");
    try {
      const [walkerData, petData, appointments, ratings, rateableAppointments] = await Promise.all([
        apiRequest("/paseadores"), apiRequest("/mascotas"), apiRequest("/citas"),
        apiRequest("/calificaciones"), apiRequest("/calificaciones/citas")
      ]);
      walkers = walkerData;
      pets = petData;
      renderWalkers();
      renderPets();
      renderAppointments(appointments);
      renderRatings(ratings);
      renderRatingOptions(rateableAppointments);
      showStatus("Conectado. Los cambios se guardan en paseadores.db.");
    } catch (error) {
      showStatus(error.message, true);
      document.getElementById("lista-paseadores").innerHTML = '<p class="empty-state">No se pudieron cargar los paseadores.</p>';
      document.getElementById("lista-mascotas").innerHTML = '<p class="empty-state">No se pudieron cargar las mascotas.</p>';
      document.getElementById("lista-citas").innerHTML = '<p class="empty-state">No se pudieron cargar las citas.</p>';
    }
  }

  walkerForm.addEventListener("submit", async event => {
    event.preventDefault();
    const formData = new FormData(walkerForm);
    const id = formData.get("id");
    const data = {
      nombre: String(formData.get("nombre")).trim(),
      telefono: String(formData.get("telefono")).trim(),
      zona: String(formData.get("zona")).trim(),
      precio: Number(formData.get("precio"))
    };
    try {
      await apiRequest(id ? `/paseadores/${id}` : "/paseadores", {
        method: id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
      });
      resetEntityForm("paseador");
      showStatus(id ? "Paseador actualizado." : "Paseador registrado.");
      await loadData();
    } catch (error) { showStatus(error.message, true); }
  });

  petForm.addEventListener("submit", async event => {
    event.preventDefault();
    const formData = new FormData(petForm);
    const id = formData.get("id");
    const data = {
      nombre: String(formData.get("nombre")).trim(),
      raza: String(formData.get("raza")).trim(),
      edad: Number(formData.get("edad")),
      dueno: String(formData.get("dueno")).trim()
    };
    try {
      await apiRequest(id ? `/mascotas/${id}` : "/mascotas", {
        method: id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
      });
      resetEntityForm("mascota");
      showStatus(id ? "Mascota actualizada." : "Mascota registrada.");
      await loadData();
    } catch (error) { showStatus(error.message, true); }
  });

  document.querySelectorAll("[data-cancel]").forEach(button => button.addEventListener("click", () => resetEntityForm(button.dataset.cancel)));

  document.getElementById("lista-paseadores").addEventListener("click", async event => {
    const editButton = event.target.closest("[data-edit-walker]");
    const deleteButton = event.target.closest("[data-delete-walker]");
    try {
      if (editButton) {
        const walker = await apiRequest(`/paseadores/${editButton.dataset.editWalker}`);
        Object.entries(walker).forEach(([key, value]) => { if (walkerForm.elements[key]) walkerForm.elements[key].value = value; });
        walkerForm.querySelector('[type="submit"]').innerHTML = 'Actualizar paseador <span>→</span>';
        walkerForm.querySelector('[data-cancel="paseador"]').hidden = false;
        walkerForm.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (deleteButton) {
        if (!window.confirm("¿Eliminar este paseador? Las citas relacionadas también se eliminarán.")) return;
        await apiRequest(`/paseadores/${deleteButton.dataset.deleteWalker}`, { method: "DELETE" });
        await loadData();
      }
    } catch (error) { showStatus(error.message, true); }
  });

  document.getElementById("lista-mascotas").addEventListener("click", async event => {
    const editButton = event.target.closest("[data-edit-pet]");
    const deleteButton = event.target.closest("[data-delete-pet]");
    try {
      if (editButton) {
        const pet = await apiRequest(`/mascotas/${editButton.dataset.editPet}`);
        Object.entries(pet).forEach(([key, value]) => { if (petForm.elements[key]) petForm.elements[key].value = value; });
        petForm.querySelector('[type="submit"]').innerHTML = 'Actualizar mascota <span>→</span>';
        petForm.querySelector('[data-cancel="mascota"]').hidden = false;
        petForm.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (deleteButton) {
        if (!window.confirm("¿Eliminar esta mascota? Las citas relacionadas también se eliminarán.")) return;
        await apiRequest(`/mascotas/${deleteButton.dataset.deletePet}`, { method: "DELETE" });
        await loadData();
      }
    } catch (error) { showStatus(error.message, true); }
  });

  citaForm.addEventListener("submit", async event => {
    event.preventDefault();
    const data = {
      mascota_id: Number(citaForm.elements.mascota_id.value),
      paseador_id: Number(citaForm.elements.paseador_id.value),
      fecha: citaForm.elements.fecha.value
    };
    try {
      await apiRequest("/citas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      citaForm.reset();
      citaResult.hidden = false;
      citaResult.classList.remove("is-error");
      citaResult.textContent = "Cita guardada correctamente.";
      await loadData();
    } catch (error) {
      citaResult.hidden = false;
      citaResult.classList.add("is-error");
      citaResult.textContent = error.message;
    }
  });

  const ratingForm = document.getElementById("form-calificacion");
  const ratingResult = document.getElementById("calificacion-result");
  ratingForm.addEventListener("submit", async event => {
    event.preventDefault();
    const formData = new FormData(ratingForm);
    const data = {
      cita_id: Number(formData.get("cita_id")),
      puntuacion: Number(formData.get("puntuacion")),
      comentario: String(formData.get("comentario") || "").trim()
    };
    try {
      await apiRequest("/calificaciones", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
      });
      ratingResult.hidden = false;
      ratingResult.classList.remove("is-error");
      ratingResult.textContent = "Gracias. Tu calificación quedó registrada.";
      ratingForm.reset();
      await loadData();
    } catch (error) {
      ratingResult.hidden = false;
      ratingResult.classList.add("is-error");
      ratingResult.textContent = error.message;
    }
  });

  document.getElementById("lista-citas").addEventListener("click", async event => {
    const button = event.target.closest("[data-delete-appointment]");
    if (!button) return;
    if (!window.confirm("¿Cancelar y eliminar esta cita?")) return;
    try {
      await apiRequest(`/citas/${button.dataset.deleteAppointment}`, { method: "DELETE" });
      await loadData();
    } catch (error) { showStatus(error.message, true); }
  });

  loadData();

  document.getElementById("current-year").textContent = new Date().getFullYear();
})();
