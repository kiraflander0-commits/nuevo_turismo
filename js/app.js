// Datos de ejemplo (paquetes, destinos, testimonios)
const paquetesData = [
    { id: 1, nombre: "Aventura Machu Picchu", destino: "Machu Picchu", duracion: 4, precio: 450, imagen: "https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&w=400" },
    { id: 2, nombre: "Premium Inca", destino: "Machu Picchu", duracion: 6, precio: 680, imagen: "https://images.pexels.com/photos/1658967/pexels-photo-1658967.jpeg?auto=compress&w=400" },
    { id: 3, nombre: "Todo Incluido Cancún", destino: "Cancún", duracion: 5, precio: 520, imagen: "https://images.pexels.com/photos/1450353/pexels-photo-1450353.jpeg?auto=compress&w=400" },
    { id: 4, nombre: "Romance en París", destino: "París", duracion: 7, precio: 890, imagen: "https://images.pexels.com/photos/338515/pexels-photo-338515.jpeg?auto=compress&w=400" }
];
const destinosData = [
    { id: 1, nombre: "Machu Picchu", pais: "Perú" },
    { id: 2, nombre: "Cancún", pais: "México" },
    { id: 3, nombre: "París", pais: "Francia" }
];
const testimoniosData = [
    { nombre: "María García", testimonio: "Experiencia increíble, todo perfecto.", imagen: "https://randomuser.me/api/portraits/women/1.jpg" },
    { nombre: "Carlos López", testimonio: "Los mejores precios y atención personalizada.", imagen: "https://randomuser.me/api/portraits/men/2.jpg" }
];

// Inicializar localStorage con datos por defecto
function initData() {
    if (!localStorage.getItem("paquetes")) {
        localStorage.setItem("paquetes", JSON.stringify(paquetesData));
    }
    if (!localStorage.getItem("destinos")) {
        localStorage.setItem("destinos", JSON.stringify(destinosData));
    }
    if (!localStorage.getItem("testimonios")) {
        localStorage.setItem("testimonios", JSON.stringify(testimoniosData));
    }
    if (!localStorage.getItem("usuarios")) {
        // Usuario de ejemplo
        const usuarios = [
            { id: 1, nombre: "Juan Pérez", email: "juan@example.com", password: "123456", telefono: "987654321", reservas: [] }
        ];
        localStorage.setItem("usuarios", JSON.stringify(usuarios));
    }
    if (!localStorage.getItem("admin")) {
        localStorage.setItem("admin", JSON.stringify({ user: "admin", pass: "admin123" }));
    }
}

// Helper: obtener usuario logueado
function getLoggedUser() {
    const logged = sessionStorage.getItem("usuario_logueado");
    return logged ? JSON.parse(logged) : null;
}

// Cerrar sesión
function logout() {
    sessionStorage.removeItem("usuario_logueado");
    window.location.href = "login.html";
}

// Cargar slider principal (si existe)
function initSlider() {
    if (document.querySelector('.hero')) {
        new Swiper('.hero', {
            loop: true,
            autoplay: { delay: 5000 },
            pagination: { el: '.swiper-pagination' },
            navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
            effect: 'fade'
        });
    }
}

// Cargar destinos en el menú desplegable y en la sección de destinos (en index.html)
function cargarDestinos() {
    const destinos = JSON.parse(localStorage.getItem("destinos"));
    const dropdown = document.querySelector('.dropdown-menu');
    const destinosGrid = document.querySelector('.destinos-grid');
    if (dropdown) {
        dropdown.innerHTML = destinos.map(d => `<li><a href="#" class="destino-link" data-id="${d.id}">${d.nombre} (${d.pais})</a></li>`).join('');
    }
    if (destinosGrid) {
        const imagenes = {
            'Machu Picchu': 'https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&w=400',
            'Cancún': 'https://images.pexels.com/photos/1450353/pexels-photo-1450353.jpeg?auto=compress&w=400',
            'París': 'https://images.pexels.com/photos/338515/pexels-photo-338515.jpeg?auto=compress&w=400'
        };
        destinosGrid.innerHTML = destinos.map(d => `
            <div class="destino-card" data-destino-id="${d.id}">
                <img src="${imagenes[d.nombre] || 'https://via.placeholder.com/400x250'}" alt="${d.nombre}">
                <div class="destino-info">
                    <h3>${d.nombre}</h3>
                    <p>${d.pais}</p>
                    <button class="btn-small ver-paquetes" data-destino-id="${d.id}">Ver Paquetes</button>
                </div>
            </div>
        `).join('');
        // Asignar eventos a los botones "Ver Paquetes"
        document.querySelectorAll('.ver-paquetes').forEach(btn => {
            btn.addEventListener('click', function(e) {
                const destinoId = this.getAttribute('data-destino-id');
                const destinoCard = this.closest('.destino-card');
                const nombreDestino = destinoCard.querySelector('h3').innerText;
                window.location.href = `dashboard.html?destino=${destinoId}&nombre=${encodeURIComponent(nombreDestino)}`;
            });
        });
    }
}

