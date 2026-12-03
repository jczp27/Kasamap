// ============================================
// SECCIÓN: CONFIGURACIÓN FIREBASE
// ============================================
const firebaseConfig = {
  apiKey: "AIzaSyDTC2rK5_WaO7eIKxKif9HiDHWneK_m7DI",
  authDomain: "mi-inmobiliaria-eb231.firebaseapp.com",
  projectId: "mi-inmobiliaria-eb231",
  storageBucket: "mi-inmobiliaria-eb231.firebasestorage.app",
  messagingSenderId: "980796659173",
  appId: "1:980796659173:web:c9a659dbe37d5529f3cb0c"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// ============================================
// SECCIÓN: CONFIGURACIÓN CLOUDINARY
// ============================================
const CLOUDINARY_CLOUD_NAME = "zvmpnsuf";
const CLOUDINARY_UPLOAD_PRESET = "ml_default";

// ============================================
// SECCIÓN: VARIABLES GLOBALES
// ============================================
let map;
let marcadores = [];
let todasLasPropiedades = [];
let filtroActual = 'todos';
let filtroContratoActual = 'todos';
let isAdmin = false;
let tempLat = null;
let tempLng = null;
let editandoId = null;
let seleccionandoUbicacionPub = false;
const ADMIN_PASSWORD = "admin123";

// Respaldo temporal para que no se borren los datos al mover el mapa
let datosTemporalFormulario = {};

const COLORES = {
    venta: '#28a745',
    alquiler: '#007bff',
    anticretico: '#fd7e14'
};

const TEXTOS = {
    venta: 'VENTA',
    alquiler: 'ALQUILER',
    anticretico: 'ANTICRÉTICO'
};

// ============================================
// SECCIÓN: INICIALIZAR MAPA
// ============================================
function initMap() {
    map = L.map('map', { zoomControl: false }).setView([-17.7912616, -63.1686834], 12);
    L.control.zoom({ position: 'topright' }).addTo(map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap'
    }).addTo(map);

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('admin') === 'true') {
        mostrarLogin();
    }

    cargarPropiedades();
}

// ============================================
// SECCIÓN: SELECTOR DE UBICACIÓN ESTILO YANGO / INDRIVE
// ============================================
function guardarDatosTemporales() {
    datosTemporalFormulario = {
        titulo: document.getElementById('pubTitulo').value,
        contrato: document.getElementById('pubContrato').value,
        tipo: document.getElementById('pubTipo').value,
        precio: document.getElementById('pubPrecio').value,
        metros: document.getElementById('pubMetros').value,
        diasPersonalizados: document.getElementById('pubDiasPersonalizados').value,
        recamaras: document.getElementById('pubRecamaras').value,
        banos: document.getElementById('pubBanos').value,
        descripcion: document.getElementById('pubDescripcion').value,
        fachada: document.getElementById('pubFotoFachada').value,
        patio: document.getElementById('pubFotoPatio').value,
        interiores: document.getElementById('pubFotosInterior').value,
        nombre: document.getElementById('pubNombrePropietario').value,
        contacto: document.getElementById('pubContacto').value,
        selfie: document.getElementById('pubSelfie').value,
        prevFachada: document.getElementById('previewFachada').innerText,
        prevPatio: document.getElementById('previewPatio').innerText,
        prevInteriores: document.getElementById('previewInteriores').innerText,
        prevSelfie: document.getElementById('previewSelfie').innerText
    };
}

