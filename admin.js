const API_URL = 'api.php';
const baseUrl = window.location.href.replace('admin.html', 'index.html');
let guests = [];

// Login Logic
const loginScreen = document.getElementById('login-screen');
const dashboardContent = document.getElementById('dashboard-content');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');

// Check if already logged in
if (sessionStorage.getItem('adminLoggedIn') === 'true') {
  showDashboard();
}

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const user = document.getElementById('username').value;
  const pass = document.getElementById('password').value;
  
  if (user === 'Estefany' && pass === '12345678') {
    sessionStorage.setItem('adminLoggedIn', 'true');
    showDashboard();
  } else {
    loginError.style.display = 'block';
  }
});

function showDashboard() {
  loginScreen.style.display = 'none';
  dashboardContent.style.display = 'block';
  loadGuests(); // Load guests only after login
  loadItinerary(); // Load itinerary data
  loadSettings(); // Load settings data
}

const form = document.getElementById('add-guest-form');
const tbody = document.getElementById('guests-tbody');
const totalGuestsEl = document.getElementById('total-guests');
const passesInput = document.getElementById('guest-passes');
const passesFreeCheck = document.getElementById('guest-passes-free');

// Toggle passes input based on checkbox
passesFreeCheck.addEventListener('change', (e) => {
  passesInput.disabled = e.target.checked;
  if(e.target.checked) passesInput.value = '';
  else passesInput.value = '2';
});

// Load guests on init
async function loadGuests() {
  try {
    const res = await fetch(API_URL);
    guests = await res.json();
    renderTable();
  } catch (err) {
    console.error("Error loading guests:", err);
  }
}

// Save guests to db.json via api.php
async function saveGuests() {
  try {
    await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(guests)
    });
    renderTable();
  } catch (err) {
    console.error("Error saving guests:", err);
    alert("Hubo un error al guardar.");
  }
}

// Add a new guest
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const nameInput = document.getElementById('guest-name');
  
  let passesValue = passesFreeCheck.checked ? 'libre' : parseInt(passesInput.value);
  
  const newGuest = {
    id: Date.now().toString(),
    name: nameInput.value.trim(),
    passes: passesValue,
    status: 'pending' // pending or sent
  };
  
  guests.push(newGuest);
  await saveGuests();
  
  nameInput.value = '';
  passesInput.value = '2';
});

// Delete a guest
window.deleteGuest = async (id) => {
  if(confirm("¿Estás seguro de eliminar a este invitado?")) {
    guests = guests.filter(g => g.id !== id);
    await saveGuests();
  }
};

// Mark as sent
window.markAsSent = async (id) => {
  const guest = guests.find(g => g.id === id);
  if (guest) {
    guest.status = 'sent';
    await saveGuests();
  }
};

