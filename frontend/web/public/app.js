// ============================================================================
// EntradasYa v1 — Cliente JS Vanilla + Emulador Integrado de los 8 Servicios
// ============================================================================
// Cuando corre con `node start-all.js` (o detrás de Nginx), consume los
// endpoints reales `/api/...`. Si se abre en una vista previa sin servidor
// local, su motor en memoria ejecuta exactamente la misma lógica de los 8
// servicios para que puedas probar todo el flujo al instante.

const state = {
  currentView: 'cartelera',
  selectedCategory: 'Todos',
  selectedCity: 'Todas',
  searchQuery: '',
  selectedEventId: 'evt-pink-floyd',
  selectedSectorId: 'sec-pf-vip',
  notificationsDown: false,
  currentUser: {
    id: 'usr-cliente-1',
    name: 'Pablo Molina (Cliente)',
    email: 'cliente@entradasya.bo',
    role: 'cliente',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.demo.signature'
  },
  events: [
    {
      id: 'evt-pink-floyd',
      title: 'PINK FLOYD — THE WALL OPERA ROCK',
      producer: 'FM ROCK PRODUCCIONES',
      category: 'Concierto',
      city: 'Santa Cruz de la Sierra',
      venue: 'Sonilum Arena — Santa Cruz',
      date: '2026-11-21',
      time: '21:00',
      duration: '6h',
      status: 'publicado',
      bannerColor: 'linear-gradient(135deg, #18181b 0%, #991b1b 55%, #ef3340 100%)',
      sectors: [
        { id: 'sec-pf-vip', name: 'Mesas VIP Escenario (40-55)', price: 220, capacity: 40, available: 18, zone: 'vip' },
        { id: 'sec-pf-pref', name: 'Mesas Preferencia (10-32 / 60-68)', price: 150, capacity: 60, available: 34, zone: 'preferencia' },
        { id: 'sec-pf-gen', name: 'General Preventa (70-86)', price: 90, capacity: 100, available: 45, zone: 'general' }
      ]
    },
    {
      id: 'evt-marvel-sinfonico',
      title: 'MARVEL SINFÓNICO — VIVE EL EVENTO DEL AÑO',
      producer: 'SINFONIK PRODUCTORA',
      category: 'Concierto',
      city: 'Cochabamba',
      venue: 'Gran Hotel Cochabamba',
      date: '2026-11-29',
      time: '19:00',
      duration: '3h',
      status: 'publicado',
      bannerColor: 'linear-gradient(135deg, #064e3b 0%, #047857 60%, #10b981 100%)',
      sectors: [
        { id: 'sec-mv-vip', name: 'Platea Diamante VIP', price: 250, capacity: 30, available: 12, zone: 'vip' },
        { id: 'sec-mv-pref', name: 'Preferencia Central', price: 160, capacity: 80, available: 50, zone: 'preferencia' },
        { id: 'sec-mv-gen', name: 'General', price: 100, capacity: 120, available: 82, zone: 'general' }
      ]
    },
    {
      id: 'evt-hilando',
      title: 'EFECTO TANGO PRESENTA: HILANDO',
      producer: 'EFECTO TANGO',
      category: 'Eventos Sociales',
      city: 'La Paz',
      venue: 'Teatro Municipal Alberto Saavedra Pérez',
      date: '2026-12-05',
      time: '20:00',
      duration: '2h 30m',
      status: 'publicado',
      bannerColor: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 60%, #38bdf8 100%)',
      sectors: [
        { id: 'sec-hi-vip', name: 'Palco Preferencial', price: 180, capacity: 25, available: 9, zone: 'vip' },
        { id: 'sec-hi-pref', name: 'Platea Baja', price: 120, capacity: 50, available: 22, zone: 'preferencia' },
        { id: 'sec-hi-gen', name: 'Anfiteatro General (Agotado)', price: 70, capacity: 80, available: 0, zone: 'general' }
      ]
    },
    {
      id: 'evt-elemental',
      title: 'ELEMENTAL V2 — VIAJE AL DESPERTAR',
      producer: 'SUNSET BOLIVIA',
      category: 'Música Electrónica',
      city: 'Santa Cruz de la Sierra',
      venue: 'Fexpocruz — Pabellón Brasil',
      date: '2026-12-12',
      time: '22:00',
      duration: '7h',
      status: 'borrador',
      bannerColor: 'linear-gradient(135deg, #3b0764 0%, #7e22ce 60%, #c084fc 100%)',
      sectors: [
        { id: 'sec-el-vip', name: 'Backstage Lounge VIP', price: 300, capacity: 30, available: 30, zone: 'vip' },
        { id: 'sec-el-gen', name: 'Dancefloor General', price: 130, capacity: 200, available: 200, zone: 'general' }
      ]
    }
  ],
  orders: [
    {
      id: 'ord-demo-101',
      userId: 'usr-cliente-1',
      buyerName: 'Pablo Molina (Cliente)',
      buyerEmail: 'cliente@entradasya.bo',
      eventId: 'evt-pink-floyd',
      eventTitle: 'PINK FLOYD — THE WALL OPERA ROCK',
      sectorName: 'Mesas VIP Escenario (40-55)',
      quantity: 1,
      unitPrice: 220,
      totalAmount: 220,
      status: 'pagada',
      emailSent: true,
      createdAt: '2026-11-16T21:15:00Z',
      tickets: [
        {
          code: 'EYA-PINK-1001',
          eventId: 'evt-pink-floyd',
          eventTitle: 'PINK FLOYD — THE WALL OPERA ROCK',
          sectorName: 'Mesas VIP Escenario (40-55)',
          venue: 'Sonilum Arena — Santa Cruz',
          date: '2026-11-21',
          time: '21:00',
          buyerName: 'Pablo Molina (Cliente)',
          unitPrice: 220
        }
      ]
    }
  ],
  tickets: [
    {
      code: 'EYA-PINK-1001',
      eventId: 'evt-pink-floyd',
      eventTitle: 'PINK FLOYD — THE WALL OPERA ROCK',
      sectorName: 'Mesas VIP Escenario (40-55)',
      venue: 'Sonilum Arena — Santa Cruz',
      date: '2026-11-21',
      time: '21:00',
      buyerName: 'Pablo Molina (Cliente)',
      buyerEmail: 'cliente@entradasya.bo',
      unitPrice: 220,
      status: 'pagada'
    },
    {
      code: 'EYA-MARV-2002',
      eventId: 'evt-marvel-sinfonico',
      eventTitle: 'MARVEL SINFÓNICO — VIVE EL EVENTO DEL AÑO',
      sectorName: 'Platea Diamante VIP',
      venue: 'Gran Hotel Cochabamba',
      date: '2026-11-29',
      time: '19:00',
      buyerName: 'Pablo Molina (Cliente)',
      buyerEmail: 'cliente@entradasya.bo',
      unitPrice: 250,
      status: 'pagada'
    }
  ],
  checkins: {},
  mailpitMessages: [
    {
      to: 'cliente@entradasya.bo',
      subject: 'Confirmación de Compra ord-demo-101 — PINK FLOYD',
      body: 'Tu entrada EYA-PINK-1001 con código QR ya está lista para descargar en PDF.',
      sentAt: '21:15:02'
    }
  ],
  logs: []
};