function restaurarDatosFormulario() {
    if (Object.keys(datosTemporalFormulario).length === 0) return;

    document.getElementById('pubTitulo').value = datosTemporalFormulario.titulo || '';
    document.getElementById('pubContrato').value = datosTemporalFormulario.contrato || 'venta';
    document.getElementById('pubTipo').value = datosTemporalFormulario.tipo || 'casa';
    document.getElementById('pubPrecio').value = datosTemporalFormulario.precio || '';
    document.getElementById('pubMetros').value = datosTemporalFormulario.metros || '';
    document.getElementById('pubDiasPersonalizados').value = datosTemporalFormulario.diasPersonalizados || 20;
    document.getElementById('pubRecamaras').value = datosTemporalFormulario.recamaras || '';
    document.getElementById('pubBanos').value = datosTemporalFormulario.banos || '';
    document.getElementById('pubDescripcion').value = datosTemporalFormulario.descripcion || '';
    document.getElementById('pubFotoFachada').value = datosTemporalFormulario.fachada || '';
    document.getElementById('pubFotoPatio').value = datosTemporalFormulario.patio || '';
    document.getElementById('pubFotosInterior').value = datosTemporalFormulario.interiores || '';
    document.getElementById('pubNombrePropietario').value = datosTemporalFormulario.nombre || '';
    document.getElementById('pubContacto').value = datosTemporalFormulario.contacto || '';
    document.getElementById('pubSelfie').value = datosTemporalFormulario.selfie || '';

    document.getElementById('previewFachada').innerText = datosTemporalFormulario.prevFachada || '';
    document.getElementById('previewPatio').innerText = datosTemporalFormulario.prevPatio || '';
    document.getElementById('previewInteriores').innerText = datosTemporalFormulario.prevInteriores || '';
    document.getElementById('previewSelfie').innerText = datosTemporalFormulario.prevSelfie || '';
}

function activarSeleccionMapaPub() {
    guardarDatosTemporales();
    document.getElementById('modalPublicar').classList.remove('activo');
    
    document.getElementById('btnPrincipalPublicar').style.display = 'none';
    document.querySelector('.btn-abrir-filtros').style.display = 'none';

    if (tempLat && tempLng) {
        map.setView([tempLat, tempLng], 16);
    }

    document.getElementById('pinCentralFlotante').classList.add('activo');
    document.getElementById('barraConfirmarUbicacion').classList.add('activo');
    seleccionandoUbicacionPub = true;
}

function confirmarUbicacionCentro() {
    const centro = map.getCenter();
    tempLat = centro.lat;
    tempLng = centro.lng;

    document.getElementById('pubCoordenadas').value = `${tempLat.toFixed(5)}, ${tempLng.toFixed(5)}`;
    
    finalizarModoSeleccionMapa();
    abrirModalPublicar();
    restaurarDatosFormulario();
}

function cancelarSeleccionMapa() {
    finalizarModoSeleccionMapa();
    abrirModalPublicar();
    restaurarDatosFormulario();
}

function finalizarModoSeleccionMapa() {
    seleccionandoUbicacionPub = false;
    document.getElementById('pinCentralFlotante').classList.remove('activo');
    document.getElementById('barraConfirmarUbicacion').classList.remove('activo');
    
    document.getElementById('btnPrincipalPublicar').style.display = 'flex';
    document.querySelector('.btn-abrir-filtros').style.display = 'block';
}

// ============================================
// SECCIÓN: COMPRESIÓN LOCAL Y SUBIDA A CLOUDINARY
// ============================================
function comprimirYSubirImagen(inputElement, targetHiddenId, previewId) {
    const file = inputElement.files[0];
    if (!file) return;

    const previewDiv = document.getElementById(previewId);
    previewDiv.innerText = "⏳ Comprimiendo y subiendo imagen...";

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = function(event) {
        const img = new Image();
        img.src = event.target.result;
        img.onload = function() {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 1000;
            const MAX_HEIGHT = 1000;
            let width = img.width;
            let height = img.height;

            if (width > height) {
                if (width > MAX_WIDTH) {
                    height *= MAX_WIDTH / width;
                    width = MAX_WIDTH;
                }
            } else {
                if (height > MAX_HEIGHT) {
                    width *= MAX_HEIGHT / height;
                    height = MAX_HEIGHT;
                }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);

            canvas.toBlob(function(blob) {
                enviarACloudinary(blob, targetHiddenId, previewId);
            }, 'image/jpeg', 0.8);
        };
    };
}

function comprimirYSubirMultiples(inputElement, targetHiddenId, previewId) {
    const files = inputElement.files;
    if (!files || files.length === 0) return;

    const previewDiv = document.getElementById(previewId);
    previewDiv.innerText = `⏳ Subiendo ${files.length} imágenes de interiores...`;

    let urlsSubidas = [];
    let procesadas = 0;

    Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = function(event) {
            const img = new Image();
            img.src = event.target.result;
            img.onload = function() {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 1000;
                const MAX_HEIGHT = 1000;
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                canvas.toBlob(function(blob) {
                    const formData = new FormData();
                    formData.append('file', blob);
                    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

                    fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
                        method: 'POST',
                        body: formData
                    })
                    .then(res => res.json())
                    .then(data => {
                        if (data.secure_url) {
                            urlsSubidas.push(data.secure_url);
                            procesadas++;
                            if (procesadas === files.length) {
                                document.getElementById(targetHiddenId).value = urlsSubidas.join(', ');
                                previewDiv.innerText = `✅ ¡${procesadas} fotos de interiores listas!`;
                            }
                        } else {
                            alert('Error al subir una foto interior');
                        }
                    })
                    .catch(err => console.error(err));
                }, 'image/jpeg', 0.8);
            };
        };
    });
}