// Cargar paquetes en dashboard.html
function cargarPaquetesDashboard() {
    const container = document.getElementById('paquetesContainer');
    if (!container) return;
    const urlParams = new URLSearchParams(window.location.search);
    const destinoId = urlParams.get('destino');
    const paquetes = JSON.parse(localStorage.getItem("paquetes"));
    let filtrados = paquetes;
    if (destinoId) {
        const destinos = JSON.parse(localStorage.getItem("destinos"));
        const destino = destinos.find(d => d.id == destinoId);
        filtrados = paquetes.filter(p => p.destino === destino?.nombre);
        document.getElementById('tituloPaquetes').innerText = `🏷️ Paquetes en ${destino?.nombre}`;
    } else {
        document.getElementById('tituloPaquetes').innerText = '🏷️ Todos los Tours';
    }
    container.innerHTML = filtrados.map(p => `
        <div class="paquete-card">
            <img src="${p.imagen}" alt="${p.nombre}">
            <div class="paquete-info">
                <h3>${p.nombre}</h3>
                <p class="destino">${p.destino} • ${p.duracion} días</p>
                <p class="precio">S/ ${p.precio.toFixed(2)} <span>/ persona</span></p>
                <button class="btn-reservar" data-id="${p.id}" data-nombre="${p.nombre}" data-precio="${p.precio}">Reservar ahora</button>
            </div>
        </div>
    `).join('');
    // Reasignar eventos de reserva
    document.querySelectorAll('.btn-reservar').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            const nombre = this.getAttribute('data-nombre');
            const precio = parseFloat(this.getAttribute('data-precio'));
            abrirModalReserva(id, nombre, precio);
        });
    });
}

// Modal de reserva
function abrirModalReserva(paqueteId, nombre, precio) {
    const modal = document.getElementById('modalReserva');
    document.getElementById('paquete_id').value = paqueteId;
    document.getElementById('paquete_nombre').value = nombre;
    document.getElementById('resumenModal').innerHTML = `<div class="cost-summary">Total a pagar: S/ ${precio.toFixed(2)}</div>`;
    modal.style.display = 'flex';
}

// Función para reservar (se llama desde el formulario del modal)
function reservarPaquete(e) {
    e.preventDefault();
    const usuario = getLoggedUser();
    if (!usuario) { alert("Debes iniciar sesión"); window.location.href = "login.html"; return; }
    const paqueteId = parseInt(document.getElementById('paquete_id').value);
    const fechaViaje = document.getElementById('fecha_viaje').value;
    const numPersonas = parseInt(document.getElementById('num_personas_modal').value);
    const tipoPago = document.getElementById('tipo_pago').value;
    const paquetes = JSON.parse(localStorage.getItem("paquetes"));
    const paquete = paquetes.find(p => p.id === paqueteId);
    const costoTotal = paquete.precio * numPersonas;
    const nuevaReserva = {
        id: Date.now(),
        paquete_id: paqueteId,
        paquete_nombre: paquete.nombre,
        destino: paquete.destino,
        fecha_viaje: fechaViaje,
        num_personas: numPersonas,
        costo_total: costoTotal,
        estado: "confirmada",
        fecha_reserva: new Date().toISOString().split('T')[0]
    };
    usuario.reservas.push(nuevaReserva);
    // Actualizar en localStorage
    const usuarios = JSON.parse(localStorage.getItem("usuarios"));
    const index = usuarios.findIndex(u => u.id === usuario.id);
    usuarios[index] = usuario;
    localStorage.setItem("usuarios", JSON.stringify(usuarios));
    sessionStorage.setItem("usuario_logueado", JSON.stringify(usuario));
    alert("Reserva confirmada. ¡Disfruta tu viaje!");
    document.getElementById('modalReserva').style.display = 'none';
    cargarReservasUsuario(); // recargar tabla
}

// Cargar reservas del usuario en dashboard
function cargarReservasUsuario() {
    const usuario = getLoggedUser();
    const tbody = document.getElementById('reservasTableBody');
    if (!tbody || !usuario) return;
    tbody.innerHTML = usuario.reservas.map(r => `
        <tr>
            <td>${r.paquete_nombre}</td>
            <td>${r.destino}</td>
            <td>${r.fecha_viaje}</td>
            <td>${r.num_personas}</td>
            <td>S/ ${r.costo_total.toFixed(2)}</td>
            <td>${r.estado}</td>
        </tr>
    `).join('');
}

