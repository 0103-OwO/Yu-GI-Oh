const API_URL = "https://db.ygoprodeck.com/api/v7/cardinfo.php";

const contenedor = document.getElementById("contenedor-productos");
const inputBusqueda = document.getElementById("input-busqueda");
const filtroCategoria = document.getElementById("filtro-categoria");

const btnAnterior = document.getElementById("btn-anterior");
const btnSiguiente = document.getElementById("btn-siguiente");
const numeroPagina = document.getElementById("numero-pagina");

let todasCartas = [];
let cartasFiltradas = [];

let paginaActual = 1;
const cartasPorPagina = 10;

async function cargarCartas() {
    try {
        const res = await fetch(API_URL);
        const data = await res.json();

        todasCartas = data.data;
        cartasFiltradas = [...todasCartas];

        cargarCategorias();
        mostrarCartas();

    } catch (error) {
        console.error(error);
        contenedor.innerHTML = "<p>Error al cargar cartas</p>";
    }
}

function cargarCategorias() {

    const tiposUnicos = [...new Set(todasCartas.map(c => c.type))];
    tiposUnicos.sort();

    tiposUnicos.forEach(tipo => {
        const option = document.createElement("option");
        option.value = tipo;
        option.textContent = tipo;
        filtroCategoria.appendChild(option);
    });
}

function mostrarCartas() {

    contenedor.innerHTML = "";

    const inicio = (paginaActual - 1) * cartasPorPagina;
    const fin = inicio + cartasPorPagina;

    const cartasPagina = cartasFiltradas.slice(inicio, fin);

    cartasPagina.forEach(carta => {

        const card = document.createElement("div");
        card.classList.add("practice-card");

        const imagen = carta.card_images?.[0]?.image_url_small || "";

        card.innerHTML = `
            <img src="${imagen}" width="120px">
            <h3><Strong>Nombre: </Strong>${carta.name}</h3>
            <p><strong>Tipo:</strong> ${carta.type}</p>
            <p style="font-size: 0.8rem;">
            <Strong>Descripción: </Strong>    ${carta.desc.substring(0, 80)}...
            </p>
        `;

        contenedor.appendChild(card);
    });

    numeroPagina.textContent =
        `Página ${paginaActual} de ${Math.ceil(cartasFiltradas.length / cartasPorPagina)}`;

    actualizarBotones();
}

function aplicarFiltros() {

    const texto = inputBusqueda.value.toLowerCase();
    const categoria = filtroCategoria.value;

    cartasFiltradas = todasCartas.filter(carta => {

        const coincideNombre = carta.name.toLowerCase().includes(texto);
        const coincideCategoria =
            categoria === "" || carta.type === categoria;

        return coincideNombre && coincideCategoria;
    });

    paginaActual = 1;
    mostrarCartas();
}

function actualizarBotones() {

    const totalPaginas = Math.ceil(cartasFiltradas.length / cartasPorPagina);

    btnAnterior.disabled = paginaActual === 1;
    btnSiguiente.disabled = paginaActual === totalPaginas;
}

inputBusqueda.addEventListener("input", aplicarFiltros);
filtroCategoria.addEventListener("change", aplicarFiltros);

btnAnterior.addEventListener("click", () => {
    if (paginaActual > 1) {
        paginaActual--;
        mostrarCartas();
    }
});

btnSiguiente.addEventListener("click", () => {
    const totalPaginas = Math.ceil(cartasFiltradas.length / cartasPorPagina);
    if (paginaActual < totalPaginas) {
        paginaActual++;
        mostrarCartas();
    }
});

cargarCartas();
