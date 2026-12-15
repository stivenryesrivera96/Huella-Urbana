const urlApi = "http://127.0.0.1:8000";

let paseadorEditar = null;
let mascotaEditar = null;

async function solicitar(ruta, opciones = {}) {
    const respuesta = await fetch(urlApi + ruta, opciones);
    if (!respuesta.ok) {
        let error = {};
        try { error = await respuesta.json(); } catch (_) {}
        throw new Error(error.detail || "No se pudo completar la solicitud");
    }
    return respuesta.status === 204 ? null : respuesta.json();
}

function datosPaseador() {
    return {
        nombre: document.getElementById("paseadorNombre").value,
        telefono: document.getElementById("paseadorTelefono").value,
        zona: document.getElementById("paseadorZona").value,
        precio: Number(document.getElementById("paseadorPrecio").value)
    };
}

function datosMascota() {
    return {
        nombre: document.getElementById("mascotaNombre").value,
        raza: document.getElementById("mascotaRaza").value,
        edad: Number(document.getElementById("mascotaEdad").value),
        dueno: document.getElementById("mascotaDueno").value
    };
}

async function consultarPaseadores() {
    const paseadores = await solicitar("/paseadores");
    document.getElementById("paseadores").innerHTML = paseadores.map(p => `
        <article class="tarjeta">
            <p>${p.nombre}</p><p>${p.zona}</p><p>${p.telefono}</p><p>${p.precio}</p>
            <button type="button" data-accion="editar" data-id="${p.id}">Editar</button>
            <button type="button" data-accion="borrar" data-id="${p.id}">Borrar</button>
        </article>`).join("");
    document.getElementById("citaPaseador").innerHTML = '<option value="">Paseador</option>' +
        paseadores.map(p => `<option value="${p.id}">${p.nombre}</option>`).join("");
}

async function guardarPaseador() {
    await solicitar(paseadorEditar ? `/paseadores/${paseadorEditar}` : "/paseadores", {
        method: paseadorEditar ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(datosPaseador())
    });
    document.getElementById("formPaseador").reset();
    document.getElementById("btnPaseador").textContent = "Guardar";
    paseadorEditar = null;
    await cargarTodo();
}

async function consultarMascotas() {
    const mascotas = await solicitar("/mascotas");
    document.getElementById("mascotas").innerHTML = mascotas.map(m => `
        <article class="tarjeta">
            <p>${m.nombre}</p><p>${m.raza}</p><p>${m.edad}</p><p>${m.dueno}</p>
            <button type="button" data-accion="editar" data-id="${m.id}">Editar</button>
            <button type="button" data-accion="borrar" data-id="${m.id}">Borrar</button>
        </article>`).join("");
    document.getElementById("citaMascota").innerHTML = '<option value="">Mascota</option>' +
        mascotas.map(m => `<option value="${m.id}">${m.nombre}</option>`).join("");
}

async function guardarMascota() {
    await solicitar(mascotaEditar ? `/mascotas/${mascotaEditar}` : "/mascotas", {
        method: mascotaEditar ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(datosMascota())
    });
    document.getElementById("formMascota").reset();
    document.getElementById("btnMascota").textContent = "Guardar";
    mascotaEditar = null;
    await cargarTodo();
}

async function consultarCitas() {
    const citas = await solicitar("/citas");
    document.getElementById("citas").innerHTML = citas.map(c => `
        <article class="tarjeta"><p>Mascota: ${c.mascota}</p><p>Dueño: ${c.dueno}</p>
        <p>Paseador: ${c.paseador}</p><p>Fecha: ${c.fecha}</p><p>Estado: ${c.estado}</p></article>`).join("");
}

async function cargarTodo() {
    try {
        await Promise.all([consultarPaseadores(), consultarMascotas()]);
        await consultarCitas();
    } catch (error) {
        alert(error.message || "No se pudo conectar a la API");
    }
}

document.getElementById("formPaseador").addEventListener("submit", async evento => {
    evento.preventDefault();
    try { await guardarPaseador(); } catch (error) { alert(error.message); }
});
document.getElementById("paseadores").addEventListener("click", async evento => {
    const { accion, id } = evento.target.dataset;
    if (!accion || !id) return;
    try {
        if (accion === "editar") {
            const p = await solicitar(`/paseadores/${id}`);
            document.getElementById("paseadorNombre").value = p.nombre;
            document.getElementById("paseadorTelefono").value = p.telefono;
            document.getElementById("paseadorZona").value = p.zona;
            document.getElementById("paseadorPrecio").value = p.precio;
            document.getElementById("btnPaseador").textContent = "Actualizar";
            paseadorEditar = id;
        } else if (accion === "borrar") {
            await solicitar(`/paseadores/${id}`, { method: "DELETE" });
            await cargarTodo();
        }
    } catch (error) { alert(error.message); }
});

document.getElementById("formMascota").addEventListener("submit", async evento => {
    evento.preventDefault();
    try { await guardarMascota(); } catch (error) { alert(error.message); }
});
document.getElementById("mascotas").addEventListener("click", async evento => {
    const { accion, id } = evento.target.dataset;
    if (!accion || !id) return;
    try {
        if (accion === "editar") {
            const m = await solicitar(`/mascotas/${id}`);
            document.getElementById("mascotaNombre").value = m.nombre;
            document.getElementById("mascotaRaza").value = m.raza;
            document.getElementById("mascotaEdad").value = m.edad;
            document.getElementById("mascotaDueno").value = m.dueno;
            document.getElementById("btnMascota").textContent = "Actualizar";
            mascotaEditar = id;
        } else if (accion === "borrar") {
            await solicitar(`/mascotas/${id}`, { method: "DELETE" });
            await cargarTodo();
        }
    } catch (error) { alert(error.message); }
});

document.getElementById("formCita").addEventListener("submit", async evento => {
    evento.preventDefault();
    const datos = {
        mascota_id: Number(document.getElementById("citaMascota").value),
        paseador_id: Number(document.getElementById("citaPaseador").value),
        fecha: document.getElementById("citaFecha").value
    };
    try {
        await solicitar("/citas", {
            method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos)
        });
        document.getElementById("formCita").reset();
        await consultarCitas();
    } catch (error) { alert(error.message); }
});

cargarTodo();