function enviarACloudinary(blobImage, targetHiddenId, previewId) {
    const previewDiv = document.getElementById(previewId);
    const formData = new FormData();
    formData.append('file', blobImage);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

    fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
        method: 'POST',
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.secure_url) {
            document.getElementById(targetHiddenId).value = data.secure_url;
            previewDiv.innerText = "✅ Imagen subida y optimizada con éxito";
        } else {
            alert('Error al subir la imagen a Cloudinary');
            previewDiv.innerText = "❌ Error al subir";
        }
    })
    .catch(err => {
        console.error(err);
        alert('Error de conexión con Cloudinary');
        previewDiv.innerText = "❌ Error de conexión";
    });
}

// ============================================
// SECCIÓN: LOGIN / LOGOUT ADMIN
// ============================================
function login() {
    const password = document.getElementById('password').value;
    if (password === ADMIN_PASSWORD) {
        isAdmin = true;
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('badgeAdmin').style.display = 'flex';
        actualizarTextosModoAdmin();
        dibujarMarcadores();
    } else {
        document.getElementById('errorMsg').textContent = 'Contraseña incorrecta';
    }
}

function logout() {
    isAdmin = false;
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('badgeAdmin').style.display = 'none';
    actualizarTextosModoAdmin();
    cerrarModalPublicar();
    dibujarMarcadores();
}

function mostrarLogin() {
    document.getElementById('loginScreen').style.display = 'flex';
}

function actualizarTextosModoAdmin() {
    const txtBtn = document.getElementById('txtBtnPublicar');
    const tituloModal = document.getElementById('tituloModalPublicar');
    const btnSubmit = document.getElementById('btnSubmitPublicar');
    const contenedorDias = document.getElementById('campoDiasAdminContainer');

    if (isAdmin) {
        txtBtn.innerText = 'Publicar Inmueble (Directo Admin)';
        tituloModal.innerText = editandoId ? 'Editar Inmueble' : 'Publicar Inmueble (Modo Admin)';
        btnSubmit.innerText = editandoId ? 'Actualizar Inmueble' : 'Publicar Directamente en el Mapa';
        if (contenedorDias) contenedorDias.style.display = 'flex';
    } else {
        txtBtn.innerText = 'Publicar mi inmueble (25 Bs)';
        tituloModal.innerText = 'Publica tu Inmueble (20 Días - 25 Bs)';
        btnSubmit.innerText = 'Generar Solicitud y Pagar (25 Bs)';
        if (contenedorDias) contenedorDias.style.display = 'none';
    }
}

// ============================================
// SECCIÓN: EDITAR, ELIMINAR Y APROBAR (ADMIN)
// ============================================
function editarLugar(id) {
    const prop = todasLasPropiedades.find(p => p.id === id);
    if (!prop) return;

    editandoId = id;
    tempLat = prop.lat;
    tempLng = prop.lng;

    document.getElementById('pubTitulo').value = prop.titulo || '';
    document.getElementById('pubContrato').value = prop.contrato || 'venta';
    document.getElementById('pubTipo').value = prop.tipoInmueble || 'casa';
    document.getElementById('pubPrecio').value = prop.precio || '';
    document.getElementById('pubMetros').value = prop.metros || '';
    document.getElementById('pubDiasPersonalizados').value = prop.diasDuracion || 20;
    document.getElementById('pubRecamaras').value = prop.recamaras || '';
    document.getElementById('pubBanos').value = prop.banos || '';
    document.getElementById('pubCoordenadas').value = `${prop.lat.toFixed(5)}, ${prop.lng.toFixed(5)}`;
    document.getElementById('pubDescripcion').value = prop.descripcion || '';

    const fotos = prop.foto ? prop.foto.split(/[\n,]+/).map(u => u.trim()).filter(u => u.length > 0) : [];
    document.getElementById('pubFotoFachada').value = fotos[0] || '';
    document.getElementById('pubFotoPatio').value = fotos[1] || '';
    document.getElementById('pubFotosInterior').value = fotos.slice(2).join(', ');

    if (fotos[0]) document.getElementById('previewFachada').innerText = "✅ Fachada actual cargada";
    if (fotos[1]) document.getElementById('previewPatio').innerText = "✅ Patio actual cargado";
    if (fotos.length > 2) document.getElementById('previewInteriores').innerText = `✅ ${fotos.length - 2} fotos de interiores cargadas`;

    document.getElementById('pubNombrePropietario').value = prop.propietario || '';
    document.getElementById('pubContacto').value = prop.contacto || '';
    document.getElementById('pubSelfie').value = prop.selfie || '';
    if (prop.selfie) document.getElementById('previewSelfie').innerText = "✅ Selfie actual cargada";

    actualizarTextosModoAdmin();
    abrirModalPublicar();
}

