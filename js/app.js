//conexión de appscript con codigo
const URL_API =
  "https://script.google.com/macros/s/AKfycbxv_L6y26hgYjC7X3gUJKoPopdb7D-IAi8vaOTknXz5xUSN0CtQS5tzZabxMAfpEfX6/exec";


// ======================================================
// FUENTE MONTSERRAT PARA jsPDF
// ======================================================

async function cargarMontserrat() {

    const convertirABase64 = async (url) => {
        const respuesta = await fetch(url);
        const buffer = await respuesta.arrayBuffer();

        let binary = "";
        const bytes = new Uint8Array(buffer);

        for (let i = 0; i < bytes.length; i++) {
            binary += String.fromCharCode(bytes[i]);
        }

        return btoa(binary);
    };

    const regular = await convertirABase64(
        "./fuentes/Montserrat-Regular.ttf"
    );

    const bold = await convertirABase64(
        "./fuentes/Montserrat-Bold.ttf"
    );

    const { jsPDF } = window.jspdf;

    jsPDF.API.events.push([
        "initialized",
        function () {
            this.addFileToVFS(
                "Montserrat-Regular.ttf",
                regular
            );

            this.addFont(
                "Montserrat-Regular.ttf",
                "Montserrat",
                "normal"
            );

            this.addFileToVFS(
                "Montserrat-Bold.ttf",
                bold
            );

            this.addFont(
                "Montserrat-Bold.ttf",
                "Montserrat",
                "bold"
            );
        }
    ]);
}

const montserratCargada = cargarMontserrat();



  let catalogos = {
  usuarios: [],
  cedis: [],
  estructuras: []
};

//funcion para traer los catalogos del sheets
async function cargarCatalogos() {

  try {

    const response =
      await fetch(
        `${URL_API}?action=catalogos`
      );

    const data =
      await response.json();

    catalogos = data;

    cargarCedis();
    cargarEstructuras();
    

    console.log(catalogos);

  } catch(error) {

    console.error(error);

    alert(
      "Error al cargar catálogos"
    );

  }

}


//llenar cedis
function cargarCedis() {

  const select =
    document.getElementById("cedi");

  select.innerHTML =
    '<option value="">Seleccionar</option>';

  catalogos.cedis.forEach(cedi => {

    const option =
      document.createElement("option");

    option.value = cedi[0];
    option.textContent = cedi[0];

    select.appendChild(option);

  });

}

//llenar estructuras
function cargarEstructuras() {

  const selectBuen =
    document.getElementById(
      "estructuraBuenEstado"
    );

  const selectDanada =
    document.getElementById(
      "estructuraDanada"
    );

  selectBuen.innerHTML =
    '<option value="">Seleccionar</option>';

  selectDanada.innerHTML =
    '<option value="">Seleccionar</option>';

  catalogos.estructuras.forEach(
    estructura => {

      const nombre =
        estructura[0];

      const option1 =
        document.createElement("option");

      option1.value = nombre;
      option1.textContent = nombre;

      selectBuen.appendChild(option1);

      const option2 =
        document.createElement("option");

      option2.value = nombre;
      option2.textContent = nombre;

      selectDanada.appendChild(option2);

    }

  );

}

//llenar auxiliares
function cargarAuxiliares() {

  const cediSeleccionado =
    document.getElementById("cedi").value;

  const selectAuxiliar =
    document.getElementById("auxiliar");

  // Limpiar opciones actuales
  selectAuxiliar.innerHTML =
    '<option value="">Seleccionar</option>';

  // Filtrar auxiliares por CEDI
  const auxiliaresFiltrados =
    catalogos.usuarios.filter(
      usuario => usuario[1] === cediSeleccionado
    );

  auxiliaresFiltrados.forEach(usuario => {

    const option =
      document.createElement("option");

    option.value = usuario[0];
    option.textContent = usuario[0];

    selectAuxiliar.appendChild(option);

  });

}

function ocultarTodasLasSecciones() {

    const secciones = [

        "seccionDatosGenerales",
        "seccionModoCamarones",
        "seccionAuxiliar",
        "seccionFolioGrupal",
        "seccionTipoCaptura",
        "seccionBuenEstado",
        "seccionDanada",
        "scannerContainer",
        "seccionContador",
        "seccionTabla",
        "seccionAcciones",
        "seccionPDFImpresion"

    ];

    secciones.forEach(id => {

        const seccion = document.getElementById(id);

        if (seccion) {
            seccion.classList.add("oculto");
        }

    });

}

function mostrarSecciones(...ids) {

    ids.forEach(id => {

        document
            .getElementById(id)
            .classList.remove("oculto");

    });

}


function verificarModoCamarones() {

    const cedi = document
        .getElementById("cedi")
        .value
        .trim()
        .toUpperCase();

    // CEDIS que permiten registro individual o grupal
    const permiteModoGrupal = [
        "CAMARONES",
        "GUADALAJARA"
    ].includes(cedi);

    ocultarTodasLasSecciones();

    if (permiteModoGrupal) {

        // Mostrar selección de tipo de registro
        mostrarSecciones(
            "seccionModoCamarones"
        );

    } else {

        // Mantener el flujo habitual para los demás CEDIS
        mostrarSecciones(
            "seccionAuxiliar",
            "seccionTipoCaptura",
            "seccionContador",
            "seccionTabla",
            "seccionAcciones"
        );

        modoRegistro = "";
        modoFolio = "";
        folioGrupal = "";
        esRegistroGrupal = false;

    }

}



function seleccionarRegistroAuxiliar() {

    modoRegistro = "AUXILIAR";
    esRegistroGrupal = false;

    ocultarTodasLasSecciones();

    mostrarSecciones(
        "seccionAuxiliar",
        "seccionTipoCaptura",
        "seccionContador",
        "seccionTabla",
        "seccionAcciones"
    );

}


function seleccionarRegistroGrupal() {

    modoRegistro = "GRUPAL";
    esRegistroGrupal = true;
    tipoCaptura = "";

    opcionesCaptura.forEach(o =>
        o.classList.remove("activa")
    );

    ocultarTodasLasSecciones();

    mostrarSecciones(
        "seccionAuxiliar",
        "seccionTipoCaptura",
        "seccionFolioGrupal"
    );

    document
        .getElementById("btnPDF")
        .disabled = true;

    document
        .getElementById("seccionBuenEstado")
        .classList.add("oculto");

    document
        .getElementById("seccionDanada")
        .classList.add("oculto");

    actualizarContador();

}



async function seleccionarNuevoFolio() {

    modoFolio = "NUEVO";
    folioGrupal = "";

    const estructura =
        document.getElementById("estructuraBuenEstado");

    estructura.disabled = false;
    estructura.value = "";

    document.getElementById("capturaBuenEstado")
        .classList.add("oculto");

    document.getElementById("campoFoliosAbiertos")
        .classList.add("oculto");

    document.getElementById("folioGrupalActual")
        .classList.add("oculto");

    lote = [];
    renderizarTabla();
    actualizarContador();

    if (tipoCaptura === "DANADA") {

        document.getElementById("seccionBuenEstado")
            .classList.add("oculto");

        document.getElementById("seccionDanada")
            .classList.add("oculto");

        await generarNuevoFolioGrupal();

        return;
    }

    if (tipoCaptura === "BUEN ESTADO") {

        document.getElementById("seccionDanada")
            .classList.add("oculto");

        document.getElementById("seccionBuenEstado")
            .classList.remove("oculto");

        alert("Selecciona el tipo de estructura para generar el folio.");

    } else {

        alert("Primero selecciona Buen Estado o Dañada.");

    }

}

async function generarNuevoFolioGrupal() {

    const fecha = document.getElementById("fecha").value;
    const cedi = document.getElementById("cedi").value;
    const estructura = document.getElementById("estructuraBuenEstado").value;

    if (!fecha) {
        alert("Selecciona una fecha");
        return;
    }

    if (!cedi) {
        alert("Selecciona un CEDI");
        return;
    }

    if (!tipoCaptura) {
        alert("Selecciona Buen Estado o Dañada.");
        return;
    }

    if (tipoCaptura === "BUEN ESTADO" && !estructura) {
        alert("Selecciona una estructura");
        return;
    }

    try {

        const response = await fetch(
            `${URL_API}?action=nuevoFolio` +
            `&cedi=${encodeURIComponent(cedi)}` +
            `&estructura=${encodeURIComponent(estructura)}` +
            `&fecha=${encodeURIComponent(fecha)}` +
            `&tipoCaptura=${encodeURIComponent(tipoCaptura)}`
        );

        const resultado = await response.json();

        if (!resultado.success) {

            alert(resultado.mensaje);

            if (resultado.folioPendiente && resultado.item) {

                modoFolio = "EXISTENTE";

                await cargarFoliosAbiertos();

                const select = document.getElementById("folioGrupalExistente");
                select.value = resultado.item;

                if (select.value !== resultado.item) {
                    alert("No fue posible seleccionar el folio pendiente.");
                    return;
                }

                seleccionarFolioGrupal();

                const divFolio = document.getElementById("folioGrupalActual");

                divFolio.textContent = `Continuando folio: ${resultado.item}`;
                divFolio.classList.remove("oculto");

                if (tipoCaptura === "BUEN ESTADO") {
                    const selector = document.getElementById("estructuraBuenEstado");
                    selector.value = resultado.estructura;
                    selector.disabled = true;
                }

                actualizarContador();
            }

            return;
        }

        folioGrupal = resultado.item;

        const divFolio = document.getElementById("folioGrupalActual");

        divFolio.textContent = `Folio generado: ${folioGrupal}`;
        divFolio.classList.remove("oculto");

        if (tipoCaptura === "BUEN ESTADO") {

            document.getElementById("capturaBuenEstado")
                .classList.remove("oculto");

            document.getElementById("estructuraBuenEstado").disabled = true;

        } else {

            document.getElementById("seccionDanada")
                .classList.remove("oculto");

        }

        mostrarSecciones(
            "seccionContador",
            "seccionTabla",
            "seccionAcciones"
        );

    } catch (error) {

        console.error(error);
        alert("Error al generar folio grupal");

    }

}

function seleccionarFolioExistente() {

    modoFolio = "EXISTENTE";
    folioGrupal = "";

    document
        .getElementById("campoFoliosAbiertos")
        .classList.remove("oculto");

    document
        .getElementById("seccionBuenEstado")
        .classList.add("oculto");

    document
        .getElementById("folioGrupalActual")
        .classList.add("oculto");

    cargarFoliosAbiertos();

}

async function cargarFoliosAbiertos() {

    const select = document.getElementById("folioGrupalExistente");

    select.innerHTML = '<option value="">Cargando...</option>';

    try {

        const cedi = document.getElementById("cedi").value;

        const response = await fetch(
            `${URL_API}?action=foliosAbiertos&cedi=${encodeURIComponent(cedi)}`
        );

        const resultado = await response.json();

        select.innerHTML = '<option value="">Seleccionar folio</option>';

        if (!resultado.success) {
            alert("No fue posible consultar los folios abiertos.");
            return;
        }

        // Filtrar según el tipo de captura seleccionado.
        const foliosFiltrados = resultado.folios.filter(folio =>
            tipoCaptura === "DANADA"
                ? folio.esDanada === true
                : folio.esDanada !== true
        );

        if (foliosFiltrados.length === 0) {

            select.innerHTML =
                '<option value="">No hay folios abiertos de este tipo</option>';

            return;
        }

        foliosFiltrados.forEach(folio => {

            const option = document.createElement("option");

            option.value = folio.item;

            option.textContent =
                `${folio.item} (${folio.capturadas}/${folio.limite})`;

            select.appendChild(option);

        });

    } catch (error) {

        console.error(error);

        select.innerHTML =
            '<option value="">Error al cargar</option>';

    }

}


