window.addEventListener("load", init);

var API_URL = "https://fi.jcaguilar.dev/v1/escuela/persona";
var btnAdd, btnSave, btnCancel;
var selectedRow = null;

function init() {
    btnAdd = document.querySelector("#btn-add");
    btnSave = document.querySelector("#btn-save");
    btnCancel = document.querySelector("#btn-cancel");

    btnAdd.addEventListener("click", add);
    btnSave.addEventListener("click", saveEdit);
    btnCancel.addEventListener("click", limpiarFormulario);

    loadFromServer();
}

function loadFromServer() {
    fetch(API_URL)
        .then((res) => res.json())
        .then((datos) => {
            var table = document.querySelector("table tbody");
            table.innerHTML = "";

            datos.forEach((p) => {
                var persona = {
                    id: p.id,
                    nombre: p.nombre,
                    apellido: p.apellido,
                    sexo: p.sexo,
                    fh_nac: p.fh_nac ? p.fh_nac.substring(0, 10) : "",
                    rol: p.rol || "Sin rol",
                };
                agregarFila(persona);
            });
        })
        .catch((error) => {
            console.log("Error al cargar datos:", error);
        });
}

function add(evt) {
    evt.preventDefault();

    var nombre = document.querySelector("#A1").value.trim();
    var apellido = document.querySelector("#A2").value.trim();
    var sexo = document.querySelector("input[name=sexo]:checked").value;
    var fh_nac = document.querySelector("#fecha").value;
    var id_rol = document.querySelector("#id_rol").value;

    if (!nombre || !apellido || !fh_nac) {
        alert("Completa todos los campos.");
        return;
    }

    var persona = {
        nombre: nombre,
        apellido: apellido,
        sexo: sexo,
        fh_nac: fh_nac,
        id_rol: parseInt(id_rol),
    };

    fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(persona),
    })
        .then((res) => {
            if (!res.ok) throw new Error("Error al agregar.");
            return res.json();
        })
        .then(() => {
            alert("Persona agregada correctamente.");
            limpiarFormulario();
            loadFromServer();
        })
        .catch((err) => {
            console.log("Error:", err);
            alert("No se pudo agregar.");
        });
}

function saveEdit(evt) {
    evt.preventDefault();

    if (selectedRow == null) {
        alert("Selecciona una fila para editar.");
        return;
    }

    var id = selectedRow.cells[0].innerText;
    var nombre = document.querySelector("#A1").value.trim();
    var apellido = document.querySelector("#A2").value.trim();
    var sexo = document.querySelector("input[name=sexo]:checked").value;
    var fh_nac = document.querySelector("#fecha").value;
    var id_rol = document.querySelector("#id_rol").value;

    var persona = {
        nombre: nombre,
        apellido: apellido,
        sexo: sexo,
        fh_nac: fh_nac,
        id_rol: parseInt(id_rol),
    };

    fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(persona),
    })
        .then((res) => {
            if (!res.ok) throw new Error("Error al actualizar :(.");
            return res.json();
        })
        .then(() => {
            alert("Registro actualizado :D.");
            limpiarFormulario();
            selectedRow = null;
            loadFromServer();
        })
        .catch((err) => {
            console.log("Error al actualizar:", err);
            alert("No se pudo actualizar.");
        });
}

function deleteRow(boton) {
    var fila = boton.parentElement.parentElement;

    var id = parseInt(fila.cells[0].innerText);
    var nombre = fila.cells[1].innerText;
    var apellido = fila.cells[2].innerText;
    var sexo = fila.cells[3].innerText;
    var fh_nac = fila.cells[4].innerText;
    var rolTexto = fila.cells[5].innerText;

    var rol = 1;
    if (rolTexto.toLowerCase().includes("prof")) rol = 2;
    else if (rolTexto.toLowerCase().includes("admin")) rol = 3;
    else if (rolTexto.toLowerCase().includes("otro")) rol = 4;

    if (!confirm(`¿Deseas eliminar a ${nombre} ${apellido}?`)) return;

    var persona = {
        id_persona: id,
        nombre: nombre,
        apellido: apellido,
        sexo: sexo,
        fh_nac: fh_nac,
        id_rol: rol,
    };

    fetch(API_URL, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(persona),
    })
        .then((res) => {
            if (!res.ok) throw new Error("Error al eliminar en el servidor.");
            alert("Registro eliminado correctamente.");
            fila.remove();
        })
        .catch((err) => {
            console.error("Error al eliminar:", err);
            alert("No se pudo eliminar.");
        });
}

function agregarFila(persona) {
    var table = document.querySelector("table tbody");
    var fila = document.createElement("tr");

    fila.innerHTML =
        "<td>" +
        persona.id +
        "</td>" +
        "<td>" +
        persona.nombre +
        "</td>" +
        "<td>" +
        persona.apellido +
        "</td>" +
        "<td>" +
        persona.sexo +
        "</td>" +
        "<td>" +
        persona.fh_nac +
        "</td>" +
        "<td>" +
        persona.rol +
        "</td>" +
        "<td>" +
        '<button type="button" class="btn btn-warning btn-sm" onclick="editRow(this)">Editar</button> ' +
        '<button type="button" class="btn btn-danger btn-sm" onclick="deleteRow(this)">Eliminar</button>' +
        "</td>";

    table.appendChild(fila);
}

function editRow(boton) {
    selectedRow = boton.parentElement.parentElement;

    document.querySelector("#A1").value = selectedRow.cells[1].innerText;
    document.querySelector("#A2").value = selectedRow.cells[2].innerText;
    document.querySelector("#fecha").value = selectedRow.cells[4].innerText;

    var sexo = selectedRow.cells[3].innerText;
    if (sexo === "H" || sexo === "h")
        document.querySelector("#RADI_H").checked = true;
    else if (sexo === "M" || sexo === "m")
        document.querySelector("#RADI_M").checked = true;
    else document.querySelector("#RADI_O").checked = true;

    var rolTexto = selectedRow.cells[5].innerText.toLowerCase();
    var select = document.querySelector("#id_rol");
    if (rolTexto.includes("prof")) select.value = "2";
    else if (rolTexto.includes("admin")) select.value = "3";
    else if (rolTexto.includes("otro")) select.value = "4";
    else select.value = "1";
}

function limpiarFormulario() {
    document.querySelector("#A1").value = "";
    document.querySelector("#A2").value = "";
    document.querySelector("#fecha").value = "";
    document.querySelector("#id_rol").value = "1";
    document.querySelector("#RADI_H").checked = true;
    selectedRow = null;
}