function eliminarLugar(id) {
    if (confirm("¿Deseas eliminar este inmueble?")) {
        db.collection('propiedades').doc(id).delete()
            .then(() => alert("Propiedad eliminada"))
            .catch(error => alert("Error: " + error.message));
    }
}

function aprobarInmueble(id) {
    const prop = todasLasPropiedades.find(p => p.id === id);
    const dias = (prop && prop.diasDuracion) ? prop.diasDuracion : 20;

    db.collection('propiedades').doc(id).update({ 
        estado: 'activo',
        timestamp: Date.now() // Reinicia el conteo desde el momento de aprobación
    })
        .then(() => alert(`¡Inmueble aprobado y activado en el mapa por ${dias} días!`))
        .catch(error => alert('Error al aprobar: ' + error.message));
}

// ============================================
// SECCIÓN: CARGAR Y FILTRAR PROPIEDADES
// ============================================
function cargarPropiedades() {
    db.collection('propiedades').onSnapshot((snapshot) => {
        todasLasPropiedades = [];
        snapshot.forEach((doc) => {
            todasLasPropiedades.push({
                id: doc.id,
                ...doc.data()
            });
        });
        dibujarMarcadores();
    });
}

function filtrar(tipo) {
    filtroActual = tipo;
    const botones = document.querySelectorAll('.modal-contenido .btn-filtro');
    botones.forEach(btn => btn.classList.remove('activo'));
    if (window.event && window.event.target) {
        window.event.target.classList.add('activo');
    }
    dibujarMarcadores();
}

function filtrarContrato(contrato) {
    filtroContratoActual = contrato;
    const items = document.querySelectorAll('.btn-filtro-contrato');
    items.forEach(item => item.classList.remove('activo-contrato'));
    const btnSeleccionado = document.getElementById(`btn-contrato-${contrato}`);
    if (btnSeleccionado) btnSeleccionado.classList.add('activo-contrato');
    dibujarMarcadores();
}

function dibujarMarcadores() {
    marcadores.forEach(m => map.removeLayer(m));
    marcadores = [];

    const ahora = Date.now();

    const propiedadesFiltradas = todasLasPropiedades.filter(prop => {
        // Cálculo de vigencia dinámico (usa días personalizados o 20 por defecto)
        const diasDuracionPermitida = prop.diasDuracion || 20;
        const diasPasados = prop.timestamp ? (ahora - prop.timestamp) / (1000 * 60 * 60 * 24) : 0;
        const estaVencido = prop.timestamp && diasPasados > diasDuracionPermitida;

        // Admin ve todo (incluyendo vencidos para borrarlos o renovarlos); usuario normal solo ve activos y no vencidos
        const cumpleEstado = isAdmin ? true : (prop.estado === 'activo' && !estaVencido);
        const cumpleTipo = (filtroActual === 'todos' || prop.tipoInmueble === filtroActual);
        const cumpleContrato = (filtroContratoActual === 'todos' || prop.contrato === filtroContratoActual);
        
        return cumpleEstado && cumpleTipo && cumpleContrato;
    });

    propiedadesFiltradas.forEach(prop => {
        agregarMarcador(prop.id, prop);
    });
}