function seleccionarFolioGrupal() {

    folioGrupal =
        document.getElementById("folioGrupalExistente").value;

    if (!folioGrupal) return;

    // Ocultar ambas capturas antes de mostrar la correspondiente.
    document
        .getElementById("seccionBuenEstado")
        .classList.add("oculto");

    document
        .getElementById("seccionDanada")
        .classList.add("oculto");

    if (tipoCaptura === "DANADA") {

        document
            .getElementById("seccionDanada")
            .classList.remove("oculto");

    } else {

        document
            .getElementById("seccionBuenEstado")
            .classList.remove("oculto");

        document
            .getElementById("capturaBuenEstado")
            .classList.remove("oculto");

    }

    const divFolio =
        document.getElementById("folioGrupalActual");

    divFolio.textContent =
        `Continuando folio: ${folioGrupal}`;

    divFolio.classList.remove("oculto");

    mostrarSecciones(
        "seccionContador",
        "seccionTabla",
        "seccionAcciones"
    );

    actualizarContador();

}


const opcionesCaptura =
    document.querySelectorAll('[data-tipo]');

let tipoCaptura = '';
let modoRegistro = "";        // AUXILIAR | GRUPAL
let modoFolio = "";           // NUEVO | EXISTENTE
let folioGrupal = "";
let esRegistroGrupal = false;

opcionesCaptura.forEach(opcion => {

    opcion.addEventListener("click", () => {

        // Evitar cambiar el tipo si ya hay un folio activo.
        if (esRegistroGrupal && folioGrupal) {
            alert("Termina el registro del folio actual antes de cambiar el tipo de captura.");
            return;
        }

        opcionesCaptura.forEach(o =>
            o.classList.remove("activa")
        );

        opcion.classList.add("activa");

        tipoCaptura = opcion.dataset.tipo;

        // Ocultar ambas capturas antes de mostrar la correspondiente.
        document.getElementById("seccionBuenEstado")
            .classList.add("oculto");

        document.getElementById("seccionDanada")
            .classList.add("oculto");

        if (esRegistroGrupal) {

            // En grupal, primero se debe generar o seleccionar un folio.
            document.getElementById("capturaBuenEstado")
                .classList.add("oculto");

            document.getElementById("folioGrupalActual")
                .classList.add("oculto");

            document.getElementById("campoFoliosAbiertos")
                .classList.add("oculto");

            modoFolio = "";
            folioGrupal = "";
            lote = [];

            renderizarTabla();
            actualizarContador();

        } else {

            // En registro por auxiliar se muestra la captura directamente.
            if (tipoCaptura === "BUEN ESTADO") {

                document.getElementById("seccionBuenEstado")
                    .classList.remove("oculto");

                document.getElementById("capturaBuenEstado")
                    .classList.remove("oculto");

            } else {

                document.getElementById("seccionDanada")
                    .classList.remove("oculto");

            }

        }

        actualizarContador();

    });

});

// LOTE

let lote = [];
let ultimoLoteRegistrado = [];
let ultimoFolio = "";
let ultimaFecha = "";
let ultimoCedi = "";
let ultimoAuxiliar = "";
let ultimoEsRegistroGrupal = false;
const LIMITE = 16;

const LIMITES_BUEN_ESTADO = {

    "G2N": 8,
    "G2C": 8,
    "G4Y": 7,
    "G4B": 7,
    "ATV": 6

};


//contador
function actualizarContador() {

    const cantidad = lote.length;

    let limiteActual = LIMITE;

    if (tipoCaptura === "BUEN ESTADO") {

        const estructura =
            document.getElementById(
                "estructuraBuenEstado"
            ).value;

        limiteActual =
            LIMITES_BUEN_ESTADO[estructura] || 0;

    } else {

        limiteActual = 16;

    }

    document.getElementById(
        "contadorActual"
    ).textContent = cantidad;

    document.getElementById(
        "contadorLimite"
    ).textContent = limiteActual;

    const porcentaje =
        limiteActual > 0
            ? (cantidad / limiteActual) * 100
            : 0;

    document.getElementById(
        "progresoFill"
    ).style.width = `${porcentaje}%`;

    const btnRegistrar =
        document.getElementById(
            "btnRegistrar"
        );

    if (esRegistroGrupal) {

    btnRegistrar.disabled =
        cantidad === 0;

} else if (tipoCaptura === "BUEN ESTADO") {

    btnRegistrar.disabled =
        cantidad !== limiteActual;

} else {

    btnRegistrar.disabled =
        cantidad === 0;

}

}

//sin numero de serie
const estadoDanado =
    document.getElementById("estadoDanado");

const serieDanada =
    document.getElementById("serieDanada");

estadoDanado.addEventListener("change", () => {

    if (
        estadoDanado.value ===
        "SIN NUMERO DE SERIE"
    ) {

        serieDanada.value = "N/A";
        serieDanada.disabled = true;

    } else {

        serieDanada.value = "";
        serieDanada.disabled = false;

    }

});

//agregar mas estructuras

const btnAgregar =
    document.getElementById("btnAgregar");

btnAgregar.addEventListener("click", () => {

    if (lote.length >= LIMITE) {

        detenerScanner();

        mostrarMensajeScanner(
            "Ya se alcanzó el límite de estructuras"
        );

        return;

    }

    const estado =
        document.getElementById("estadoDanado").value;

    const estructura =
        document.getElementById("estructuraDanada").value;

    let serie =
        document.getElementById("serieDanada").value.trim();

    if (!estado) {

        mostrarMensajeScanner(
            "Selecciona un estado"
        );

        return;

    }

    if (!estructura) {

        mostrarMensajeScanner(
            "Selecciona una estructura"
        );

        return;

    }

    if (
        estado !== "SIN NUMERO DE SERIE" &&
        !serie
    ) {

        mostrarMensajeScanner(
            "Captura una serie"
        );

        return;

    }

    const datosEstructura =
        catalogos.estructuras.find(
            item => item[0] === estructura
        );

    serie = serie.trim().toUpperCase();

const existe = lote.some(
    item =>
        item.serie
            .trim()
            .toUpperCase() === serie
);

if (
    serie !== "N/A" &&
    existe
) {

    mostrarMensajeScanner(
        "⚠ Esta serie ya está agregada en el folio actual."
    );

    return;

}
    lote.push({

        estado,

        estructura,

        serie,

        bases: datosEstructura[1],

        tapa: datosEstructura[2],

        poste: datosEstructura[3],

        h: datosEstructura[4],

        travesano: datosEstructura[5]

    });

    actualizarContador();
    renderizarTabla();

    document.getElementById(
        "estadoDanado"
    ).value = "";

    document.getElementById(
        "estructuraDanada"
    ).value = "";

    document.getElementById(
        "serieDanada"
    ).value = "";

    serieDanada.disabled = false;

    console.log(lote);

});