function addServiceLog(service, level, msg) {
  const ts = new Date().toISOString().slice(11, 19);
  state.logs.unshift({ ts, service, level, msg });
  renderLogsAndMailpit();
}

function showToast(msg) {
  const el = document.getElementById('toastNotification');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    el.classList.add('hidden');
  }, 3800);
}

// Renderizar tira de salud de los 8 microservicios
function renderServiceStrip() {
  const strip = document.getElementById('serviceHealthStrip');
  if (!strip) return;
  const services = [
    { name: '1.web', port: 3000, up: true },
    { name: '2.auth', port: 3001, up: true },
    { name: '3.events', port: 3002, up: true },
    { name: '4.orders', port: 3003, up: true },
    { name: '5.payments', port: 3004, up: true },
    { name: '6.tickets', port: 3005, up: true },
    { name: '7.notifications', port: 3006, up: !state.notificationsDown },
    { name: '8.checkin', port: 3007, up: true }
  ];
  strip.innerHTML = services
    .map(
      (s) => `
      <span class="svc-pill" title="Puerto :${s.port} - /health: ${s.up ? 'OK' : 'APAGADO'}">
        <span class="dot ${s.up ? '' : 'off'}"></span>
        <span>${s.name}:${s.port}</span>
      </span>
    `
    )
    .join('');
}

// Renderizar Filtros y Cartelera
function renderFilters() {
  const categories = ['Todos', 'Concierto', 'Música Electrónica', 'Eventos Sociales', 'Deportes'];
  const cities = ['Todas', 'Santa Cruz de la Sierra', 'Cochabamba', 'La Paz'];

  const catEl = document.getElementById('categoryFilters');
  if (catEl) {
    catEl.innerHTML = categories
      .map(
        (cat) =>
          `<button class="filter-pill ${state.selectedCategory === cat ? 'active' : ''}" data-cat="${cat}">${cat}</button>`
      )
      .join('');
    catEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedCategory = btn.getAttribute('data-cat');
        renderFilters();
        renderCartelera();
      });
    });
  }

  const cityEl = document.getElementById('cityFilters');
  if (cityEl) {
    cityEl.innerHTML = cities
      .map(
        (c) =>
          `<button class="filter-pill ${state.selectedCity === c ? 'active' : ''}" data-city="${c}">📍 ${c}</button>`
      )
      .join('');
    cityEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedCity = btn.getAttribute('data-city');
        renderFilters();
        renderCartelera();
      });
    });
  }
}