// Inicializar componentes según la página
document.addEventListener('DOMContentLoaded', () => {
    initData();
    initSlider();
    if (window.location.pathname.includes('index.html')) {
        cargarDestinos();
        // Cargar todos los paquetes en la sección de tours (si existe)
        if (document.getElementById('paquetesContainer')) {
            const paquetes = JSON.parse(localStorage.getItem("paquetes"));
            document.getElementById('paquetesContainer').innerHTML = paquetes.map(p => `
                <div class="paquete-card">
                    <img src="${p.imagen}">
                    <div class="paquete-info">
                        <h3>${p.nombre}</h3>
                        <p class="destino">${p.destino} • ${p.duracion} días</p>
                        <p class="precio">S/ ${p.precio.toFixed(2)}</p>
                        <a href="login.html" class="btn-reservar">Reservar ahora</a>
                    </div>
                </div>
            `).join('');
        }
        // Noticias estáticas
        const noticias = [
            { titulo: 'Nuevo destino: Tailandia', fecha: '12/06/2026', resumen: 'Playas exóticas y cultura milenaria.' },
            { titulo: 'Descuentos en cruceros', fecha: '10/06/2026', resumen: 'Hasta 30% en reservas anticipadas.' },
            { titulo: 'Guía de viaje 2026', fecha: '05/06/2026', resumen: 'Consejos para viajar seguro.' }
        ];
        const newsGrid = document.querySelector('.news-grid');
        if (newsGrid) {
            newsGrid.innerHTML = noticias.map(n => `
                <div class="news-card">
                    <h3>${n.titulo}</h3>
                    <span class="fecha">${n.fecha}</span>
                    <p>${n.resumen}</p>
                    <a href="#" class="leer-mas">Leer más →</a>
                </div>
            `).join('');
        }
    }
    if (window.location.pathname.includes('dashboard.html')) {
        const usuario = getLoggedUser();
        if (!usuario) { window.location.href = "login.html"; return; }
        document.getElementById('clienteNombre').innerText = `Bienvenido, ${usuario.nombre}`;
        cargarPaquetesDashboard();
        cargarReservasUsuario();
        // Configurar modal
        const modal = document.getElementById('modalReserva');
        const closeBtn = document.querySelector('.close');
        if (closeBtn) closeBtn.onclick = () => modal.style.display = 'none';
        window.onclick = (e) => { if (e.target == modal) modal.style.display = 'none'; };
        const form = document.getElementById('formReservaModal');
        if (form) form.addEventListener('submit', reservarPaquete);
    }
    if (window.location.pathname.includes('admin.html')) {
        // Verificar admin (simple)
        const adminSession = sessionStorage.getItem("admin_logueado");
        if (!adminSession) {
            const pass = prompt("Ingrese contraseña de administrador:");
            if (pass === "admin123") {
                sessionStorage.setItem("admin_logueado", "true");
            } else {
                alert("Acceso denegado");
                window.location.href = "index.html";
            }
        }
        // Cargar estadísticas
        const usuarios = JSON.parse(localStorage.getItem("usuarios"));
        const totalClientes = usuarios.length;
        let totalReservas = 0;
        let totalIngresos = 0;
        usuarios.forEach(u => {
            totalReservas += u.reservas.length;
            totalIngresos += u.reservas.reduce((sum, r) => sum + r.costo_total, 0);
        });
        document.getElementById('totalClientes').innerText = totalClientes;
        document.getElementById('totalReservas').innerText = totalReservas;
        document.getElementById('totalIngresos').innerHTML = `S/ ${totalIngresos.toFixed(2)}`;
        // Mostrar todas las reservas
        const adminTable = document.getElementById('adminReservasTable');
        let html = `</td><thead><tr><th>Cliente</th><th>Paquete</th><th>Destino</th><th>Fecha viaje</th><th>Personas</th><th>Costo</th><th>Estado</th></tr></thead><tbody>`;
        usuarios.forEach(u => {
            u.reservas.forEach(r => {
                html += `<tr><td>${u.nombre}</td><td>${r.paquete_nombre}</td><td>${r.destino}</td><td>${r.fecha_viaje}</td><td>${r.num_personas}</td><td>S/ ${r.costo_total.toFixed(2)}</td><td>${r.estado}</td></tr>`;
            });
        });
        html += `</tbody>`;
        adminTable.innerHTML = html;
    }
    // Menú hamburguesa (si existe)
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => navMenu.classList.toggle('active'));
    }
});