//guardarlos enseguida de que se realice el registro
function renderizarTabla() {

    const tbody =
        document.getElementById("tablaRegistros");

    tbody.innerHTML = "";

    lote.forEach((pieza, index) => {

        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${index + 1}</td>
            <td>${pieza.estado}</td>
            <td>${pieza.estructura}</td>
            <td>${pieza.serie}</td>
            <td>
                <button
                    class="btn-eliminar"
                    data-index="${index}">
                    🗑️
                </button>
            </td>
        `;

        tbody.appendChild(fila);

    });

}

//eliminar registros
document.addEventListener("click", (e) => {

    if (!e.target.classList.contains("btn-eliminar"))
        return;

    const index =
        Number(e.target.dataset.index);

    lote.splice(index, 1);

if (lote.length === 0) {

    document.getElementById(
        "estructuraBuenEstado"
    ).disabled = false;

}

actualizarContador();
renderizarTabla();



});



///
document.addEventListener(
  "DOMContentLoaded",
  () => {

    cargarCatalogos();

    //cedi
    document
    .getElementById("cedi")
    .addEventListener("change", () => {

        cargarAuxiliares();
        verificarModoCamarones();

    });

    document
    .getElementById("btnNuevoFolioGrupal")
    .addEventListener(
        "click",
        seleccionarNuevoFolio
    );

document
    .getElementById("btnFolioExistenteGrupal")
    .addEventListener(
        "click",
        seleccionarFolioExistente
    );

    document
    .getElementById("btnRegistroAuxiliar")
    .addEventListener("click", seleccionarRegistroAuxiliar);

    document
    .getElementById("btnRegistroGrupal")
    .addEventListener("click", seleccionarRegistroGrupal);

    // Escáner para Buen Estado
    document
      .getElementById("btnEscanear")
      .addEventListener(
        "click",
        () => iniciarScanner("BUEN_ESTADO")
      );

    // Escáner para Dañada
    document
      .getElementById("btnEscanearDanada")
      .addEventListener(
        "click",
        () => iniciarScanner("DANADA")
      );

    document
  .getElementById("estructuraBuenEstado")
  .addEventListener(
    "change",
    async (e) => {

      actualizarComponentes(
        e.target.value
      );

      actualizarContador();

      if (
        esRegistroGrupal &&
        modoFolio === "NUEVO" &&
        e.target.value
      ) {

        await generarNuevoFolioGrupal();

      }

    }
  );

    // Captura manual Buen Estado con Enter
    document
      .getElementById("serieBuenEstado")
      .addEventListener(
        "keydown",
        (e) => {

          if (e.key === "Enter") {

            e.preventDefault();

            agregarSerieBuenEstado();

          }

        }
      );

      document
    .getElementById("folioGrupalExistente")
    .addEventListener(
        "change",
        seleccionarFolioGrupal
    );

    // Captura manual Dañada con Enter
    document
      .getElementById("serieDanada")
      .addEventListener(
        "keydown",
        (e) => {

          if (e.key === "Enter") {

            e.preventDefault();

            document
              .getElementById("btnAgregar")
              .click();

          }

        }
      );

    document
      .getElementById("btnRegistrar")
      .addEventListener(
        "click",
        registrarRecuperaciones
      );

    document
      .getElementById("btnPDF")
      .addEventListener(
        "click",
        generarPDF
      );

  }
);

//llenar datos de estructuras
function actualizarComponentes(nombreEstructura) {

  const estructura =
    catalogos.estructuras.find(
      item => item[0] === nombreEstructura
    );

  if (!estructura) return;

  document.getElementById("bases")
    .textContent = estructura[1] || 0;

  document.getElementById("tapa")
    .textContent = estructura[2] || 0;

  document.getElementById("poste")
    .textContent = estructura[3] || 0;

  document.getElementById("h")
    .textContent = estructura[4] || 0;

  document.getElementById("travesano")
    .textContent = estructura[5] || 0;

}

//agregar series en buen estado
function agregarSerieBuenEstado() {

    const estructura =
        document.getElementById(
            "estructuraBuenEstado"
        ).value;

    const limiteEstructura =
        LIMITES_BUEN_ESTADO[estructura];

    const serie =
        document.getElementById(
            "serieBuenEstado"
        ).value
        .trim()
        .toUpperCase();

    if (!estructura) {

        alert(
            "Selecciona una estructura"
        );

        return;

    }

    if (!serie) {

        return;

    }

    // validar límite por estructura

    if (lote.length >= limiteEstructura) {

        detenerScanner();

        mostrarMensajeScanner(
            `Límite alcanzado: ${limiteEstructura} series para ${estructura}`
        );

        return;

    }

    // validar duplicados

    const existe = lote.some(
    item =>
        item.serie
            .trim()
            .toUpperCase() === serie
);

if (existe) {

    mostrarMensajeScanner(
        "⚠ Esta serie ya está agregada en el folio actual."
    );

    return;

}

    const datosEstructura =
        catalogos.estructuras.find(
            item => item[0] === estructura
        );

    lote.push({

        estado: "BUEN ESTADO",

        estructura,

        serie,

        bases: datosEstructura[1],

        tapa: datosEstructura[2],

        poste: datosEstructura[3],

        h: datosEstructura[4],

        travesano: datosEstructura[5]

    });

    // apagar cámara después de una lectura correcta
    detenerScanner();

    // bloquear estructura después de la primera captura

    document.getElementById(
        "estructuraBuenEstado"
    ).disabled = true;

    actualizarContador();

    renderizarTabla();

    document
        .getElementById(
            "serieBuenEstado"
        )
        .value = "";

    document
        .getElementById(
            "serieBuenEstado"
        )
        .focus();

}

//funcion para registrar las recuperaciones
async function registrarRecuperaciones() {


    const fecha =
        document.getElementById("fecha").value;

    const cedi =
        document.getElementById("cedi").value;

    const auxiliar =
        document.getElementById("auxiliar").value;

    if (!fecha) {

        alert("Selecciona una fecha");
        return;

    }

    if (!cedi) {

        alert("Selecciona un CEDI");
        return;

    }

    if (!auxiliar) {

        alert("Selecciona un auxiliar");
        return;

    }

    if (lote.length === 0) {

    alert("No hay registros para guardar");
    return;

}

const btnRegistrar =
    document.getElementById(
        "btnRegistrar"
    );

btnRegistrar.disabled = true;

btnRegistrar.textContent =
    "Guardando...";



    const datos = {
    fecha,
    cedi,
    auxiliar,
    tipoCaptura,
    modoRegistro,
    modoFolio,
    folioGrupal,
    registros: lote
};

    try {

        const response =
    await fetch(URL_API, {

        method: "POST",

        body:
            JSON.stringify(datos)

    });


        const resultado =
            await response.json();

        if (!resultado.success) {

            btnRegistrar.disabled = false;

            btnRegistrar.textContent =
                "Registrar";

            alert(resultado.mensaje);

            return;

        }

        // Guardar datos para el PDF

ultimoFolio =
    resultado.item;

ultimoLoteRegistrado =
    [...lote];

    ultimoCedi = cedi;

ultimoAuxiliar = auxiliar;

ultimaFecha = fecha;

ultimoEsRegistroGrupal = esRegistroGrupal;

let mensaje = `Registro guardado correctamente\nFolio: ${resultado.item}`;

if (resultado.duplicadas && resultado.duplicadas.length > 0) {
    mensaje +=
        "\n\n⚠ Serie duplicada, favor de verificar la bitácora:\n" +
        resultado.duplicadas.join(", ");
}

alert(mensaje);

btnRegistrar.disabled = false;

btnRegistrar.textContent =
    "Registrar";

// habilitar botón PDF

if (!esRegistroGrupal) {

    document
        .getElementById("btnPDF")
        .disabled = false;

}
else {

    document
        .getElementById("btnPDF")
        .disabled =
        !resultado.loteCompleto;

}

limpiarFormulario();

    } catch(error) {

    console.error(error);

    btnRegistrar.disabled = false;

    btnRegistrar.textContent =
        "Registrar";

    alert(
        "Error al guardar información"
    );

}

}



//esta funcion es para limpiar el formulario
function limpiarFormulario() {

    lote = [];

    renderizarTabla();
    actualizarContador();

    document.getElementById("fecha").value = "";

    document.getElementById("cedi").value = "";

    document.getElementById("auxiliar").innerHTML =
        '<option value="">Seleccionar</option>';

    document.getElementById(
        "estructuraBuenEstado"
    ).value = "";

    document.getElementById(
        "estructuraBuenEstado"
    ).disabled = false;

    document.getElementById(
        "serieBuenEstado"
    ).value = "";

    document.getElementById(
        "estadoDanado"
    ).value = "";

    document.getElementById(
        "estructuraDanada"
    ).value = "";

    document.getElementById(
        "serieDanada"
    ).value = "";

    document.getElementById(
        "contadorActual"
    ).textContent = 0;

        modoRegistro = "";
    modoFolio = "";
    folioGrupal = "";
    esRegistroGrupal = false;

    document
    .getElementById("seccionBuenEstado")
    .classList.add("oculto");

    document
        .getElementById("folioGrupalActual")
        .classList.add("oculto");

    document
        .getElementById("campoFoliosAbiertos")
        .classList.add("oculto");

    document
        .getElementById("folioGrupalExistente")
        .innerHTML =
        '<option value="">Seleccionar folio</option>';

    

}

        async function generarPDF() {

    let registrosPDF = ultimoLoteRegistrado;

    // ==========================================
    // OBTENER REGISTROS SI ES FOLIO GRUPAL
    // ==========================================

    if (ultimoEsRegistroGrupal) {

        const response = await fetch(
            `${URL_API}?action=registrosFolio&cedi=${encodeURIComponent(ultimoCedi)}&item=${encodeURIComponent(ultimoFolio)}`
        );

        const resultado = await response.json();

        if (!resultado.success) {
            alert(resultado.mensaje);
            return;
        }

        registrosPDF = resultado.registros;
    }


    // ==========================================
    // CREAR PDF
    // ==========================================

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();


    // ==========================================
    // MARCA DE AGUA
    // ==========================================

    const marcaAgua = await cargarImagenBase64(
        "iconos/marca_de_agua.png"
    );


    // ==========================================
    // TÍTULO
    // ==========================================

    doc.setFont("helvetica", "bold");
    doc.setFontSize(23);

    doc.text(
        "LISTADO DE ESTRUCTURAS DE METAL",
        doc.internal.pageSize.getWidth() / 2,
        25,
        {
            align: "center"
        }
    );


    // ==========================================
    // DATOS DEL FOLIO
    // ==========================================

    doc.setFont("helvetica", "normal");
    doc.setFontSize(42);

    doc.text(
        `Folio: ${ultimoFolio}`,
        15,
        45
    );

    doc.text(
        `Fecha: ${ultimaFecha}`,
        15,
        62
    );

    doc.text(
        `CEDI: ${ultimoCedi}`,
        15,
        79
    );


    // ==========================================
    // MARCA DE AGUA
    // ==========================================

    doc.addImage(
        marcaAgua,
        "PNG",
        45,
        95,
        120,
        120
    );


    // ==========================================
    // TABLA
    // ==========================================

    const filas =
        registrosPDF.map(
            (pieza, index) => [

                index + 1,
                pieza.estado,
                pieza.estructura,
                pieza.serie

            ]
        );


    doc.autoTable({

        startY: 95,

        head: [
            [
                "#",
                "Estado",
                "Tipo de Estructura",
                "Serie"
            ]
        ],

        body: filas,

        styles: {

            fontSize: 10,

            cellPadding: 3,

            halign: "center",

            fillColor: false

        },

        headStyles: {

            fontSize: 10,

            fontStyle: "bold",

            fillColor: [
                40,
                132,
                184
            ],

            textColor: [
                255,
                255,
                255
            ]

        },

        bodyStyles: {

            fillColor: false

        },

        alternateRowStyles: {

            fillColor: false

        }

    });


    // ==========================================
    // TOTAL DE PIEZAS
    // ==========================================

    doc.setFont(
        "helvetica",
        "bold"
    );

    doc.setFontSize(10);

    const posicionTotal =
        doc.lastAutoTable.finalY + 12;


    doc.text(
        `Total de piezas: ${registrosPDF.length}`,
        15,
        posicionTotal
    );


    // ==========================================
    // GENERAR QR
    // ==========================================

    const qrData =
        String(ultimoFolio);


    const qrContainer =
        document.createElement("div");


    qrContainer.style.position =
        "absolute";

    qrContainer.style.left =
        "-9999px";

    qrContainer.style.top =
        "-9999px";


    document.body.appendChild(
        qrContainer
    );


    new QRCode(
        qrContainer,
        {

            text: qrData,

            width: 300,

            height: 300,

            correctLevel:
                QRCode.CorrectLevel.H

        }
    );


    // ==========================================
    // ESPERAR A QUE SE GENERE
    // ==========================================

    await new Promise(
        resolve =>
            setTimeout(
                resolve,
                100
            )
    );


    const qrCanvas =
        qrContainer.querySelector(
            "canvas"
        );


    if (!qrCanvas) {

        document.body.removeChild(
            qrContainer
        );

        alert(
            "No se pudo generar el QR."
        );

        return;

    }


    const qrBase64 =
        qrCanvas.toDataURL(
            "image/png"
        );


    // ==========================================
    // ELIMINAR QR TEMPORAL
    // ==========================================

    document.body.removeChild(
        qrContainer
    );


    // ==========================================
    // COLOCAR QR EN EL PDF
    // ==========================================

    const pageWidth =
        doc.internal.pageSize.getWidth();

    const pageHeight =
        doc.internal.pageSize.getHeight();


    const qrSize = 45;


    const qrX =
        (pageWidth - qrSize) / 2;


    /*
        Lo colocamos en la parte inferior
        de la hoja, sin tocar la tabla.
    */

    const qrY =
        pageHeight - 65;


    doc.addImage(
        qrBase64,
        "PNG",
        qrX,
        qrY,
        qrSize,
        qrSize
    );


    // ==========================================
    // TEXTO DE APOYO
    // ==========================================

    doc.setFont(
        "helvetica",
        "bold"
    );

    doc.setFontSize(9);

    doc.text(
        "ESCANEAR PARA ENVÍO",
        pageWidth / 2,
        qrY + qrSize + 8,
        {
            align: "center"
        }
    );


    // ==========================================
    // GUARDAR PDF
    // ==========================================

    doc.save(
        `${ultimoFolio}.pdf`
    );

}

function cargarImagenBase64(ruta) {
    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";

        img.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = img.width;
            canvas.height = img.height;

            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0);

            resolve(canvas.toDataURL("image/png"));
        };

        img.src = ruta;
    });
}

function mostrarMensajeScanner(texto) {

    const mensaje =
        document.getElementById("mensajeScanner");

    mensaje.textContent = texto;
    mensaje.classList.remove("oculto");

    setTimeout(() => {

        mensaje.classList.add("oculto");
        mensaje.textContent = "";

    }, 2500);

}


/* =====================================================
   ENVÍO DE ESTRUCTURAS
===================================================== */


/* =========================
   VARIABLES
========================= */

let foliosEnvio = [];

let scannerEnvio = null;
let scannerEnvioActivo = false;

// Indica si ya se generó el PDF oficial del envío
let pdfEnvioGenerado = false;
let pdfEnvioBase64 = "";


/*
    Cantidad de estructuras por folio
*/
const ESTRUCTURAS_POR_FOLIO = {

    G2N: 8,
    G2I: 8,
    G4Y: 7,
    G4B: 7,
    ATV: 6

};


/* =====================================================
   MENÚ ⋮
===================================================== */

const btnMenu =
    document.getElementById("btnMenu");

const menuOpciones =
    document.getElementById("menuOpciones");

const btnEnvioEstructuras =
    document.getElementById("btnEnvioEstructuras");

const btnGenerarPDFImpresion =
    document.getElementById("btnGenerarPDFImpresion");


if (btnMenu) {

    btnMenu.addEventListener("click", (e) => {

        e.stopPropagation();

        menuOpciones.classList.toggle("oculto");

    });

}


/*
    Cerrar menú al hacer clic fuera
*/

document.addEventListener("click", (e) => {

    if (
        menuOpciones &&
        btnMenu &&
        !menuOpciones.contains(e.target) &&
        !btnMenu.contains(e.target)
    ) {

        menuOpciones.classList.add("oculto");

    }

});


/* =====================================================
   ENTRAR A ENVÍO
===================================================== */

if (btnEnvioEstructuras) {

    btnEnvioEstructuras.addEventListener(
        "click",
        abrirEnvioEstructuras
    );

}

/* =====================================================
   GENERAR PDF PARA IMPRESIÓN
===================================================== */

if (btnGenerarPDFImpresion) {

    btnGenerarPDFImpresion.addEventListener(
        "click",
        abrirPDFImpresion
    );

}


async function abrirPDFImpresion() {

    // Cerrar menú
    menuOpciones.classList.add("oculto");

    // Detener cualquier escáner activo
    try {

        detenerScanner();

    } catch (error) {

        console.log(
            "No había escáner de recuperación activo."
        );

    }

    // Ocultar las demás secciones
    ocultarTodasLasSecciones();

    // Mostrar pantalla de impresión
    document
        .getElementById("seccionPDFImpresion")
        .classList.remove("oculto");

    // Cambiar título
    const titulo =
        document.querySelector(".app-header h1");

    if (titulo) {

        titulo.textContent =
            "GENERAR PDF PARA IMPRESIÓN";

    }

    // Cargar CEDIS
    await cargarCedisPDFImpresion();

    // Limpiar resultados anteriores
    document.getElementById(
        "pdfImpresionMes"
    ).value = "";

    document.getElementById(
        "pdfImpresionEstructura"
    ).value = "";

    document.getElementById(
        "pdfImpresionFolio"
    ).value = "";

    document.getElementById(
        "resultadoPDFImpresion"
    ).classList.add("oculto");

    document.getElementById(
        "mensajePDFImpresion"
    ).textContent = "";

}


/* =====================================================
   CARGAR CEDIS PARA IMPRESIÓN
===================================================== */

async function cargarCedisPDFImpresion() {

    const select =
        document.getElementById(
            "pdfImpresionCedi"
        );

    if (!select) return;

    // Cargar catálogos si todavía no existen
    if (
        !catalogos ||
        !catalogos.cedis ||
        catalogos.cedis.length === 0
    ) {

        await cargarCatalogos();

    }

    select.innerHTML =
        '<option value="">Seleccionar CEDI</option>';

    if (
        !catalogos ||
        !catalogos.cedis ||
        catalogos.cedis.length === 0
    ) {

        console.warn(
            "No hay CEDIS disponibles para impresión."
        );

        return;

    }

    catalogos.cedis.forEach(cedi => {

        const option =
            document.createElement("option");

        option.value = cedi[0];
        option.textContent = cedi[0];

        select.appendChild(option);

    });

}

// =====================================================
// BÚSQUEDA Y SUGERENCIAS DE FOLIOS PARA PDF
// =====================================================

let consultaFoliosPDF = 0;


// Elementos de la pantalla
const pdfImpresionCedi = document.getElementById(
    "pdfImpresionCedi"
);

const pdfImpresionMes = document.getElementById(
    "pdfImpresionMes"
);

const pdfImpresionEstructura = document.getElementById(
    "pdfImpresionEstructura"
);

const pdfImpresionFolio = document.getElementById(
    "pdfImpresionFolio"
);

const sugerenciasPDFImpresion = document.getElementById(
    "sugerenciasPDFImpresion"
);


// =====================================================
// BUSCAR REGISTROS DE UN FOLIO PARA IMPRESIÓN
// =====================================================

const btnBuscarPDFImpresion = document.getElementById(
    "btnBuscarPDFImpresion"
);

let registrosSeleccionadosPDF = [];

if (btnBuscarPDFImpresion) {
    btnBuscarPDFImpresion.addEventListener("click", buscarRegistrosPDFImpresion);
}

async function buscarRegistrosPDFImpresion() {

    const cedi = pdfImpresionCedi.value;
    const folio = pdfImpresionFolio.value.trim();

    const mensaje = document.getElementById("mensajePDFImpresion");
    const resultadoDiv = document.getElementById("resultadoPDFImpresion");
    const resumen = document.getElementById("resumenPDFImpresion");

    // Ocultar resultados anteriores
    resultadoDiv.classList.add("oculto");
    registrosSeleccionadosPDF = [];

    if (!cedi || !folio) {
        mensaje.textContent = "Selecciona un CEDI e ingresa un folio.";
        return;
    }

    mensaje.textContent = "Buscando registros...";
    btnBuscarPDFImpresion.disabled = true;

    try {

        const parametros = new URLSearchParams({
            action: "registrosFolio",
            cedi: cedi,
            item: folio
        });

        const response = await fetch(
            `${URL_API}?${parametros.toString()}`
        );

        const resultado = await response.json();

        if (!resultado.success) {
            throw new Error(resultado.mensaje || "No se pudo consultar el folio.");
        }

        if (!resultado.registros || resultado.registros.length === 0) {
            throw new Error("No se encontraron registros para este folio.");
        }

        registrosSeleccionadosPDF = resultado.registros;

        const detalleSeries = registrosSeleccionadosPDF.map((registro, index) => {
            return `${index + 1}. Serie: ${registro.serie || "SIN SERIE"} — ${registro.estructura || "SIN ESTRUCTURA"} — ${registro.estado || "SIN ESTADO"}`;
        }).join("\n");

        resumen.textContent =
            `Folio: ${folio}\n` +
            `CEDI: ${cedi}\n` +
            `Total de estructuras: ${registrosSeleccionadosPDF.length}\n\n` +
            `DETALLE DE SERIES:\n${detalleSeries}`;

        mensaje.textContent = "Registros encontrados correctamente.";

        resultadoDiv.classList.remove("oculto");

    } catch (error) {

        console.error("Error al buscar registros del folio:", error);
        mensaje.textContent = error.message;

    } finally {

        btnBuscarPDFImpresion.disabled = false;

    }

}


// =====================================================
// GENERAR PDF DE UN FOLIO RECUPERADO
// =====================================================

const btnDescargarPDFImpresion = document.getElementById(
    "btnDescargarPDFImpresion"
);

if (btnDescargarPDFImpresion) {
    btnDescargarPDFImpresion.addEventListener(
        "click",
        generarPDFImpresion
    );
}


async function generarPDFImpresion() {

    if (!registrosSeleccionadosPDF.length) {
        alert("Primero debes buscar un folio.");
        return;
    }

    // Guardar los datos del flujo normal
    const datosAnteriores = {
        folio: ultimoFolio,
        fecha: ultimaFecha,
        cedi: ultimoCedi,
        auxiliar: ultimoAuxiliar,
        lote: ultimoLoteRegistrado,
        grupal: ultimoEsRegistroGrupal
    };

    // Datos del folio recuperado
    ultimoFolio = pdfImpresionFolio.value.trim();

    ultimoCedi = pdfImpresionCedi.value;

    const fechaRegistro = registrosSeleccionadosPDF[0].fecha;

    ultimaFecha = fechaRegistro
    ? String(fechaRegistro).split("T")[0]
    : "";

    ultimoLoteRegistrado = registrosSeleccionadosPDF;

    // Evitar que generarPDF vuelva a consultar el folio
    ultimoEsRegistroGrupal = false;

    btnDescargarPDFImpresion.disabled = true;

    try {

        await generarPDF();

    } catch (error) {

        console.error("Error al generar PDF de impresión:", error);

        alert("No fue posible generar el PDF.");

    } finally {

        // Restaurar los datos del flujo normal
        ultimoFolio = datosAnteriores.folio;
        ultimaFecha = datosAnteriores.fecha;
        ultimoCedi = datosAnteriores.cedi;
        ultimoAuxiliar = datosAnteriores.auxiliar;
        ultimoLoteRegistrado = datosAnteriores.lote;
        ultimoEsRegistroGrupal = datosAnteriores.grupal;

        btnDescargarPDFImpresion.disabled = false;

    }

}


// =====================================================
// ESCUCHAR CAMBIOS EN LOS FILTROS
// =====================================================

if (pdfImpresionCedi) {

    pdfImpresionCedi.addEventListener("change", () => {

        pdfImpresionFolio.value = "";
        sugerenciasPDFImpresion.innerHTML = "";

    });

}


if (pdfImpresionMes) {

    pdfImpresionMes.addEventListener("change", () => {

        pdfImpresionFolio.value = "";
        sugerenciasPDFImpresion.innerHTML = "";

    });

}


if (pdfImpresionEstructura) {

    pdfImpresionEstructura.addEventListener("change", () => {

        pdfImpresionFolio.value = "";
        sugerenciasPDFImpresion.innerHTML = "";

    });

}


// =====================================================
// BUSCAR FOLIOS
// =====================================================

if (pdfImpresionFolio) {

    pdfImpresionFolio.addEventListener("input", () => {

        buscarFoliosPDFImpresion();

    });

}


async function buscarFoliosPDFImpresion() {

    const consultaActual = ++consultaFoliosPDF;

    const cedi = pdfImpresionCedi.value;
    const mes = pdfImpresionMes.value;
    const estructura = pdfImpresionEstructura.value;

    const folio = pdfImpresionFolio.value.trim();

    sugerenciasPDFImpresion.innerHTML = "";


    // Validar filtros

    if (!cedi || !mes || !estructura || folio.length < 1) {
        return;
    }


    try {

        const parametros = new URLSearchParams({

            action: "buscarFoliosPDF",
            cedi: cedi,
            mes: mes,
            estructura: estructura,
            folio: folio

        });


        const response = await fetch(
            `${URL_API}?${parametros.toString()}`
        );

        const resultado = await response.json();


        // Evitar mostrar resultados de búsquedas anteriores

        if (consultaActual !== consultaFoliosPDF) {
            return;
        }


        if (!resultado.success) {

            console.error(resultado.mensaje);
            return;

        }


        mostrarSugerenciasPDF(resultado.folios);


    } catch (error) {

        console.error(
            "Error buscando folios para impresión:",
            error
        );

    }

}


// =====================================================
// MOSTRAR SUGERENCIAS
// =====================================================

function mostrarSugerenciasPDF(folios) {

    // Limpiar resultados anteriores
    sugerenciasPDFImpresion.innerHTML = "";

    // Mostrar el contenedor
    sugerenciasPDFImpresion.classList.remove("oculto");


    if (!folios || folios.length === 0) {

        const mensaje = document.createElement("div");

        mensaje.textContent = "No se encontraron folios.";

        sugerenciasPDFImpresion.appendChild(mensaje);

        return;

    }


    folios.forEach(folio => {

        const opcion = document.createElement("button");

        opcion.type = "button";
        opcion.textContent = folio;
        opcion.className = "sugerencia-folio-pdf";


        opcion.addEventListener("click", () => {

            pdfImpresionFolio.value = folio;

            sugerenciasPDFImpresion.innerHTML = "";

            sugerenciasPDFImpresion.classList.add("oculto");

        });


        sugerenciasPDFImpresion.appendChild(opcion);

    });

}


/* =====================================================
   REGRESAR DE PDF PARA IMPRESIÓN
===================================================== */

const btnRegresarPDFImpresion =
    document.getElementById(
        "btnRegresarPDFImpresion"
    );


if (btnRegresarPDFImpresion) {

    btnRegresarPDFImpresion.addEventListener(
        "click",
        regresarPDFImpresion
    );

}


function regresarPDFImpresion() {

    // Ocultar pantalla de impresión
    document
        .getElementById("seccionPDFImpresion")
        .classList.add("oculto");

    // Restaurar título
    const titulo =
        document.querySelector(".app-header h1");

    if (titulo) {

        titulo.textContent =
            "RECUPERACIÓN DE ESTRUCTURAS DE METAL";

    }

    // Regresar al flujo de METAL
    mostrarSecciones("seccionDatosGenerales");

    const cedi =
        document.getElementById("cedi").value;

    if (cedi) {

        verificarModoCamarones();

    }

}


async function abrirEnvioEstructuras() {

    /*
        Cerrar menú
    */

    menuOpciones.classList.add("oculto");


    /*
        Detener escáner anterior
        por seguridad
    */

    try {

        detenerScanner();

    } catch (error) {

        console.log(
            "No había escáner de recuperación activo."
        );

    }


    /*
        Ocultar flujo de recuperaciones
    */

    ocultarTodasLasSecciones();

    
    /*
        Mostrar envío
    */

    document
        .getElementById("seccionEnvioEstructuras")
        .classList.remove("oculto");


    /*
        Cambiar título
    */

    const titulo =
        document.querySelector(
            ".app-header h1"
        );

    if (titulo) {

        titulo.textContent =
            "ENVÍO DE ESTRUCTURAS";

    }


    /*
        Cargar CEDIS
    */

    await cargarCedisEnvio();


    /*
        Colocar fecha actual
    */

    establecerFechaEnvio();


    /*
        Limpiar datos anteriores
        de una sesión anterior
    */

    limpiarEnvioEstructuras();

}


/* =====================================================
   REGRESAR A RECUPERACIONES
===================================================== */

const btnRegresarRecuperaciones =
    document.getElementById(
        "btnRegresarRecuperaciones"
    );


if (btnRegresarRecuperaciones) {

    btnRegresarRecuperaciones.addEventListener(
        "click",
        regresarRecuperaciones
    );

}


function regresarRecuperaciones() {

    /*
        Detener escáner
    */

    detenerScannerEnvio();


    /*
        Ocultar módulo de envío
    */

    document
        .getElementById(
            "seccionEnvioEstructuras"
        )
        .classList.add("oculto");


    /*
        Restaurar título
    */

    const titulo =
        document.querySelector(
            ".app-header h1"
        );

    if (titulo) {

        titulo.textContent =
            "RECUPERACIÓN DE ESTRUCTURAS DE METAL";

    }

    mostrarSecciones("seccionDatosGenerales");

    /*
        Volver a mostrar el flujo
        correspondiente al CEDI actual
    */

    const cedi =
        document.getElementById("cedi").value;


    if (cedi) {

        verificarModoCamarones();

    } else {

        mostrarSecciones(
            "seccionDatosGenerales"
        );

    }

}


/* =====================================================
   CARGAR CEDIS EN ENVÍO
===================================================== */

async function cargarCedisEnvio() {

    const select =
        document.getElementById(
            "envioCedi"
        );

    if (!select) return;


    /* ==========================================
       SI LOS CATÁLOGOS TODAVÍA NO CARGARON,
       LOS CARGAMOS AHORA
    ========================================== */

    if (
        !catalogos ||
        !catalogos.cedis ||
        catalogos.cedis.length === 0
    ) {

        try {

            await cargarCatalogos();

        } catch (error) {

            console.error(
                "Error cargando catálogos para envío:",
                error
            );

        }

    }


    /* ==========================================
       LIMPIAR SELECT
    ========================================== */

    select.innerHTML =
        '<option value="">Seleccionar</option>';


    /* ==========================================
       VERIFICAR CATÁLOGO
    ========================================== */

    if (
        !catalogos ||
        !catalogos.cedis ||
        catalogos.cedis.length === 0
    ) {

        console.warn(
            "⚠ No hay CEDIS disponibles."
        );

        return;

    }


    /* ==========================================
       LLENAR CEDIS
    ========================================== */

    catalogos.cedis.forEach(
        cedi => {

            const nombre =
                cedi[0];

            const option =
                document.createElement(
                    "option"
                );

            option.value =
                nombre;

            option.textContent =
                nombre;

            select.appendChild(
                option
            );

        }
    );

}


/* =====================================================
   FECHA ACTUAL
===================================================== */

function establecerFechaEnvio() {

    const input =
        document.getElementById(
            "fechaEnvio"
        );


    if (!input) return;


    const hoy =
        new Date();


    const anio =
        hoy.getFullYear();


    const mes =
        String(
            hoy.getMonth() + 1
        ).padStart(2, "0");


    const dia =
        String(
            hoy.getDate()
        ).padStart(2, "0");


    input.value =
        `${anio}-${mes}-${dia}`;

}


/* =====================================================
   BOTÓN ESCANEAR FOLIO
===================================================== */

const btnEscanearFolioEnvio =
    document.getElementById(
        "btnEscanearFolioEnvio"
    );


if (btnEscanearFolioEnvio) {

    btnEscanearFolioEnvio.addEventListener(
        "click",
        iniciarScannerEnvio
    );

}


async function iniciarScannerEnvio() {

    const container =
        document.getElementById(
            "scannerEnvioContainer"
        );


    if (!container) return;


    /*
        Si ya está activo,
        no volver a iniciarlo
    */

    if (scannerEnvioActivo) {

        return;

    }


    container.classList.remove(
        "oculto"
    );


    try {

        scannerEnvio =
            new Html5Qrcode(
                "readerEnvio"
            );


        scannerEnvioActivo = true;


        await scannerEnvio.start(

            {
                facingMode: "environment"
            },

            {
                fps: 10,

                qrbox: {
                    width: 250,
                    height: 250
                }

            },

            async (decodedText) => {

                /*
                    Lectura correcta
                */

                document
                    .getElementById(
                        "folioEnvio"
                    )
                    .value =
                    decodedText.trim()
                        .toUpperCase();


                /*
                    Apagar cámara
                */

                detenerScannerEnvio();


                /*
                    Validar automáticamente
                    el folio
                */

                await validarYAgregarFolioEnvio();

            },

            (errorMessage) => {

                /*
                    No mostramos errores
                    normales de lectura.
                */

            }

        );

    } catch (error) {

        console.error(
            "Error al iniciar scanner de envío:",
            error
        );


        scannerEnvioActivo = false;


        container.classList.add(
            "oculto"
        );


        mostrarMensajeFolioEnvio(
            "No se pudo iniciar la cámara."
        );

    }

}


/* =====================================================
   DETENER ESCÁNER
===================================================== */

function detenerScannerEnvio() {

    if (
        scannerEnvio &&
        scannerEnvioActivo
    ) {

        scannerEnvio.stop()
            .then(() => {

                scannerEnvio.clear();

                scannerEnvioActivo =
                    false;

            })
            .catch(error => {

                console.log(
                    "Error al detener scanner:",
                    error
                );

                scannerEnvioActivo =
                    false;

            });

    }


    const container =
        document.getElementById(
            "scannerEnvioContainer"
        );


    if (container) {

        container.classList.add(
            "oculto"
        );

    }

}


/* =====================================================
   BOTÓN AÑADIR FOLIO
===================================================== */

const btnAgregarFolioEnvio =
    document.getElementById(
        "btnAgregarFolioEnvio"
    );


if (btnAgregarFolioEnvio) {

    btnAgregarFolioEnvio.addEventListener(
        "click",
        validarYAgregarFolioEnvio
    );

}

const btnGenerarPDFEnvio =
    document.getElementById(
        "btnGenerarPDFEnvio"
    );

if (btnGenerarPDFEnvio) {

    btnGenerarPDFEnvio.addEventListener(
        "click",
        generarPDFEnvio
    );

}


/* =====================================================
   ENTER EN FOLIO
===================================================== */

const inputFolioEnvio =
    document.getElementById(
        "folioEnvio"
    );


if (inputFolioEnvio) {

    inputFolioEnvio.addEventListener(
        "keydown",
        async (e) => {

            if (
                e.key === "Enter"
            ) {

                e.preventDefault();

                await validarYAgregarFolioEnvio();

            }

        }
    );

}


/* =====================================================
   VALIDAR FOLIO
===================================================== */

async function validarYAgregarFolioEnvio() {

    const folioInput =
        document.getElementById(
            "folioEnvio"
        );


    const cediInput =
        document.getElementById(
            "envioCedi"
        );


    if (!folioInput || !cediInput) {

        return;

    }


    const folio =
        folioInput.value
            .trim()
            .toUpperCase();


    const cedi =
        cediInput.value;


    /*
        Validar CEDI
    */

    if (!cedi) {

        mostrarMensajeFolioEnvio(
            "Selecciona un CEDI antes de agregar folios."
        );

        return;

    }


    /*
        Validar folio
    */

    if (!folio) {

        mostrarMensajeFolioEnvio(
            "Escanea o escribe un folio."
        );

        return;

    }


    /*
        Evitar duplicados
    */

    const yaExiste =
        foliosEnvio.some(
            item =>
                item.folio === folio
        );


    if (yaExiste) {

        mostrarMensajeFolioEnvio(
            "⚠ Este folio ya fue agregado."
        );

        folioInput.focus();

        return;

    }


    /*
        Mostrar estado
    */

    mostrarMensajeFolioEnvio(
        "Validando folio..."
    );


    try {

        /*
            Consultar Apps Script
        */

        const response =
            await fetch(
                `${URL_API}?action=validarFolioEnvio` +
                `&cedi=${encodeURIComponent(cedi)}` +
                `&item=${encodeURIComponent(folio)}`
            );


        const resultado =
            await response.json();


        /*
            Folio inexistente
        */

        if (
            !resultado.success
        ) {

            mostrarMensajeFolioEnvio(
                "❌ " +
                (
                    resultado.mensaje ||
                    "Folio no encontrado."
                )
            );

            return;

        }


        /*
            Identificar estructura
        */

        const tipo =
            identificarTipoFolio(
                folio,
                resultado.estructura
            );


        if (!tipo) {

            mostrarMensajeFolioEnvio(
                "❌ No se pudo identificar el tipo de estructura del folio."
            );

            return;

        }


        /*
            Cantidad correspondiente
        */

        const cantidad =
            ESTRUCTURAS_POR_FOLIO[
                tipo.codigo
            ];


        /*
            Agregar a memoria
        */

        foliosEnvio.push({
            folio: folio,
            tipo: tipo.codigo,
            nombre: tipo.nombre,
            cantidad: cantidad,

            nuevoRetorno: "",
            observaciones: ""
    });


        /*
            Actualizar tabla
        */

        renderizarFoliosEnvio();


        /*
            Actualizar totales
        */

        actualizarResumenEnvio();


        /*
            Limpiar campo
        */

        folioInput.value = "";

        folioInput.focus();


        /*
            Mensaje correcto
        */

        mostrarMensajeFolioEnvio(
            `✅ Folio válido: ${folio}`
        );


    } catch (error) {

        console.error(
            "Error validando folio:",
            error
        );


        mostrarMensajeFolioEnvio(
            "❌ No fue posible validar el folio. Verifica tu conexión."
        );

    }

}


/* =====================================================
   IDENTIFICAR ESTRUCTURA DEL FOLIO
===================================================== */

function identificarTipoFolio(
    folio,
    estructuraAppsScript = ""
) {

    const valor =
        String(
            estructuraAppsScript ||
            ""
        )
        .trim()
        .toUpperCase();


    /*
        Primero intentamos utilizar
        la estructura que nos devuelve
        Apps Script.
    */

    if (
        valor === "G2N" ||
        valor === "G2 NACIONAL" ||
        valor === "G2 NACIONAL"
    ) {

        return {

            codigo: "G2N",

            nombre: "G2 Nacional"

        };

    }


    if (
    valor === "G2C" ||
    valor === "G2I" ||
    valor === "G2 IMPORTADA"
) {

    return {

        codigo: "G2I",

        nombre: "G2 Importada"

    };

}


    if (
        valor === "G4Y" ||
        valor === "G4-Y"
    ) {

        return {

            codigo: "G4Y",

            nombre: "G4-Y"

        };

    }


    if (
        valor === "G4B" ||
        valor === "G4-B"
    ) {

        return {

            codigo: "G4B",

            nombre: "G4-B"

        };

    }


    if (
        valor === "ATV" ||
        valor.includes("CUATRIMOTO")
    ) {

        return {

            codigo: "ATV",

            nombre: "ATV (Cuatrimoto)"

        };

    }


    /*
        Si Apps Script no devolvió
        estructura, usamos el prefijo
        del folio como respaldo.
    */

    const prefijo =
        String(folio)
            .trim()
            .toUpperCase()
            .split("-")[0];


    if (prefijo === "G2N") {

        return {

            codigo: "G2N",

            nombre: "G2 Nacional"

        };

    }


    if (
    prefijo === "G2C" ||
    prefijo === "G2I"
) {

    return {

        codigo: "G2I",

        nombre: "G2 Importada"

    };

}


    if (prefijo === "G4Y") {

        return {

            codigo: "G4Y",

            nombre: "G4-Y"

        };

    }


    if (prefijo === "G4B") {

        return {

            codigo: "G4B",

            nombre: "G4-B"

        };

    }


    if (prefijo === "ATV") {

        return {

            codigo: "ATV",

            nombre: "ATV (Cuatrimoto)"

        };

    }


    return null;

}


/* =====================================================
   RENDERIZAR TABLA DE FOLIOS
===================================================== */

function renderizarFoliosEnvio() {

    const tbody =
        document.getElementById(
            "tablaFoliosEnvio"
        );

    if (!tbody) return;

    tbody.innerHTML = "";

    foliosEnvio.forEach(
        (item, index) => {

            const fila =
                document.createElement(
                    "tr"
                );

            fila.innerHTML = `

                <td>
                    ${index + 1}
                </td>

                <td>
                    ${item.folio}
                </td>

                <td>
                    ${item.nombre}
                </td>

                <td>
                    ${item.cantidad}
                </td>

                <td>
                    <input
                        type="text"
                        class="tipo-estructura-envio"
                        value="${item.tipo}"
                        readonly>
                </td>

                <td>
                    <select
                        class="nuevo-retorno-envio"
                        data-index="${index}">

                        <option
                            value=""
                            ${item.nuevoRetorno === "" ? "selected" : ""}>
                            Seleccionar
                        </option>

                        <option
                            value="NUEVO"
                            ${item.nuevoRetorno === "NUEVO" ? "selected" : ""}>
                            Nuevo
                        </option>

                        <option
                            value="RETORNO"
                            ${item.nuevoRetorno === "RETORNO" ? "selected" : ""}>
                            Retorno
                        </option>

                    </select>
                </td>

                <td>
                    <input
                        type="text"
                        class="observaciones-envio"
                        data-index="${index}"
                        value="${item.observaciones || ""}"
                        placeholder="Observaciones"
                        list="opcionesObservacionesEnvio">
                </td>

                <td>

                    <button
                        type="button"
                        class="btn-eliminar-folio-envio"
                        data-index="${index}">

                        🗑️

                    </button>

                </td>

            `;

            tbody.appendChild(
                fila
            );

        }
    );

}


/* =====================================================
   GUARDAR DATOS ADICIONALES DE CADA FOLIO
===================================================== */

document.addEventListener(
    "change",
    (e) => {

        const select =
            e.target.closest(
                ".nuevo-retorno-envio"
            );

        if (!select) return;

        const index =
            Number(
                select.dataset.index
            );

        if (
            Number.isNaN(index) ||
            !foliosEnvio[index]
        ) {
            return;
        }

        foliosEnvio[index].nuevoRetorno =
            select.value;

    }
);


document.addEventListener(
    "input",
    (e) => {

        const input =
            e.target.closest(
                ".observaciones-envio"
            );

        if (!input) return;

        const index =
            Number(
                input.dataset.index
            );

        if (
            Number.isNaN(index) ||
            !foliosEnvio[index]
        ) {
            return;
        }

        foliosEnvio[index].observaciones =
            input.value;

    }
);


/* =====================================================
   ELIMINAR FOLIO DEL ENVÍO
===================================================== */

document.addEventListener(
    "click",
    (e) => {

        const boton =
            e.target.closest(
                ".btn-eliminar-folio-envio"
            );


        if (!boton) return;


        const index =
            Number(
                boton.dataset.index
            );


        if (
            Number.isNaN(index)
        ) {

            return;

        }


        foliosEnvio.splice(
            index,
            1
        );


        renderizarFoliosEnvio();

        actualizarResumenEnvio();

    }
);


/* =====================================================
   ACTUALIZAR RESUMEN
===================================================== */

function actualizarResumenEnvio() {

    let g2Nacional = 0;

    let g2Importada = 0;

    let g4Y = 0;

    let g4B = 0;

    let atv = 0;


    foliosEnvio.forEach(
        item => {

            switch (
                item.tipo
            ) {

                case "G2N":

                    g2Nacional +=
                        item.cantidad;

                    break;


                case "G2I":

                    g2Importada +=
                        item.cantidad;

                    break;


                case "G4Y":

                    g4Y +=
                        item.cantidad;

                    break;


                case "G4B":

                    g4B +=
                        item.cantidad;

                    break;


                case "ATV":

                    atv +=
                        item.cantidad;

                    break;

            }

        }
    );


    const total =
        g2Nacional +
        g2Importada +
        g4Y +
        g4B +
        atv;


    document.getElementById(
        "envioG2Nacional"
    ).textContent =
        g2Nacional;


    document.getElementById(
        "envioG2Importada"
    ).textContent =
        g2Importada;


    document.getElementById(
        "envioG4Y"
    ).textContent =
        g4Y;


    document.getElementById(
        "envioG4B"
    ).textContent =
        g4B;


    document.getElementById(
        "envioATV"
    ).textContent =
        atv;


    document.getElementById(
        "envioCantidadTotal"
    ).textContent =
        total;


    actualizarTotalTornilleria();

}


/* TORNILLERÍA */

const camposTornilleria = [

    "tornilloM6",

    "tornilloM8",

    "tornilloM8x55"

];


camposTornilleria.forEach(
    id => {

        const campo =
            document.getElementById(
                id
            );


        if (!campo) return;


        campo.addEventListener(
            "input",
            actualizarTotalTornilleria
        );

    }
);


function obtenerNumero(
    id
) {

    const campo =
        document.getElementById(
            id
        );


    if (!campo) return 0;


    const valor =
        Number(
            campo.value
        );


    return Number.isFinite(valor)
        ? valor
        : 0;

}


function actualizarTotalTornilleria() {

    const m6 =
        obtenerNumero(
            "tornilloM6"
        );


    const m8 =
        obtenerNumero(
            "tornilloM8"
        );


    const m8x55 =
        obtenerNumero(
            "tornilloM8x55"
        );


    const total =
        m6 +
        m8 +
        m8x55;


    const elemento =
        document.getElementById(
            "totalTornilleria"
        );


    if (elemento) {

        elemento.textContent =
            total;

    }


    actualizarEstadoBotonEnvio();

}


/* HABILITAR / DESHABILITAR ENVIAR */

function actualizarEstadoBotonEnvio() {

    const boton =
        document.getElementById(
            "btnEnviarEstructuras"
        );

    if (!boton) return;

    const cedi =
        document.getElementById(
            "envioCedi"
        )?.value;

    const fecha =
        document.getElementById(
            "fechaEnvio"
        )?.value;

    const marchamo =
        document.getElementById(
            "numeroMarchamo"
        )?.value.trim();

    /*
        Para poder enviar necesitamos:

        CEDI
        Fecha
        Al menos un folio
        Marchamo
        PDF oficial generado
    */

    boton.disabled =
    !cedi ||
    !fecha ||
    foliosEnvio.length === 0 ||
    !marchamo;
}


/* =====================================================
   EVENTOS DE CAMPOS DEL ENVÍO
===================================================== */

[
    "envioCedi",
    "fechaEnvio",
    "numeroMarchamo"

].forEach(
    id => {

        const campo =
            document.getElementById(
                id
            );


        if (!campo) return;


        campo.addEventListener(
            "input",
            actualizarEstadoBotonEnvio
        );


        campo.addEventListener(
            "change",
            actualizarEstadoBotonEnvio
        );

    }
);


/* =====================================================
   MENSAJE DE FOLIO
===================================================== */

function mostrarMensajeFolioEnvio(
    texto
) {

    const mensaje =
        document.getElementById(
            "mensajeFolioEnvio"
        );


    if (!mensaje) return;


    mensaje.textContent =
        texto;


    mensaje.classList.remove(
        "oculto"
    );


    clearTimeout(
        window.timeoutMensajeFolioEnvio
    );


    window.timeoutMensajeFolioEnvio =
        setTimeout(
            () => {

                mensaje.classList.add(
                    "oculto"
                );

                mensaje.textContent =
                    "";

            },

            3000
        );

}

/* =====================================================
   FIRMAS DIGITALES DEL ENVÍO
===================================================== */

function prepararFirmaCanvas(idCanvas) {

    const canvas =
        document.getElementById(idCanvas);

    if (!canvas) return;

    const ctx =
        canvas.getContext("2d");

    let dibujando = false;

    function obtenerPosicion(e) {

        const rect =
            canvas.getBoundingClientRect();

        const escalaX =
            canvas.width / rect.width;

        const escalaY =
            canvas.height / rect.height;

        let clienteX;
        let clienteY;

        if (e.touches && e.touches.length > 0) {

            clienteX =
                e.touches[0].clientX;

            clienteY =
                e.touches[0].clientY;

        } else {

            clienteX =
                e.clientX;

            clienteY =
                e.clientY;

        }

        return {
            x:
                (clienteX - rect.left) *
                escalaX,

            y:
                (clienteY - rect.top) *
                escalaY
        };

    }


    function comenzarFirma(e) {

        e.preventDefault();

        dibujando = true;

        const posicion =
            obtenerPosicion(e);

        ctx.beginPath();

        ctx.moveTo(
            posicion.x,
            posicion.y
        );

    }


    function dibujarFirma(e) {

        if (!dibujando) return;

        e.preventDefault();

        const posicion =
            obtenerPosicion(e);

        ctx.lineTo(
            posicion.x,
            posicion.y
        );

        ctx.stroke();

    }


    function terminarFirma(e) {

        if (!dibujando) return;

        e.preventDefault();

        dibujando = false;

        ctx.closePath();

    }


    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#000000";


    /* MOUSE */

    canvas.addEventListener(
        "mousedown",
        comenzarFirma
    );

    canvas.addEventListener(
        "mousemove",
        dibujarFirma
    );

    canvas.addEventListener(
        "mouseup",
        terminarFirma
    );

    canvas.addEventListener(
        "mouseleave",
        terminarFirma
    );


    /* TOUCH */

    canvas.addEventListener(
        "touchstart",
        comenzarFirma,
        { passive: false }
    );

    canvas.addEventListener(
        "touchmove",
        dibujarFirma,
        { passive: false }
    );

    canvas.addEventListener(
        "touchend",
        terminarFirma,
        { passive: false }
    );

}


/* PREPARAR LAS DOS FIRMAS DIGITALES */

prepararFirmaCanvas(
    "firmaGerente"
);

prepararFirmaCanvas(
    "firmaJefeEstructuras"
);


/* =====================================================
   LIMPIAR FIRMAS
===================================================== */

document.addEventListener(
    "click",
    (e) => {

        const boton =
            e.target.closest(
                ".btn-limpiar-firma"
            );

        if (!boton) return;

        const idCanvas =
            boton.dataset.firma;

        const canvas =
            document.getElementById(
                idCanvas
            );

        if (!canvas) return;

        const ctx =
            canvas.getContext("2d");

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

    }
);


/* =====================================================
   LIMPIAR ENVÍO
===================================================== */

function limpiarEnvioEstructuras() {

    foliosEnvio = [];

    pdfEnvioGenerado = false;

    renderizarFoliosEnvio();

    actualizarResumenEnvio();


    const folio =
        document.getElementById(
            "folioEnvio"
        );


    if (folio) {

        folio.value = "";

    }


    const marchamo =
        document.getElementById(
            "numeroMarchamo"
        );


    if (marchamo) {

        marchamo.value = "";

    }


    const tornillos = [

        "tornilloM6",

        "tornilloM8",

        "tornilloM8x55"

    ];


    tornillos.forEach(
        id => {

            const campo =
                document.getElementById(
                    id
                );


            if (campo) {

                campo.value = 0;

            }

        }
    );

    actualizarTotalTornilleria();

    actualizarEstadoBotonEnvio();

}


/* =====================================================
   BOTÓN ENVIAR
===================================================== */

const btnEnviarEstructuras =
    document.getElementById(
        "btnEnviarEstructuras"
    );


if (btnEnviarEstructuras) {

    btnEnviarEstructuras.addEventListener(
        "click",
        enviarEstructuras
    );

}


async function enviarEstructuras() {

    const cedi =
        document.getElementById(
            "envioCedi"
        ).value;


    const fecha =
        document.getElementById(
            "fechaEnvio"
        ).value;


    const marchamo =
        document.getElementById(
            "numeroMarchamo"
        ).value.trim();


    if (!cedi) {

        alert(
            "Selecciona un CEDI."
        );

        return;

    }


    if (!fecha) {

        alert(
            "Selecciona la fecha de envío."
        );

        return;

    }


    if (
        foliosEnvio.length === 0
    ) {

        alert(
            "Agrega al menos un folio."
        );

        return;

    }


    if (!marchamo) {

        alert(
            "Captura el número de marchamo."
        );

        return;

    }

    const boton =
        document.getElementById(
            "btnEnviarEstructuras"
        );


            boton.disabled = true;

boton.textContent =
    "GENERANDO PDF...";

try {

    // ==========================================
    // GENERAR PDF
    // ==========================================

    const pdfGenerado =
        await generarPDFEnvio();

    if (
        !pdfGenerado ||
        !pdfEnvioBase64
    ) {

        throw new Error(
            "No se pudo generar el PDF del envío."
        );

    }

    // Evitar que el botón se reactive
    // mientras se realiza el envío
    boton.disabled = true;

    boton.textContent =
        "ENVIANDO...";

        


        // ==========================================
        // DATOS DEL ENVÍO
        // ==========================================

        const datosEnvio = {

            tipoOperacion:
                "ENVIO_ESTRUCTURAS",

            cedi,

            fecha,

            folios:
                foliosEnvio,

            pdfBase64:
                pdfEnvioBase64,

            tornilloM6:
                obtenerNumero(
                    "tornilloM6"
                ),

            tornilloM8:
                obtenerNumero(
                    "tornilloM8"
                ),

            tornilloM8x55:
                obtenerNumero(
                    "tornilloM8x55"
                ),

            marchamo

        };


        console.log(
            "ENVIANDO:",
            datosEnvio
        );


        // ==========================================
        // ENVIAR A APPS SCRIPT
        // ==========================================

        const response =
            await fetch(
                URL_API,
                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "text/plain;charset=utf-8"

                    },

                    body:
                        JSON.stringify(
                            datosEnvio
                        )

                }
            );


        const resultado =
            await response.json();


        console.log(
            "RESPUESTA APPS SCRIPT:",
            resultado
        );


        // ==========================================
        // ERROR
        // ==========================================

        if (
            !resultado.success
        ) {

            throw new Error(
                resultado.mensaje ||
                "No se pudo registrar el envío."
            );

        }


        // ==========================================
        // ÉXITO
        // ==========================================

        alert(
            "✅ Envío registrado correctamente.\n\n" +

            "Folios: " +
            resultado.folios.length +

            "\nEstructuras: " +
            resultado.cantidadTotal +

            "\nTornillería: " +
            resultado.totalTornilleria
        );


        // ==========================================
        // LIMPIAR FORMULARIO
        // ==========================================

        limpiarEnvioEstructuras();


    } catch (error) {

        console.error(
            "Error al enviar estructuras:",
            error
        );


        alert(
            "❌ No se pudo registrar el envío.\n\n" +
            error.message
        );


            } finally {

            boton.textContent =
                "📄 ENVIAR Y GENERAR PDF";

            actualizarEstadoBotonEnvio();

        }

}

            function obtenerFirmaRecortada(canvas) {

                const ctx = canvas.getContext("2d");

                const datos = ctx.getImageData(
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                let minX = canvas.width;
                let minY = canvas.height;
                let maxX = 0;
                let maxY = 0;

                for (let y = 0; y < canvas.height; y++) {

                    for (let x = 0; x < canvas.width; x++) {

                        const i =
                            (y * canvas.width + x) * 4;

                        const r = datos.data[i];
                        const g = datos.data[i + 1];
                        const b = datos.data[i + 2];

                        // Detectar trazos oscuros
                        if (
                            r < 200 ||
                            g < 200 ||
                            b < 200
                        ) {

                            if (x < minX) minX = x;
                            if (y < minY) minY = y;
                            if (x > maxX) maxX = x;
                            if (y > maxY) maxY = y;

                        }

                    }

                }

                // Si no hay firma
                if (
                    minX >= maxX ||
                    minY >= maxY
                ) {
                    return null;
                }

                const margen = 10;

                minX = Math.max(0, minX - margen);
                minY = Math.max(0, minY - margen);

                maxX = Math.min(
                    canvas.width,
                    maxX + margen
                );

                maxY = Math.min(
                    canvas.height,
                    maxY + margen
                );

                const ancho = maxX - minX;
                const alto = maxY - minY;

                const recorte =
                    document.createElement("canvas");

                recorte.width = ancho;
                recorte.height = alto;

                const ctxRecorte =
                    recorte.getContext("2d");

                ctxRecorte.fillStyle = "#ffffff";

                ctxRecorte.fillRect(
                    0,
                    0,
                    ancho,
                    alto
                );

                ctxRecorte.drawImage(
                    canvas,
                    minX,
                    minY,
                    ancho,
                    alto,
                    0,
                    0,
                    ancho,
                    alto
                );

                return recorte.toDataURL("image/png");
            }

async function generarPDFEnvio() {

    try {

        if (!window.jspdf) {
            alert("No se pudo cargar jsPDF.");
            return;
        }

        await montserratCargada;

        const { jsPDF } = window.jspdf;

        const doc = new jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: "letter"
        });


        // =====================================================
        // DATOS
        // =====================================================

        const fecha =
            document.getElementById("fechaEnvio")?.value || "";

        const marchamo =
            document.getElementById("numeroMarchamo")?.value || "";

        const cedi =
            document.getElementById("envioCedi")?.value || "";


        const transporte =
            document.getElementById("transportePDF")?.value || "";

        const operador =
            document.getElementById("operadorPDF")?.value || "";

        const placas =
            document.getElementById("placasPDF")?.value || "";

        const tipoCaja =
            document.getElementById("tipoCajaPDF")?.value || "";

        const horaLlegada =
            document.getElementById("horaLlegadaPDF")?.value || "";

        const horaSalida =
            document.getElementById("horaSalidaPDF")?.value || "";


        // =====================================================
        // FECHA
        // =====================================================

        let fechaFormateada = fecha;

        if (fecha) {

            const partes = fecha.split("-");

            if (partes.length === 3) {

                fechaFormateada =
                    `${partes[2]}/${partes[1]}/${partes[0]}`;

            }

        }


        // =====================================================
        // CONFIGURACIÓN GENERAL
        // =====================================================

        const margen = 12;

        const anchoPagina =
            doc.internal.pageSize.getWidth();

        const altoPagina =
            doc.internal.pageSize.getHeight();


        doc.setTextColor(0, 0, 0);

        doc.setDrawColor(0, 0, 0);

        doc.setLineWidth(0.25);


        // =====================================================
        // TÍTULO
        // =====================================================

        doc.setFont("Montserrat", "bold");

        doc.setFontSize(13);

        doc.text(
            "RECOLECCIÓN DE ESTRUCTURAS CEDIS VENTO",
            anchoPagina / 2,
            15,
            {
                align: "center"
            }
        );


        // =====================================================
        // FECHA Y MARCHAMO
        // =====================================================

        doc.setFontSize(9);

        doc.text(
            `Fecha: ${fechaFormateada}`,
            55,
            25,
            {
                align: "center"
            }
        );


        doc.text(
            `Folio de marchamo: ${marchamo}`,
            145,
            25,
            {
                align: "center"
            }
        );


        // =====================================================
        // SOLICITANTE / UBICACIÓN
        // =====================================================

        doc.text(
            "Solicitante: INGRID MEDINA",
            62,
            35,
            {
                align: "center"
            }
        );


        doc.text(
            `Ubicación: ${cedi}`,
            150,
            35,
            {
                align: "center"
            }
        );


        // =====================================================
        // ÁREA
        // =====================================================

        doc.text(
            "Área: CEDIS",
            margen,
            45
        );


        // =====================================================
        // TEXTO INTRODUCTORIO
        // =====================================================

        doc.setFont(
            "Montserrat",
            "normal"
        );

        doc.setFontSize(8.5);

        doc.text(
            "Se realiza recolección de la siguiente cantidad de estructuras:",
            margen,
            53
        );


        // =====================================================
        // COMPOSICIÓN DE ESTRUCTURAS
        // =====================================================

        const componentes = {

            G2N: {
                BASE: 1,
                TAPA: 1,
                POSTE: 2,
                H: 2,
                TRAVESAÑO: 0
            },

            G2I: {
                BASE: 1,
                TAPA: 1,
                POSTE: 2,
                H: 2,
                TRAVESAÑO: 0
            },

            G2C: {
                BASE: 1,
                TAPA: 1,
                POSTE: 2,
                H: 2,
                TRAVESAÑO: 0
            },

            G4Y: {
                TAPA: 1,
                BASE: 1,
                POSTE: 2,
                H: 2,
                TRAVESAÑO: 0
            },

            G4B: {
                TAPA: 1,
                BASE: 1,
                POSTE: 2,
                H: 2,
                TRAVESAÑO: 0
            },

            ATV: {
                BASE: 1,
                TAPA: 1,
                POSTE: 4,
                H: 2,
                TRAVESAÑO: 2
            }

        };


        // =====================================================
        // AGRUPAR TIPOS
        // =====================================================

        const agrupados = {};


        foliosEnvio.forEach(pieza => {

            const tipo =
                String(pieza.tipo || "")
                    .trim()
                    .toUpperCase();


            if (!agrupados[tipo]) {

                agrupados[tipo] = {

                    tipo: tipo,

                    cantidad: 0,

                    nuevoRetorno:
                        pieza.nuevoRetorno || "",

                    observaciones:
                        pieza.observaciones || ""

                };

            }


            agrupados[tipo].cantidad +=
                Number(pieza.cantidad) || 0;


            if (
                pieza.nuevoRetorno &&
                agrupados[tipo].nuevoRetorno &&
                pieza.nuevoRetorno !==
                agrupados[tipo].nuevoRetorno
            ) {

                agrupados[tipo].nuevoRetorno =
                    "MIXTO";

            }


            if (
                pieza.observaciones &&
                agrupados[tipo].observaciones &&
                pieza.observaciones !==
                agrupados[tipo].observaciones
            ) {

                agrupados[tipo].observaciones =
                    "VARIAS";

            }

        });


        // =====================================================
        // CREAR FILAS
        // =====================================================

        const filas = [];

        let numeroItem = 1;


        Object.values(agrupados).forEach(grupo => {

            const composicion =
                componentes[grupo.tipo];


            if (!composicion) {

                filas.push([

                    numeroItem++,

                    grupo.tipo,

                    grupo.cantidad,

                    grupo.tipo,

                    grupo.nuevoRetorno,

                    grupo.observaciones

                ]);

                return;

            }


            Object.entries(composicion).forEach(
                ([componente, multiplicador]) => {

                    if (
                        multiplicador === 0
                    ) {
                        return;
                    }


                    const cantidad =
                        grupo.cantidad *
                        multiplicador;


                    filas.push([

                        numeroItem++,

                        componente,

                        cantidad,

                        grupo.tipo,

                        grupo.nuevoRetorno,

                        grupo.observaciones

                    ]);

                }
            );

        });


        // =====================================================
        // TORNILLERÍA
        // =====================================================

        const m6 =
            obtenerNumero("tornilloM6");

        const m8 =
            obtenerNumero("tornilloM8");

        const m8x55 =
            obtenerNumero("tornilloM8x55");


        /*
            Para conservar el estilo del formato original,
            mostramos la tornillería como filas adicionales
            únicamente cuando tenga cantidad.
        */

        if (m6 > 0) {

            filas.push([

                numeroItem++,

                "TORNILLO M6",

                m6,

                "",

                "RETORNO",

                ""

            ]);

        }


        if (m8 > 0) {

            filas.push([

                numeroItem++,

                "TORNILLO M8",

                m8,

                "",

                "RETORNO",

                ""

            ]);

        }


        if (m8x55 > 0) {

            filas.push([

                numeroItem++,

                "TORNILLO M8x55",

                m8x55,

                "",

                "RETORNO",

                ""

            ]);

        }


        // =====================================================
        // TABLA PRINCIPAL
        // =====================================================

        doc.autoTable({

            startY: 57,

            margin: {
                left: margen,
                right: margen
            },

            head: [[

                "ITEM",

                "ARTÍCULO (DESCRIPCIÓN)",

                "CANTIDAD",

                "TIPO",

                "NUEVO Y/O RETORNO",

                "OBSERVACIONES"

            ]],

            body: filas,

            theme: "grid",

            styles: {

                font: "helvetica",

                fontSize:
                    7.5,

                textColor:
                    [0, 0, 0],

                lineColor:
                    [0, 0, 0],

                lineWidth:
                    0.5,

                cellPadding:
                    1.8,

                valign:
                    "middle"

            },

            headStyles: {

                fontStyle:
                    "bold",

                fontSize:
                    7.5,

                textColor:
                    [0, 0, 0],

                fillColor:
                    [190, 190, 190],

                lineColor:
                    [0, 0, 0],

                lineWidth:
                    0.5,

                halign:
                    "center",

                valign:
                    "middle"

            },

            columnStyles: {

                0: {
                    cellWidth: 10,
                    halign: "center"
                },

                1: {
                    cellWidth: 52,
                    halign: "center"
                },

                2: {
                    cellWidth: 22,
                    halign: "center"
                },

                3: {
                    cellWidth: 18,
                    halign: "center"
                },

                4: {
                    cellWidth: 38,
                    halign: "center"
                },

                5: {
                    cellWidth: 48
                }

            }

        });


        // =====================================================
        // POSICIÓN DESPUÉS DE TABLA
        // =====================================================

        let y =
            doc.lastAutoTable.finalY + 4;


        // =====================================================
        // DATOS DE IDENTIFICACIÓN DEL TRANSPORTE
        // =====================================================

        doc.setFont(
            "Montserrat",
            "normal"
        );

        doc.setFontSize(8.5);

        doc.text(
            "Datos de identificación del transporte:",
            margen,
            y
        );


        y += 3;


        // =====================================================
        // TABLA TRANSPORTE
        // =====================================================

        doc.autoTable({

            startY: y,

            margin: {
                left: margen,
                right: margen
            },

            head: [[

                "Transporte",

                "Nombre del operador",

                "Placas del transporte",

                "Tipo de caja"

            ]],

            body: [[

                transporte,

                operador,

                placas,

                tipoCaja

            ]],

            theme: "grid",

            styles: {

                font:
                    "Montserrat",

                fontSize:
                    7.5,

                textColor:
                    [0, 0, 0],

                lineColor:
                    [0, 0, 0],

                lineWidth:
                    0.25,

                cellPadding:
                    2.2,

                halign:
                    "center",

                valign:
                    "middle"

            },

            headStyles: {

                fontStyle:
                    "bold",

                fillColor:
                    [255, 255, 255],

                textColor:
                    [0, 0, 0],

                halign:
                    "left"

            },

            columnStyles: {

                0: {
                    cellWidth: 47
                },

                1: {
                    cellWidth: 60
                },

                2: {
                    cellWidth: 47
                },

                3: {
                    cellWidth: 34
                }

            }

        });


        // =====================================================
        // HORARIOS / DESTINO
        // =====================================================

        y =
            doc.lastAutoTable.finalY + 4;


        doc.autoTable({

            startY: y,

            margin: {
                left: margen,
                right: margen
            },

            head: [[

                "Hora de llegada del transporte:",

                "Hora de salida del transporte:",

                "Destinatario:",

                "Destino:"

            ]],

            body: [[

                horaLlegada,

                horaSalida,

                "INGRID MEDINA",

                "TOLUCA PARK / NAVE 1 / ESTRUCTURAS"

            ]],

            theme: "grid",

            styles: {

                font:
                    "Montserrat",

                fontSize:
                    7.5,

                textColor:
                    [0, 0, 0],

                lineColor:
                    [0, 0, 0],

                lineWidth:
                    0.25,

                cellPadding:
                    2.2,

                halign:
                    "center",

                valign:
                    "middle"

            },

            headStyles: {

                fontStyle:
                    "bold",

                fillColor:
                    [255, 255, 255],

                textColor:
                    [0, 0, 0],

                halign:
                    "left"

            },

            columnStyles: {

                0: {
                    cellWidth: 47
                },

                1: {
                    cellWidth: 60
                },

                2: {
                    cellWidth: 47
                },

                3: {
                    cellWidth: 34
                }

            }

        });


        // =====================================================
        // FIRMAS
        // =====================================================

        y =
            doc.lastAutoTable.finalY + 4;

        const canvasGerente =
            document.getElementById(
                "firmaGerente"
            );

        const canvasJefe =
            document.getElementById(
                "firmaJefeEstructuras"
            );

        // Nombres capturados en el formulario
        const nombreGerente =
            document.getElementById(
                "nombreGerenteEnvio"
            )?.value.trim() || "";

        const nombreJefe =
            document.getElementById(
                "nombreJefeEstructurasEnvio"
            )?.value.trim() || "";

                /*
            La firma del colaborador que recibe
            permanece vacía.
        */


        doc.autoTable({

            startY: y,

            margin: {
                left: margen,
                right: margen
            },

            head: [[

                "NOMBRE Y FIRMA DEL GERENTE DEL ÁREA",

                "NOMBRE Y FIRMA DEL COLABORADOR QUE RECIBE",

                "NOMBRE Y FIRMA DEL JEFE DE ESTRUCTURAS METÁLICAS"

            ]],

            body: [[

                "",

                "",

                ""

            ]],

            theme: "grid",

            styles: {

                font:
                    "Montserrat",

                fontSize:
                    7,

                textColor:
                    [0, 0, 0],

                lineColor:
                    [0, 0, 0],

                lineWidth:
                    0.25,

                cellPadding:
                    2,

                halign:
                    "center",

                valign:
                    "middle",

                minCellHeight: 25,
                    

            },

            rowPageBreak: "avoid",
            pageBreak: "avoid",

            headStyles: {

                fontStyle:
                    "bold",

                fontSize:
                    9,

                fillColor:
                    [255, 255, 255],

                textColor:
                    [0, 0, 0],

                halign:
                    "center",

                valign:
                    "middle"

            },

            columnStyles: {

                0: {
                    cellWidth: 66
                },

                1: {
                    cellWidth: 66
                },

                2: {
                    cellWidth: 56
                }

            },

            didDrawCell: function(data) {

                if (
                    data.section !== "body" ||
                    data.row.index !== 0
                ) {
                    return;
                }

                // ==========================================
                // NOMBRES
                // ==========================================

                if (
                    data.column.index === 0 &&
                    nombreGerente
                ) {

                    doc.setFont(
                        "Montserrat",
                        "normal"
                    );

                    doc.setFontSize(9);

                    doc.text(
                        nombreGerente,
                        data.cell.x +
                            data.cell.width / 2,
                        data.cell.y + 7,
                        {
                            align: "center"
                        }
                    );

                }


                if (
                    data.column.index === 2 &&
                    nombreJefe
                ) {

                    doc.setFont(
                        "Montserrat",
                        "normal"
                    );

                    doc.setFontSize(9);

                    doc.text(
                        nombreJefe,
                        data.cell.x +
                            data.cell.width / 2,
                        data.cell.y + 7,
                        {
                            align: "center"
                        }
                    );

                }

                // ==========================================
                // FIRMA GERENTE
                // ==========================================

                if (
                    data.column.index === 0 &&
                    canvasGerente
                ) {

                    const firmaGerente =
                        obtenerFirmaRecortada(
                            canvasGerente
                        );

                    if (firmaGerente) {

                        doc.addImage(
                            firmaGerente,
                            "PNG",

                            data.cell.x + 7,
                            data.cell.y + 16,

                            data.cell.width - 14,
                            8
                        );

                    }

                }


                // ==========================================
                // FIRMA JEFE
                // ==========================================

                if (
                    data.column.index === 2 &&
                    canvasJefe
                ) {

                    const firmaJefe =
                        obtenerFirmaRecortada(
                            canvasJefe
                        );

                    if (firmaJefe) {

                        doc.addImage(
                            firmaJefe,
                            "PNG",

                            data.cell.x + 7,
                            data.cell.y + 16,

                            data.cell.width - 14,
                            8
                        );

                    }

                }

            }

        });


        // =====================================================
        // NÚMERO DE DOCUMENTO
        // =====================================================

        doc.setFont(
            "helvetica",
            "bold"
        );

        doc.setFontSize(7.5);

        doc.text(

            "Número de documento VNA-ESMT-FM011 REV001",

            anchoPagina / 2,

            altoPagina - 9,

            {
                align: "center"
            }

        );


        // GENERAR BLOB DEL PDF
            const blob = doc.output("blob");

            // Abrir vista previa del PDF
            const url = URL.createObjectURL(blob);
            window.open(url, "_blank");

            // CONVERTIR PDF A BASE64
            const reader = new FileReader();

            await new Promise((resolve, reject) => {

                reader.onloadend = () => {

                    pdfEnvioBase64 =
                        reader.result.split(",")[1];

                    console.log(
                        "✅ PDF convertido a Base64:",
                        pdfEnvioBase64.length
                    );

                    resolve();
                };

                reader.onerror = reject;

                reader.readAsDataURL(blob);
            });

            // Marcamos que ya existe un PDF generado
            pdfEnvioGenerado = true;

            actualizarEstadoBotonEnvio();

            console.log(
                "PDF de envío generado correctamente."
            );

            return true;

        

    } catch (error) {

        console.error(
            "Error al generar PDF de envío:",
            error
        );


        alert(
            "No se pudo generar el PDF de envío."
        );

    }

}