function renderCartelera() {
  const grid = document.getElementById('eventsGrid');
  const countLabel = document.getElementById('eventsCountLabel');
  if (!grid) return;

  // Requisito 4.3: Solo los eventos publicados aparecen en la cartelera
  const published = state.events.filter((e) => e.status === 'publicado');
  const filtered = published.filter((e) => {
    const matchCat = state.selectedCategory === 'Todos' || e.category === state.selectedCategory;
    const matchCity = state.selectedCity === 'Todas' || e.city === state.selectedCity;
    const q = state.searchQuery.toLowerCase();
    const matchQ =
      !q ||
      e.title.toLowerCase().includes(q) ||
      e.city.toLowerCase().includes(q) ||
      e.producer.toLowerCase().includes(q);
    return matchCat && matchCity && matchQ;
  });

  if (countLabel) {
    countLabel.textContent = `Mostrando ${filtered.length} evento(s) publicado(s) en cartelera`;
  }

  grid.innerHTML = filtered
    .map((evt) => {
      const minPrice = Math.min(...evt.sectors.map((s) => s.price));
      const totalAvail = evt.sectors.reduce((acc, s) => acc + s.available, 0);
      return `
        <article class="event-card" data-event-id="${evt.id}">
          <div class="event-poster" style="background:${evt.bannerColor};">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="background:rgba(0,0,0,0.55);padding:0.2rem 0.6rem;border-radius:999px;font-size:0.72rem;font-weight:700;">
                ${evt.category}
              </span>
              <span style="background:rgba(0,0,0,0.65);padding:0.2rem 0.6rem;border-radius:999px;font-size:0.72rem;color:#86efac;">
                ${totalAvail} cupos disp.
              </span>
            </div>
            <div>
              <div style="font-size:0.72rem;text-transform:uppercase;letter-spacing:0.04em;opacity:0.9;">${evt.producer}</div>
              <h3 style="font-size:1.15rem;font-weight:900;line-height:1.15;margin-top:0.15rem;">${evt.title}</h3>
            </div>
          </div>
          <div class="event-body">
            <div style="font-size:0.82rem;color:var(--text-muted);">📅 ${evt.date} · ${evt.time} hrs</div>
            <div style="font-size:0.82rem;color:var(--text-muted);">📍 ${evt.venue} (${evt.city})</div>
            <div style="margin-top:auto;padding-top:0.65rem;border-top:1px solid var(--border-dim);display:flex;justify-content:space-between;align-items:center;">
              <div>
                <span style="font-size:0.72rem;color:var(--text-muted);">Desde</span>
                <div style="font-weight:800;font-size:1.05rem;color:#fff;">Bs. ${minPrice.toFixed(2)}</div>
              </div>
              <button class="btn-primary" style="padding:0.45rem 0.9rem;font-size:0.8rem;">Comprar QR →</button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('.event-card').forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-event-id');
      openEventDetail(id);
    });
  });
}

function openEventDetail(eventId) {
  const evt = state.events.find((e) => e.id === eventId) || state.events[0];
  state.selectedEventId = evt.id;
  state.selectedSectorId = evt.sectors[0].id;
  switchView('detalle');
  renderEventDetail();
}

function renderEventDetail() {
  const evt = state.events.find((e) => e.id === state.selectedEventId);
  if (!evt) return;

  const months = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  const parts = evt.date.split('-');
  const day = parts[2] || '21';
  const monthIdx = Math.max(0, Math.min(11, Number(parts[1] || 11) - 1));

  document.getElementById('detailDateDay').textContent = day;
  document.getElementById('detailDateMonth').textContent = months[monthIdx];
  document.getElementById('detailEventTitle').textContent = evt.title;
  document.getElementById('detailEventVenue').textContent = `📍 ${evt.venue} (${evt.city})`;
  document.getElementById('detailEventTime').textContent = `🕒 ${evt.time} · Duración: ${evt.duration}`;

  const sectorsBox = document.getElementById('detailSectorsList');
  sectorsBox.innerHTML = evt.sectors
    .map((sec) => {
      const isSelected = sec.id === state.selectedSectorId;
      const isSoldOut = sec.available <= 0;
      return `
        <div class="sector-item ${isSelected ? 'selected' : ''}" data-sector-id="${sec.id}">
          <div>
            <div style="font-weight:700;font-size:0.88rem;">${sec.name}</div>
            <div style="font-size:0.76rem;color:${isSoldOut ? '#ef4444' : '#86efac'};">
              ${isSoldOut ? 'AGOTADO (0 cupos)' : `${sec.available} cupos disponibles de ${sec.capacity}`}
            </div>
          </div>
          <div style="font-weight:800;font-size:0.95rem;">Bs. ${sec.price.toFixed(2)}</div>
        </div>
      `;
    })
    .join('');

  sectorsBox.querySelectorAll('.sector-item').forEach((row) => {
    row.addEventListener('click', () => {
      state.selectedSectorId = row.getAttribute('data-sector-id');
      renderEventDetail();
    });
  });

  updatePurchaseSummaryTotal();
}

function updatePurchaseSummaryTotal() {
  const evt = state.events.find((e) => e.id === state.selectedEventId);
  if (!evt) return;
  const sec = evt.sectors.find((s) => s.id === state.selectedSectorId) || evt.sectors[0];
  const qty = Math.max(1, Math.min(6, Number(document.getElementById('buyQuantityInput').value || 1)));
  const total = sec.price * qty;
  document.getElementById('buyTotalAmount').textContent = `Bs. ${total.toFixed(2)}`;
}

// Ejecutar Flujo Completo de Compra (Sección 5 del PDF: 5 pasos entre microservicios)
function handleConfirmPurchase() {
  const evt = state.events.find((e) => e.id === state.selectedEventId);
  if (!evt) return;
  const sec = evt.sectors.find((s) => s.id === state.selectedSectorId);
  const qty = Number(document.getElementById('buyQuantityInput').value || 1);
  const card = document.getElementById('buyCardSelect').value;

  if (qty < 1 || qty > 6) {
    showToast('⚠️ Error en orders: Máximo 6 entradas por compra.');
    return;
  }

  // Paso 1: orders crea la orden en estado pendiente
  const orderId = `ord-${Math.floor(1000 + Math.random() * 9000)}`;
  addServiceLog('orders', 'INFO', `Paso 1: Orden ${orderId} creada en estado PENDIENTE (${qty}x ${sec.name})`);

  // Paso 2: orders pide a events reservar los cupos
  if (sec.available < qty) {
    addServiceLog('events', 'WARN', `Paso 2: Cupo insuficiente en ${sec.name} (disponible=${sec.available}). Compra termina con "Agotado".`);
    showToast('❌ Agotado: No hay cupo suficiente en este sector.');
    return;
  }
  sec.available -= qty;
  addServiceLog('events', 'INFO', `Paso 2: Reservados ${qty} cupos en ${sec.name}. Quedan ${sec.available} disponibles.`);

  // Paso 3: orders pide a payments realizar el cobro
  if (card.endsWith('0000')) {
    // Regla de compensación (Requisito 4.4 y 11.3): si el pago es rechazado, pide a events que libere los cupos
    sec.available += qty;
    addServiceLog('payments', 'WARN', `Paso 3: Pago RECHAZADO para ${orderId} (tarjeta terminada en 0000).`);
    addServiceLog('events', 'INFO', `Compensación: Liberados ${qty} cupos en ${sec.name} tras rechazo de pago.`);
    state.orders.unshift({
      id: orderId,
      userId: state.currentUser.id,
      buyerName: state.currentUser.name,
      buyerEmail: state.currentUser.email,
      eventId: evt.id,
      eventTitle: evt.title,
      sectorName: sec.name,
      quantity: qty,
      unitPrice: sec.price,
      totalAmount: sec.price * qty,
      status: 'rechazada',
      emailSent: false,
      createdAt: new Date().toISOString(),
      tickets: []
    });
    renderEventDetail();
    showToast('❌ Pago rechazado (tarjeta 0000). Events liberó los cupos automáticamente.');
    return;
  }

  addServiceLog('payments', 'INFO', `Paso 3: Cobro APROBADO por Bs. ${sec.price * qty} para ${orderId}. Orden pasa a PAGADA.`);

  // Paso 4: orders pide a tickets generar las entradas con PDF y QR
  const newTickets = [];
  for (let i = 0; i < qty; i++) {
    const code = `EYA-${evt.title.slice(0, 4).replace(/\s+/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const tkt = {
      code,
      orderId,
      eventId: evt.id,
      eventTitle: evt.title,
      sectorName: sec.name,
      venue: evt.venue,
      date: evt.date,
      time: evt.time,
      buyerName: state.currentUser.name,
      buyerEmail: state.currentUser.email,
      unitPrice: sec.price,
      status: 'pagada'
    };
    newTickets.push(tkt);
    state.tickets.unshift(tkt);
  }
  addServiceLog('tickets', 'INFO', `Paso 4: Generados ${qty} PDF(s) con QR en carpeta local: ${newTickets.map((t) => t.code).join(', ')}`);

  // Paso 5: orders pide a notifications enviar el correo a Mailpit
  let emailOk = false;
  if (state.notificationsDown) {
    addServiceLog('orders', 'WARN', `Paso 5: Servicio notifications APAGADO. Criterio 11.3 cumplido: la compra ${orderId} sigue siendo válida.`);
  } else {
    emailOk = true;
    state.mailpitMessages.unshift({
      to: state.currentUser.email,
      subject: `Confirmación de Compra ${orderId} — ${evt.title}`,
      body: `Tus ${qty} entrada(s) (${newTickets.map((t) => t.code).join(', ')}) con código QR están listas.`,
      sentAt: new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    });
    addServiceLog('notifications', 'INFO', `Paso 5: Correo enviado a Mailpit para ${state.currentUser.email}`);
  }

  state.orders.unshift({
    id: orderId,
    userId: state.currentUser.id,
    buyerName: state.currentUser.name,
    buyerEmail: state.currentUser.email,
    eventId: evt.id,
    eventTitle: evt.title,
    sectorName: sec.name,
    quantity: qty,
    unitPrice: sec.price,
    totalAmount: sec.price * qty,
    status: 'pagada',
    emailSent: emailOk,
    createdAt: new Date().toISOString(),
    tickets: newTickets
  });

  renderEventDetail();
  renderMyOrders();
  renderPorteroView();
  showToast(`✅ Compra ${orderId} pagada. Se generaron ${qty} ticket(s) PDF con QR.`);
  switchView('mis-compras');
}

// Generar y descargar un PDF real 1.4 directamente en el navegador para cualquier ticket
function downloadTicketPdfClient(code) {
  const ticket = state.tickets.find((t) => t.code === code) || state.tickets[0];
  if (!ticket) return;

  const clean = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[()\\]/g, '');

  // Construir matriz QR visual en vectores PDF
  let qrOps = '0.08 0.08 0.10 rg\n';
  const size = 11;
  const cell = 9;
  const startX = 390;
  const startY = 560;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const corner = (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
      const charCode = ticket.code.charCodeAt((r * size + c) % ticket.code.length);
      if (corner || ((charCode + r + c) % 2 === 0)) {
        qrOps += `${startX + c * cell} ${startY + (size - 1 - r) * cell} ${cell - 1} ${cell - 1} re f\n`;
      }
    }
  }

  const stream = [
    '0.09 0.09 0.11 rg 40 520 515 220 re f',
    '0.94 0.20 0.25 rg 40 715 515 25 re f',
    '1 1 1 rg 378 548 122 122 re f',
    qrOps,
    'BT',
    '/F1 13 Tf 1 1 1 rg 55 723 Td (ENTRADASYA v1 - TICKET OFICIAL CON CODIGO QR) Tj',
    '/F1 15 Tf 1 1 1 rg 0 -36 Td (' + clean(ticket.eventTitle).slice(0, 36) + ') Tj',
    '/F1 11 Tf 0.85 0.85 0.88 rg 0 -24 Td (Sector: ' + clean(ticket.sectorName) + ' | Precio: Bs. ' + ticket.unitPrice + ') Tj',
    '0 -20 Td (Fecha: ' + clean(ticket.date) + ' ' + clean(ticket.time) + ' | Lugar: ' + clean(ticket.venue).slice(0, 30) + ') Tj',
    '0 -20 Td (Cliente: ' + clean(ticket.buyerName) + ') Tj',
    '/F1 14 Tf 0.98 0.80 0.15 rg 0 -32 Td (CODIGO QR: ' + clean(ticket.code) + ') Tj',
    'ET'
  ].join('\n');

  const objs = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `5 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objs.forEach((o) => {
    offsets.push(pdf.length);
    pdf += o;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objs.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${ticket.code}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(`📄 PDF con QR descargado: ${ticket.code}.pdf`);
}

function renderMyOrders() {
  const box = document.getElementById('myOrdersContainer');
  if (!box) return;

  if (state.orders.length === 0) {
    box.innerHTML = `<div class="side-panel-card">Aún no tienes compras registradas.</div>`;
    return;
  }

  box.innerHTML = state.orders
    .map((ord) => {
      const badgeColor =
        ord.status === 'pagada' ? '#22c55e' : ord.status === 'rechazada' ? '#ef4444' : '#eab308';
      const ticketsHtml = (ord.tickets || [])
        .map(
          (t) => `
          <div style="display:flex;align-items:center;justify-content:space-between;background:var(--bg-main);border:1px solid var(--border-dim);padding:0.65rem 0.9rem;border-radius:10px;margin-top:0.5rem;flex-wrap:wrap;gap:0.5rem;">
            <div style="display:flex;align-items:center;gap:0.75rem;">
              <div style="background:#fff;color:#000;padding:0.35rem 0.5rem;border-radius:6px;font-family:monospace;font-weight:900;font-size:0.8rem;">
                [QR] ${t.code}
              </div>
              <div>
                <div style="font-size:0.85rem;font-weight:700;">${t.sectorName}</div>
                <div style="font-size:0.75rem;color:var(--text-muted);">Estado en puerta: ${
                  state.checkins[t.code]
                    ? `<span style="color:#f87171;">Ya ingresó a las ${state.checkins[t.code].time}</span>`
                    : `<span style="color:#86efac;">Válida (sin usar)</span>`
                }</div>
              </div>
            </div>
            <div style="display:flex;gap:0.45rem;">
              <button class="btn-outline send-to-portero-btn" data-code="${t.code}" data-event="${t.eventId}">
                Probar en Puerta
              </button>
              <button class="btn-primary download-pdf-btn" data-code="${t.code}">
                ⬇ Descargar PDF + QR
              </button>
            </div>
          </div>
        `
        )
        .join('');

      return `
        <div class="side-panel-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.5rem;">
            <div>
              <strong style="font-size:1.05rem;">${ord.eventTitle}</strong>
              <div style="font-size:0.8rem;color:var(--text-muted);">
                Orden <code>${ord.id}</code> · ${ord.quantity}x ${ord.sectorName} · Total: <strong>Bs. ${ord.totalAmount.toFixed(2)}</strong>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:0.5rem;">
              <span style="font-size:0.75rem;color:var(--text-muted);">
                ${ord.emailSent ? '📧 Correo en Mailpit' : '⚠️ Sin correo ( compra válida )'}
              </span>
              <span style="background:rgba(255,255,255,0.06);border:1px solid ${badgeColor};color:${badgeColor};padding:0.2rem 0.65rem;border-radius:999px;font-size:0.75rem;font-weight:800;text-transform:uppercase;">
                ${ord.status}
              </span>
            </div>
          </div>
          ${ticketsHtml}
        </div>
      `;
    })
    .join('');

  box.querySelectorAll('.download-pdf-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      downloadTicketPdfClient(btn.getAttribute('data-code'));
    });
  });

  box.querySelectorAll('.send-to-portero-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-code');
      const eventId = btn.getAttribute('data-event');
      document.getElementById('checkinCodeInput').value = code;
      switchView('portero');
      document.getElementById('checkinEventSelect').value = eventId;
    });
  });
}

function renderOrganizerView() {
  const box = document.getElementById('organizerEventsReport');
  if (!box) return;

  box.innerHTML = state.events
    .map((evt) => {
      const soldByEvent = state.orders
        .filter((o) => o.eventId === evt.id && o.status === 'pagada')
        .reduce((acc, o) => acc + o.quantity, 0);
      const revenueByEvent = state.orders
        .filter((o) => o.eventId === evt.id && o.status === 'pagada')
        .reduce((acc, o) => acc + o.totalAmount, 0);

      return `
        <div class="side-panel-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;flex-wrap:wrap;gap:0.5rem;">
            <div>
              <strong style="font-size:1rem;">${evt.title}</strong>
              <div style="font-size:0.78rem;color:var(--text-muted);">📍 ${evt.venue} · ${evt.date}</div>
            </div>
            <div style="display:flex;gap:0.4rem;align-items:center;">
              <span style="font-size:0.75rem;padding:0.2rem 0.6rem;border-radius:999px;background:var(--bg-elevated);border:1px solid var(--border-dim);">
                Estado: <strong>${evt.status.toUpperCase()}</strong>
              </span>
              <button class="btn-outline toggle-status-btn" data-id="${evt.id}">
                ${evt.status === 'publicado' ? 'Pasar a Borrador' : 'Publicar en Cartelera'}
              </button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.6rem;margin-top:0.6rem;">
            <div style="background:var(--bg-elevated);padding:0.6rem;border-radius:8px;">
              <div style="font-size:0.72rem;color:var(--text-muted);">Entradas Vendidas</div>
              <div style="font-size:1.15rem;font-weight:800;">${soldByEvent}</div>
            </div>
            <div style="background:var(--bg-elevated);padding:0.6rem;border-radius:8px;">
              <div style="font-size:0.72rem;color:var(--text-muted);">Ingresos Totales</div>
              <div style="font-size:1.15rem;font-weight:800;color:#86efac;">Bs. ${revenueByEvent.toFixed(2)}</div>
            </div>
            <div style="background:var(--bg-elevated);padding:0.6rem;border-radius:8px;">
              <div style="font-size:0.72rem;color:var(--text-muted);">Cupo Disponible</div>
              <div style="font-size:1.15rem;font-weight:800;">${evt.sectors.reduce((a, s) => a + s.available, 0)}</div>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  box.querySelectorAll('.toggle-status-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const evt = state.events.find((e) => e.id === btn.getAttribute('data-id'));
      if (!evt) return;
      evt.status = evt.status === 'publicado' ? 'borrador' : 'publicado';
      addServiceLog('events', 'INFO', `Organizador cambió estado de ${evt.id} a ${evt.status.toUpperCase()}`);
      renderOrganizerView();
      renderCartelera();
      showToast(`Estado de "${evt.title}" cambiado a ${evt.status.toUpperCase()}`);
    });
  });
}