// ============================================
// SECCIÓN: GALERÍA EN POPUP
// ============================================
window.cambiarFoto = function(id, direccion) {
    const prop = todasLasPropiedades.find(p => p.id === id);
    if (!prop || !prop.foto) return;
    
    const fotos = prop.foto.split(/[\n,]+/).map(u => u.trim()).filter(u => u.length > 0);
    const imgElem = document.getElementById(`img-galeria-${id}`);
    const numElem = document.getElementById(`num-galeria-${id}`);
    if (!imgElem) return;

    let indexActual = parseInt(imgElem.getAttribute('data-index') || '0', 10);
    let nuevoIndex = indexActual + direccion;

    if (nuevoIndex < 0) nuevoIndex = fotos.length - 1;
    if (nuevoIndex >= fotos.length) nuevoIndex = 0;

    imgElem.src = fotos[nuevoIndex];
    imgElem.setAttribute('data-index', nuevoIndex);
    if (numElem) numElem.innerText = `${nuevoIndex + 1}/${fotos.length}`;
};

// ============================================
// SECCIÓN: MARCADORES EN MAPA
// ============================================
function agregarMarcador(id, prop) {
    const colorContrato = COLORES[prop.contrato] || '#666';
    const textoContrato = TEXTOS[prop.contrato] || prop.contrato;
    const tipoTexto = (prop.tipoInmueble || 'CASA').toUpperCase();
    const esPendiente = prop.estado === 'pendiente';
    const diasDuracionPermitida = prop.diasDuracion || 20;

    // Indicador de días restantes exclusivo para el Administrador
    let estadoPlanHTML = '';
    if (isAdmin && prop.timestamp) {
        const diasPasados = (Date.now() - prop.timestamp) / (1000 * 60 * 60 * 24);
        const diasRestantes = Math.ceil(diasDuracionPermitida - diasPasados);
        
        if (diasRestantes > 0) {
            estadoPlanHTML = `<div style="background:#e8f5e9; color:#2e7d32; padding:5px; border-radius:4px; font-size:11px; font-weight:bold; text-align:center; margin-bottom:8px;">⏳ Plan (${diasDuracionPermitida}d): Quedan ${diasRestantes} días</div>`;
        } else {
            estadoPlanHTML = `<div style="background:#ffebee; color:#c62828; padding:5px; border-radius:4px; font-size:11px; font-weight:bold; text-align:center; margin-bottom:8px;">❌ Plan Vencido (Expiró el plazo de ${diasDuracionPermitida} días)</div>`;
        }
    }

    const customIcon = L.divIcon({
        className: 'custom-pin',
        html: `<div style="
            background-color: ${esPendiente ? '#ffc107' : colorContrato};
            width: 22px; height: 22px; border-radius: 50%;
            border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.4);
            display: flex; align-items: center; justify-content: center;
            font-size: 10px; color: black; font-weight: bold;
        ">${esPendiente ? '⏳' : ''}</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
    });

    const marker = L.marker([prop.lat, prop.lng], { icon: customIcon }).addTo(map);
    const telefonoLimpio = prop.contacto ? prop.contacto.replace(/\D/g, '') : '';
    const mensajeWa = encodeURIComponent(`Hola, estoy interesado en la propiedad: "${prop.titulo}" (Código: ${prop.codigo || 'N/A'})`);

    const fotos = prop.foto ? prop.foto.split(/[\n,]+/).map(u => u.trim()).filter(u => u.length > 0) : [];
    
    let galeriaHTML = '';
    if (fotos.length > 0) {
        galeriaHTML = `
            <div style="position: relative; overflow: hidden; border-radius: 8px; margin-bottom: 10px; background: #000;">
                <img id="img-galeria-${id}" data-index="0" src="${fotos[0]}" style="width: 100%; height: 150px; object-fit: cover; display: block;" onerror="this.style.display='none'">
                ${fotos.length > 1 ? `
                    <button onclick="cambiarFoto('${id}', -1)" style="position: absolute; left: 5px; top: 50%; transform: translateY(-50%); background: rgba(0,0,0,0.6); color: white; border: none; padding: 5px 8px; cursor: pointer; border-radius: 4px; z-index: 10;">❮</button>
                    <button onclick="cambiarFoto('${id}', 1)" style="position: absolute; right: 5px; top: 50%; transform: translateY(-50%); background: rgba(0,0,0,0.6); color: white; border: none; padding: 5px 8px; cursor: pointer; border-radius: 4px; z-index: 10;">❯</button>
                    <span id="num-galeria-${id}" style="position: absolute; bottom: 6px; right: 8px; background: rgba(0,0,0,0.7); color: white; padding: 2px 6px; border-radius: 4px; font-size: 10px;">1/${fotos.length}</span>
                ` : ''}
            </div>
        `;
    }

    let perfilHTML = '';
    if (prop.propietario || prop.selfie) {
        perfilHTML = `
            <div style="display: flex; align-items: center; gap: 10px; background: #f8f9fa; padding: 8px; border-radius: 8px; margin: 10px 0; border: 1px solid #e9ecef;">
                ${prop.selfie ? `
                    <img src="${prop.selfie}" alt="Perfil" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 2px solid #28a745;" onerror="this.style.display='none'">
                ` : `
                    <div style="width: 40px; height: 40px; border-radius: 50%; background: #6c757d; color: white; display: flex; align-items: center; justify-content: center; font-weight: bold;">👤</div>
                `}
                <div>
                    <span style="display: block; font-size: 9px; color: #6c757d; text-transform: uppercase; font-weight: bold;">Publicado por:</span>
                    <span style="font-size: 12px; color: #333; font-weight: bold;">${prop.propietario || 'Propietario'}</span>
                    ${prop.codigo ? `<span style="display: block; font-size: 10px; color: #28a745; font-weight: bold;">✔ Verificado (${prop.codigo})</span>` : ''}
                </div>
            </div>
        `;
    }

    let popupHTML = `
        <div style="min-width: 250px; max-width: 280px;">
            ${estadoPlanHTML}
            ${esPendiente ? `<div style="background:#fff3cd; color:#856404; padding:5px; border-radius:4px; font-size:11px; font-weight:bold; text-align:center; margin-bottom:8px;">⚠️ PENDIENTE DE PAGO / APROBACIÓN</div>` : ''}
            ${galeriaHTML}
            <div style="display: flex; gap: 6px; margin-bottom: 8px;">
                <span style="background: ${colorContrato}; color: white; padding: 3px 10px; border-radius: 4px; font-size: 11px; font-weight: bold;">${textoContrato}</span>
                <span style="background: #6c757d; color: white; padding: 3px 10px; border-radius: 4px; font-size: 11px;">${tipoTexto}</span>
            </div>
            <h3 style="margin: 0 0 5px 0; color: #333; font-size: 16px;">${prop.titulo}</h3>
            <p style="font-size: 20px; color: #28a745; font-weight: bold; margin: 5px 0;">$${prop.precio}</p>
            
            ${prop.descripcion ? `<p style="color: #555; font-size: 12px; margin: 8px 0;">${prop.descripcion}</p>` : ''}

            ${perfilHTML}
            
            ${telefonoLimpio ? `
                <a href="https://wa.me/${telefonoLimpio}?text=${mensajeWa}" target="_blank" class="btn-whatsapp">Contactar por WhatsApp</a>
            ` : ''}

            ${isAdmin && esPendiente ? `
                <button onclick="aprobarInmueble('${id}')" style="width:100%; background:#28a745; color:white; border:none; padding:8px; border-radius:5px; margin-top:8px; font-weight:bold; cursor:pointer;">✅ Aprobar (Activar ${diasDuracionPermitida} Días)</button>
            ` : ''}
            
            ${isAdmin ? `
                <div style="display: flex; gap: 6px; margin-top: 8px;">
                    <button onclick="editarLugar('${id}')" style="background: #ffc107; border: none; padding: 6px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 12px;">✏️ Editar</button>
                    <button onclick="eliminarLugar('${id}')" style="background: #dc3545; color: white; border: none; padding: 6px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 12px;">🗑️ Eliminar</button>
                </div>
            ` : ''}
        </div>
    `;
    
    marker.bindPopup(popupHTML);
    marcadores.push(marker);
}

// ============================================
// SECCIÓN: MODAL PUBLICACIÓN Y GUARDADO
// ============================================
function abrirModalPublicar() {
    actualizarTextosModoAdmin();
    document.getElementById('modalPublicar').classList.add('activo');
}

function cerrarModalPublicar() {
    document.getElementById('modalPublicar').classList.remove('activo');
    document.getElementById('pantallaPagoQR').style.display = 'none';
    document.getElementById('pasoFormulario').style.display = 'block';
    document.getElementById('formUsuarioPub').reset();
    document.getElementById('pubDiasPersonalizados').value = 20;
    document.getElementById('previewFachada').innerText = '';
    document.getElementById('previewPatio').innerText = '';
    document.getElementById('previewInteriores').innerText = '';
    document.getElementById('previewSelfie').innerText = '';
    editandoId = null;
    tempLat = null;
    tempLng = null;
    datosTemporalFormulario = {};
    actualizarTextosModoAdmin();
}

function enviarPublicacionCiudadana(e) {
    e.preventDefault();

    if (!tempLat || !tempLng) {
        alert('Por favor selecciona primero la ubicación en el mapa.');
        activarSeleccionMapaPub();
        return;
    }

    const numeroAleatorio = Math.floor(1000 + Math.random() * 9000);
    const codigoUnico = isAdmin ? `ADMIN-${numeroAleatorio}` : `KM-${numeroAleatorio}`;

    const fachada = document.getElementById('pubFotoFachada').value.trim();
    const patio = document.getElementById('pubFotoPatio').value.trim();
    const interiores = document.getElementById('pubFotosInterior').value.trim();
    
    let todasLasFotos = fachada;
    if (patio) todasLasFotos += `, ${patio}`;
    if (interiores) todasLasFotos += `, ${interiores}`;

    const diasInput = parseInt(document.getElementById('pubDiasPersonalizados').value, 10);
    const diasAsignados = (isAdmin && !isNaN(diasInput) && diasInput > 0) ? diasInput : 20;

    const datosPublicacion = {
        titulo: document.getElementById('pubTitulo').value.trim(),
        contrato: document.getElementById('pubContrato').value,
        tipoInmueble: document.getElementById('pubTipo').value,
        precio: document.getElementById('pubPrecio').value.trim(),
        metros: document.getElementById('pubMetros').value.trim(),
        recamaras: document.getElementById('pubRecamaras').value,
        banos: document.getElementById('pubBanos').value,
        descripcion: document.getElementById('pubDescripcion').value.trim(),
        foto: todasLasFotos,
        propietario: document.getElementById('pubNombrePropietario').value.trim(),
        contacto: document.getElementById('pubContacto').value.trim(),
        selfie: document.getElementById('pubSelfie').value.trim(),
        lat: tempLat,
        lng: tempLng,
        estado: isAdmin ? 'activo' : 'pendiente',
        diasDuracion: diasAsignados,
        timestamp: Date.now() // <--- Se registra el momento exacto (o se renueva al editar)
    };

    if (editandoId) {
        db.collection('propiedades').doc(editandoId).update(datosPublicacion)
            .then(() => {
                alert(`¡Inmueble actualizado con éxito! Plazo activo: ${diasAsignados} días.`);
                cerrarModalPublicar();
            })
            .catch(error => alert('Error al actualizar: ' + error.message));
        return;
    }

    datosPublicacion.codigo = codigoUnico;
    datosPublicacion.fechaCreacion = new Date().toLocaleDateString();

    db.collection('propiedades').add(datosPublicacion)
        .then(() => {
            if (isAdmin) {
                alert(`¡Inmueble publicado directamente en el mapa por ${diasAsignados} días!`);
                cerrarModalPublicar();
            } else {
                document.getElementById('pasoFormulario').style.display = 'none';
                document.getElementById('pantallaPagoQR').style.display = 'block';
                document.getElementById('codigoUnicoGenerado').innerText = codigoUnico;
                document.getElementById('txtCodigoGlosa').innerText = codigoUnico;

                const mensajeWa = encodeURIComponent(`Hola, acabo de registrar mi inmueble en Kasamap. Mi código de solicitud es: ${codigoUnico}. Adjunto mi comprobante de pago de 25 Bs.`);
                document.getElementById('btnEnviarWhatsAppAdmin').href = `https://wa.me/59176728829?text=${mensajeWa}`;
            }
        })
        .catch(error => {
            alert('Error al registrar la solicitud: ' + error.message);
        });
}

function toggleModalFiltros() {
    const modal = document.getElementById('modalFiltros');
    if (modal) modal.classList.toggle('activo');
}

// ============================================
// SECCIÓN: INICIO GLOBAL
// ============================================
document.addEventListener('DOMContentLoaded', initMap);
document.getElementById('password')?.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') login();
});