// Render table
function renderTable() {
  tbody.innerHTML = '';
  totalGuestsEl.textContent = guests.length;
  
  if (guests.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: #7f8c8d;">No hay invitados aún.</td></tr>`;
    return;
  }
  
  guests.forEach(guest => {
    const tr = document.createElement('tr');
    
    const statusClass = guest.status === 'sent' ? 'status-sent' : 'status-pending';
    const statusText = guest.status === 'sent' ? 'Enviado' : 'Pendiente';
    
    // Generar enlace único
    const inviteLink = `${baseUrl}?pases=${guest.passes}&invitado=${encodeURIComponent(guest.name)}`;
    
    // Generar mensaje
    let message = '';
    if (guest.passes === 'libre') {
      message = `¡Hola ${guest.name}! Te invito a celebrar mis 15 años. Abre tu invitación interactiva aquí y confírmanos cuántos nos acompañarán: ${inviteLink}`;
    } else {
      message = `¡Hola ${guest.name}! Te invito a celebrar mis 15 años. He reservado ${guest.passes} pases para ti. Abre tu invitación interactiva aquí: ${inviteLink}`;
    }
    const whatsappLink = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    
    const displayPasses = guest.passes === 'libre' ? '<span style="color:var(--primary); font-weight:bold;">Libre</span>' : guest.passes;
    
    tr.innerHTML = `
      <td><strong>${guest.name}</strong></td>
      <td>${displayPasses}</td>
      <td><span class="status-badge ${statusClass}">${statusText}</span></td>
      <td class="actions-cell">
        <a href="${whatsappLink}" target="_blank" class="btn-success" onclick="markAsSent('${guest.id}')">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.864-9.864.002-2.637-1.03-5.114-2.905-6.989-1.875-1.875-4.355-2.903-6.995-2.905-5.44 0-9.865 4.418-9.869 9.866-.001 1.77.462 3.498 1.343 5.033l-.986 3.6 3.718-.975z"/></svg>
          Enviar
        </a>
        <button class="btn-danger" onclick="deleteGuest('${guest.id}')">Eliminar</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// --- Itinerary Logic ---
const ITINERARY_API_URL = 'api_itinerary.php';
const itineraryForm = document.getElementById('itinerary-form');

function formatTo12h(time24h) {
  if(!time24h) return "";
  let [h, m] = time24h.split(':');
  h = parseInt(h);
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m} ${ampm}`;
}

function parseTo24h(time12h) {
  if(!time12h) return "";
  const match = time12h.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if(!match) return "";
  let h = parseInt(match[1]);
  const m = match[2];
  const ampm = match[3].toUpperCase();
  if(ampm === 'PM' && h < 12) h += 12;
  if(ampm === 'AM' && h === 12) h = 0;
  return `${h.toString().padStart(2, '0')}:${m}`;
}

async function loadItinerary() {
  try {
    const res = await fetch(ITINERARY_API_URL);
    const data = await res.json();
    if(data) {
      if(data.t_ceremonia) document.getElementById('time-ceremonia').value = parseTo24h(data.t_ceremonia);
      if(data.t_recepcion) document.getElementById('time-recepcion').value = parseTo24h(data.t_recepcion);
      if(data.t_vals) document.getElementById('time-vals').value = parseTo24h(data.t_vals);
      if(data.t_cena) document.getElementById('time-cena').value = parseTo24h(data.t_cena);
      if(data.t_baile) document.getElementById('time-baile').value = parseTo24h(data.t_baile);
    }
  } catch (err) {
    console.error("Error loading itinerary:", err);
  }
}

itineraryForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const itineraryData = {
    t_ceremonia: formatTo12h(document.getElementById('time-ceremonia').value),
    t_recepcion: formatTo12h(document.getElementById('time-recepcion').value),
    t_vals: formatTo12h(document.getElementById('time-vals').value),
    t_cena: formatTo12h(document.getElementById('time-cena').value),
    t_baile: formatTo12h(document.getElementById('time-baile').value)
  };
  
  try {
    await fetch(ITINERARY_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(itineraryData)
    });
    alert("Horarios guardados correctamente.");
  } catch (err) {
    console.error("Error saving itinerary:", err);
    alert("Hubo un error al guardar los horarios.");
  }
});

// --- Settings Logic ---
const SETTINGS_API_URL = 'api_settings.php';
const settingsForm = document.getElementById('settings-form');

async function loadSettings() {
  try {
    const res = await fetch(SETTINGS_API_URL);
    const data = await res.json();
    if(data) {
      if(data.rsvpPhone) document.getElementById('rsvp-phone').value = data.rsvpPhone;
      if(data.wishesPhone) document.getElementById('wishes-phone').value = data.wishesPhone;
    }
  } catch (err) {
    console.error("Error loading settings:", err);
  }
}

settingsForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const settingsData = {
    rsvpPhone: document.getElementById('rsvp-phone').value,
    wishesPhone: document.getElementById('wishes-phone').value
  };
  
  try {
    await fetch(SETTINGS_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settingsData)
    });
    alert("Ajustes guardados correctamente.");
  } catch (err) {
    console.error("Error saving settings:", err);
    alert("Hubo un error al guardar los ajustes.");
  }
});

// --- Tab Logic ---
function openTab(tabId) {
  // Hide all contents
  document.querySelectorAll('.tab-content').forEach(tab => {
    tab.classList.remove('active');
  });
  // Remove active from all buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  
  // Show selected tab
  document.getElementById(tabId).classList.add('active');
  
  // Set button as active
  event.currentTarget.classList.add('active');
}