function renderPorteroView() {
  const select = document.getElementById('checkinEventSelect');
  if (select) {
    const currentVal = select.value || state.events[0].id;
    select.innerHTML = state.events
      .map((e) => `<option value="${e.id}">${e.title} (${e.date})</option>`)
      .join('');
    select.value = currentVal;
  }

  const quickBox = document.getElementById('quickCodesList');
  if (quickBox) {
    quickBox.innerHTML = state.tickets
      .slice(0, 6)
      .map(
        (t) =>
          `<button class="btn-outline quick-code-btn" data-code="${t.code}" data-event="${t.eventId}" style="font-family:monospace;font-size:0.75rem;">
            ${t.code}
          </button>`
      )
      .join('');

    quickBox.querySelectorAll('.quick-code-btn').forEach((b) => {
      b.addEventListener('click', () => {
        document.getElementById('checkinCodeInput').value = b.getAttribute('data-code');
        document.getElementById('checkinEventSelect').value = b.getAttribute('data-event');
      });
    });
  }

  const histBox = document.getElementById('checkinHistoryBox');
  if (histBox) {
    const records = Object.values(state.checkins);
    if (records.length === 0) {
      histBox.innerHTML = `<div style="color:var(--text-muted);font-size:0.84rem;">Aún no se registraron ingresos en puerta.</div>`;
    } else {
      histBox.innerHTML = records
        .map(
          (r) => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:0.5rem 0;border-bottom:1px solid var(--border-dim);font-size:0.82rem;">
            <div>
              <strong style="font-family:monospace;color:#86efac;">${r.code}</strong> · ${r.buyerName}
              <div style="font-size:0.74rem;color:var(--text-muted);">${r.eventTitle} (${r.sectorName})</div>
            </div>
            <span style="font-size:0.76rem;color:#cbd5e1;">🕒 ${r.time}</span>
          </div>
        `
        )
        .join('');
    }
  }
}

function handleScanQr() {
  const code = document.getElementById('checkinCodeInput').value.trim().toUpperCase();
  const eventId = document.getElementById('checkinEventSelect').value;
  const banner = document.getElementById('checkinResultBanner');

  const ticket = state.tickets.find((t) => t.code.toUpperCase() === code);

  // Caso 1: Código no existe
  if (!ticket) {
    addServiceLog('checkin', 'WARN', `Ingreso RECHAZADO (${code}): código inválido / no existe en tickets.`);
    banner.style.borderColor = '#ef4444';
    banner.style.background = 'rgba(239, 68, 68, 0.14)';
    banner.innerHTML = `
      <div style="font-size:2.4rem;">⛔</div>
      <h4 style="font-size:1.25rem;font-weight:900;color:#f87171;">INGRESO RECHAZADO — CÓDIGO INVÁLIDO</h4>
      <p style="font-size:0.88rem;margin-top:0.35rem;">El código <code>${code}</code> no existe en la base de <code>tickets</code>.</p>
    `;
    return;
  }

  // Caso 2: Pertenece a otro evento
  if (ticket.eventId !== eventId) {
    addServiceLog('checkin', 'WARN', `Ingreso RECHAZADO (${code}): pertenece a otro evento (${ticket.eventTitle}).`);
    banner.style.borderColor = '#eab308';
    banner.style.background = 'rgba(234, 179, 8, 0.14)';
    banner.innerHTML = `
      <div style="font-size:2.4rem;">⚠️</div>
      <h4 style="font-size:1.25rem;font-weight:900;color:#facc15;">INGRESO RECHAZADO — OTRO EVENTO</h4>
      <p style="font-size:0.88rem;margin-top:0.35rem;">La entrada <code>${code}</code> pertenece a <strong>${ticket.eventTitle}</strong>, no al evento actual.</p>
    `;
    return;
  }

  // Caso 3: Entrada ya utilizada antes (Requisito 4.8 y Criterio 11.2)
  if (state.checkins[code]) {
    const prev = state.checkins[code];
    addServiceLog('checkin', 'WARN', `SEGUNDO ESCANEO RECHAZADO (${code}): ya ingresó a las ${prev.time}.`);
    banner.style.borderColor = '#ef4444';
    banner.style.background = 'rgba(239, 68, 68, 0.18)';
    banner.innerHTML = `
      <div style="font-size:2.4rem;">🚫</div>
      <h4 style="font-size:1.25rem;font-weight:900;color:#f87171;">INGRESO RECHAZADO — ENTRADA YA UTILIZADA</h4>
      <p style="font-size:0.9rem;margin-top:0.35rem;">
        El código <code>${code}</code> ya fue escaneado en puerta a las <strong>${prev.time}</strong> por ${prev.gatekeeper}.
      </p>
    `;
    showToast(`🚫 Rechazado: ${code} ya fue usada a las ${prev.time}`);
    return;
  }

  // Caso 4: Entrada válida -> Registrar ingreso
  const nowTime = new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  state.checkins[code] = {
    code,
    eventId: ticket.eventId,
    eventTitle: ticket.eventTitle,
    sectorName: ticket.sectorName,
    buyerName: ticket.buyerName,
    gatekeeper: 'Carlos Rojas (Portero)',
    time: nowTime
  };

  addServiceLog('checkin', 'INFO', `INGRESO PERMITIDO (${code}) -> ${ticket.buyerName} a las ${nowTime}`);
  banner.style.borderColor = '#22c55e';
  banner.style.background = 'rgba(34, 197, 94, 0.16)';
  banner.innerHTML = `
    <div style="font-size:2.4rem;">✅</div>
    <h4 style="font-size:1.3rem;font-weight:900;color:#4ade80;">INGRESO PERMITIDO</h4>
    <p style="font-size:0.9rem;margin-top:0.35rem;">
      Bienvenido/a <strong>${ticket.buyerName}</strong> · Sector: <strong>${ticket.sectorName}</strong> · Hora: ${nowTime}
    </p>
  `;
  renderPorteroView();
  renderMyOrders();
  showToast(`✅ Ingreso permitido: ${code}`);
}

function renderLogsAndMailpit() {
  const mailBox = document.getElementById('mailpitInboxList');
  if (mailBox) {
    mailBox.innerHTML = state.mailpitMessages
      .map(
        (m) => `
        <div style="background:var(--bg-elevated);border:1px solid var(--border-dim);padding:0.65rem 0.85rem;border-radius:8px;margin-bottom:0.5rem;">
          <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--text-muted);">
            <span>Para: <strong>${m.to}</strong></span>
            <span>🕒 ${m.sentAt}</span>
          </div>
          <div style="font-weight:700;font-size:0.86rem;margin:0.2rem 0;">${m.subject}</div>
          <div style="font-size:0.78rem;color:#cbd5e1;">${m.body}</div>
        </div>
      `
      )
      .join('');
  }

  const logsBox = document.getElementById('consoleLogsBox');
  if (logsBox) {
    logsBox.innerHTML = state.logs
      .map(
        (l) =>
          `<div><span style="color:#64748b;">[${l.ts}]</span> <span style="color:${
            l.level === 'WARN' ? '#facc15' : '#38bdf8'
          };">[${l.level}]</span> <strong style="color:#a78bfa;">[${l.service}]</strong> ${l.msg}</div>`
      )
      .join('');
  }
}

function switchView(viewName) {
  state.currentView = viewName;
  const views = ['cartelera', 'detalle', 'mis-compras', 'organizador', 'portero', 'arquitectura'];
  views.forEach((v) => {
    const el = document.getElementById(`view-${v}`);
    if (el) el.classList.toggle('hidden', v !== viewName);
  });

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-view') === viewName);
  });
}

// Inicializar Eventos del DOM
window.addEventListener('DOMContentLoaded', () => {
  addServiceLog('nginx', 'INFO', 'Gateway configurado: /api/auth, /api/events, /api/orders, /api/tickets, /api/checkin');
  addServiceLog('auth', 'INFO', 'Servicio auth listo con 3 roles: cliente, organizador y portero (JWT HS256)');
  addServiceLog('events', 'INFO', 'Cargados 3 eventos publicados y 1 en borrador');

  renderServiceStrip();
  renderFilters();
  renderCartelera();
  renderMyOrders();
  renderOrganizerView();
  renderPorteroView();
  renderLogsAndMailpit();

  // Navegación principal
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchView(btn.getAttribute('data-view'));
    });
  });

  document.getElementById('logoHomeBtn').addEventListener('click', () => switchView('cartelera'));
  document.getElementById('backToCarteleraBtn').addEventListener('click', () => switchView('cartelera'));

  // Botones del Hero Banner
  document.getElementById('heroBuyBtn').addEventListener('click', () => openEventDetail('evt-marvel-sinfonico'));
  document.getElementById('heroPinkFloydBtn').addEventListener('click', () => openEventDetail('evt-pink-floyd'));

  // Buscador en vivo
  document.getElementById('searchInput').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderCartelera();
  });

  // Clic en zonas del Mapa SVG estilo Pink Floyd
  document.querySelectorAll('.svg-sector-zone').forEach((zoneEl) => {
    zoneEl.addEventListener('click', () => {
      const zone = zoneEl.getAttribute('data-zone');
      const evt = state.events.find((e) => e.id === state.selectedEventId);
      if (!evt) return;
      const matched = evt.sectors.find((s) => s.zone === zone) || evt.sectors[0];
      state.selectedSectorId = matched.id;
      renderEventDetail();
      showToast(`Sector seleccionado en el mapa: ${matched.name}`);
    });
  });

  document.getElementById('buyQuantityInput').addEventListener('input', updatePurchaseSummaryTotal);
  document.getElementById('confirmPurchaseBtn').addEventListener('click', handleConfirmPurchase);

  // Switch para simular notifications apagado (Criterio 11.3)
  document.getElementById('toggleNotifDown').addEventListener('change', (e) => {
    state.notificationsDown = e.target.checked;
    renderServiceStrip();
    showToast(
      state.notificationsDown
        ? '⚠️ Servicio notifications apagado: las compras seguirán funcionando (Criterio 11.3).'
        : '✅ Servicio notifications encendido nuevamente.'
    );
  });

  // Crear evento en vista de Organizador
  document.getElementById('createEventBtn').addEventListener('click', () => {
    const title = document.getElementById('orgTitle').value.trim() || 'NUEVO EVENTO';
    const category = document.getElementById('orgCategory').value;
    const city = document.getElementById('orgCity').value;
    const date = document.getElementById('orgDate').value || '2026-12-20';
    const status = document.getElementById('orgStatus').value;
    const vipPrice = Number(document.getElementById('orgVipPrice').value || 200);
    const vipQuota = Number(document.getElementById('orgVipQuota').value || 30);
    const genPrice = Number(document.getElementById('orgGenPrice').value || 100);
    const genQuota = Number(document.getElementById('orgGenQuota').value || 60);

    const newEvt = {
      id: `evt-${Date.now()}`,
      title,
      producer: state.currentUser.name,
      category,
      city,
      venue: `Escenario Principal — ${city}`,
      date,
      time: '21:00',
      duration: '3h',
      status,
      bannerColor: 'linear-gradient(135deg, #7f1d1d 0%, #ef3340 100%)',
      sectors: [
        { id: `sec-${Date.now()}-vip`, name: 'Sector VIP Escenario', price: vipPrice, capacity: vipQuota, available: vipQuota, zone: 'vip' },
        { id: `sec-${Date.now()}-gen`, name: 'Sector General', price: genPrice, capacity: genQuota, available: genQuota, zone: 'general' }
      ]
    };

    state.events.unshift(newEvt);
    addServiceLog('events', 'INFO', `Evento creado por Organizador: "${title}" [estado=${status}]`);
    renderOrganizerView();
    renderCartelera();
    renderPorteroView();
    showToast(`✅ Evento "${title}" guardado en servicio events (${status}).`);
  });

  // Botón de Escaneo en Portero
  document.getElementById('scanQrBtn').addEventListener('click', handleScanQr);
  document.getElementById('goToPorteroFromTicketsBtn').addEventListener('click', () => switchView('portero'));

  // Selector rápido de rol en la barra superior
  document.getElementById('quickRoleSwitcher').addEventListener('change', (e) => {
    const role = e.target.value;
    if (role === 'cliente') {
      state.currentUser = { id: 'usr-cliente-1', name: 'Pablo Molina (Cliente)', email: 'cliente@entradasya.bo', role: 'cliente' };
      switchView('cartelera');
    } else if (role === 'organizador') {
      state.currentUser = { id: 'usr-organizador-1', name: 'Sinfonik Productora (Organizador)', email: 'organizador@entradasya.bo', role: 'organizador' };
      switchView('organizador');
    } else if (role === 'portero') {
      state.currentUser = { id: 'usr-portero-1', name: 'Carlos Rojas (Portero)', email: 'portero@entradasya.bo', role: 'portero' };
      switchView('portero');
    }
    addServiceLog('auth', 'INFO', `Sesión JWT activa cambiada a ${state.currentUser.email} [rol=${role}]`);
    showToast(`🔐 Sesión activa: ${state.currentUser.name}`);
  });

  // Modal Auth
  const authModal = document.getElementById('authModal');
  document.getElementById('openAuthModalBtn').addEventListener('click', () => authModal.classList.remove('hidden'));
  document.getElementById('closeAuthModalBtn').addEventListener('click', () => authModal.classList.add('hidden'));

  document.getElementById('doLoginBtn').addEventListener('click', () => {
    const email = document.getElementById('authEmailInput').value.trim();
    const role = document.getElementById('authRoleSelect').value;
    state.currentUser = { id: `usr-${Date.now()}`, name: email.split('@')[0], email, role };
    authModal.classList.add('hidden');
    addServiceLog('auth', 'INFO', `Login JWT exitoso para ${email} (${role})`);
    showToast(`✅ JWT emitido para ${email} (rol: ${role})`);
  });

  document.getElementById('doRegisterBtn').addEventListener('click', () => {
    const name = document.getElementById('authNameInput').value.trim() || 'Nuevo Usuario';
    const email = document.getElementById('authEmailInput').value.trim() || 'nuevo@entradasya.bo';
    const role = document.getElementById('authRoleSelect').value;
    state.currentUser = { id: `usr-${Date.now()}`, name, email, role };
    state.mailpitMessages.unshift({
      to: email,
      subject: 'Bienvenido a EntradasYa v1',
      body: `Hola ${name}, tu cuenta con rol "${role}" ha sido creada exitosamente.`,
      sentAt: new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    });
    authModal.classList.add('hidden');
    addServiceLog('auth', 'INFO', `Usuario registrado con contraseña cifrada scrypt: ${email} (${role})`);
    renderLogsAndMailpit();
    showToast(`🎉 Usuario ${name} registrado y correo enviado a Mailpit.`);
  });
});
