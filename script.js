// Configuration - Quinceañera Event Details (Default fallback)
let CONFIG = {
  whatsappNumber: "529990000000", // Mexico country code (52) + number.
  whatsappMessage: "¡Hola Rihanna! Confirmo con mucho gusto mi asistencia a tus 15 años. ¡Allí estaré para celebrar esta noche mágica contigo! 🕯️✨",
  eventDateStr: "2026-07-25T20:30:00", // July 25, 2026 at 8:30 PM
  rsvpPhone: "529990000000",
  wishesPhone: "529990000000"
};

document.addEventListener("DOMContentLoaded", () => {
  // DOM Elements
  const welcomeScreen = document.getElementById("welcome-screen");
  const appContainer = document.getElementById("app-container");
  const coverCard = document.getElementById("cover-card");
  const musicToggle = document.getElementById("music-toggle");
  
  // Lantern containers
  const welcomeLanterns = document.getElementById("welcome-lanterns");
  const backgroundSky = document.getElementById("background-sky");
  
  // Interactive Elements
  const btnRsvp = document.getElementById("btn-rsvp");
  const selectGuests = document.getElementById("rsvp-guests-count");
  const pasesCountEl = document.getElementById("pases-count");
  const pasesLabelEl = document.getElementById("pases-label");
  const btnWishes = document.getElementById("btn-wishes");

  // Load Settings from backend
  async function loadSettings() {
    try {
      const res = await fetch('settings.json');
      const data = await res.json();
      if(data) {
        if(data.rsvpPhone) CONFIG.rsvpPhone = data.rsvpPhone;
        if(data.wishesPhone) CONFIG.wishesPhone = data.wishesPhone;
        updateRSVPLink(); // Update link once loaded
      }
    } catch(err) {
      console.log("Using default phone numbers");
    }
  }
  loadSettings();

  // 1. Dynamic Passes (Pases) & RSVP Configuration
  const urlParams = new URLSearchParams(window.location.search);
  const pasesParam = urlParams.get('pases');
  const invitadoParam = urlParams.get('invitado');
  const isLibre = pasesParam === 'libre';
  const totalPases = isLibre ? 15 : (pasesParam && !isNaN(pasesParam) && Number(pasesParam) > 0 ? Number(pasesParam) : 2);

  // Show guest name if provided
  if (invitadoParam) {
    const greetingEl = document.getElementById("guest-greeting");
    const nameDisplayEl = document.getElementById("guest-name-display");
    if (greetingEl && nameDisplayEl) {
      nameDisplayEl.textContent = invitadoParam;
      greetingEl.style.display = "block";
    }
  }

  // Update Pases display
  if (pasesCountEl) {
    pasesCountEl.innerHTML = isLibre ? '<span style="font-size: 1.5rem;">❤️</span>' : totalPases;
  }
  if (pasesLabelEl) {
    pasesLabelEl.textContent = isLibre ? "Familia" : (totalPases === 1 ? "Lugar" : "Lugares");
  }

  // Populate guests selection dropdown
  if (selectGuests) {
    selectGuests.innerHTML = "";
    for (let i = 1; i <= totalPases; i++) {
      const opt = document.createElement("option");
      opt.value = i;
      opt.textContent = i === 1 ? "1 Persona" : `${i} Personas`;
      selectGuests.appendChild(opt);
    }
  }

  // Update WhatsApp link based on selected guests count
  function updateRSVPLink() {
    if (!selectGuests || !btnRsvp) return;
    const guestsCount = selectGuests.value;
    const word = guestsCount === "1" ? "persona" : "personas";
    const customMessage = `¡Hola Rihanna! Confirmo con mucho gusto mi asistencia para ${guestsCount} ${word} a tus 15 años. ¡Allí estaremos para celebrar esta noche de cristal y magia contigo! 🕯️✨`;
    
    btnRsvp.href = `https://api.whatsapp.com/send?phone=${CONFIG.rsvpPhone}&text=${encodeURIComponent(customMessage)}`;
  }

  if (selectGuests) {
    selectGuests.addEventListener("change", updateRSVPLink);
  }
  updateRSVPLink(); // Run initially

  // Initialize Wishes Modal Logic
  const wishesModal = document.getElementById("wishes-modal");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const sendWishesBtn = document.getElementById("send-wishes-btn");
  const wishesSubjectInput = document.getElementById("wishes-subject");
  const wishesTextInput = document.getElementById("wishes-text");

  if (btnWishes && wishesModal) {
    // Open Modal
    btnWishes.addEventListener("click", (e) => {
      e.preventDefault(); // Evitar comportamiento del enlace
      wishesModal.classList.remove("hidden");
    });
    
    // Close Modal
    const closeModal = () => wishesModal.classList.add("hidden");
    closeModalBtn.addEventListener("click", closeModal);
    
    // Close clicking outside the card
    wishesModal.addEventListener("click", (e) => {
      if (e.target === wishesModal) closeModal();
    });

    // Send Message
    sendWishesBtn.addEventListener("click", () => {
      const subject = wishesSubjectInput.value.trim() || "Anónimo";
      const text = wishesTextInput.value.trim() || "¡Muchas felicidades en tus 15 años!";
      
      const customMessage = `¡Hola Rihanna! Te escribo para dejarte mis mejores deseos en tus 15 años.\n\nDe: *${subject}*\nMensaje: "${text}"\n\n✨🕯️`;
      
      const whatsappUrl = `https://api.whatsapp.com/send?phone=${CONFIG.wishesPhone}&text=${encodeURIComponent(customMessage)}`;
      window.open(whatsappUrl, "_blank");
      closeModal();
      
      // Limpiar campos después de enviar
      wishesSubjectInput.value = "";
      wishesTextInput.value = "";
    });
  }

  // 2. Spawning Lanterns in Background
  function spawnLantern(container, isSlow = false) {
    if (!container) return;
    const lantern = document.createElement("div");
    lantern.classList.add("lantern-particle");
    
    // Random sizes (12px to 25px wide)
    const size = Math.floor(Math.random() * 13) + 12;
    lantern.style.width = `${size}px`;
    lantern.style.height = `${size * 1.3}px`;
    
    // Random position across viewport width
    lantern.style.left = `${Math.random() * 100}vw`;
    
    // Set custom CSS variables for keyframe animation drift
    const driftX = (Math.random() * 60 - 30); // Drift -30px to 30px
    const scale = (Math.random() * 0.4 + 0.8).toFixed(2); // Scale 0.8 to 1.2
    const rotation = Math.floor(Math.random() * 30 - 15); // Rotate -15deg to 15deg
    
    lantern.style.setProperty('--drift-x', `${driftX}px`);
    lantern.style.setProperty('--scale', scale);
    lantern.style.setProperty('--rot', `${rotation}deg`);
    
    // Randomize speed/durations
    const baseDuration = isSlow ? 18 : 12;
    const duration = (Math.random() * 6 + baseDuration).toFixed(1);
    lantern.style.animationDuration = `${duration}s`;
    
    // Random delay so they don't all rise at once
    const delay = (Math.random() * 5).toFixed(1);
    lantern.style.animationDelay = `${delay}s`;
    
    container.appendChild(lantern);
    
    // Remove after animation completes to avoid memory leak
    setTimeout(() => {
      lantern.remove();
    }, (parseFloat(duration) + parseFloat(delay)) * 1000);
  }

  // Create initial lanterns for welcome screen
  if (welcomeLanterns) {
    for (let i = 0; i < 12; i++) {
      spawnLantern(welcomeLanterns, true);
    }
  }
  
  // Continuously spawn lanterns on the welcome screen
  const welcomeInterval = setInterval(() => {
    if (welcomeScreen && !welcomeScreen.classList.contains("opened")) {
      spawnLantern(welcomeLanterns, true);
    } else {
      clearInterval(welcomeInterval);
    }
  }, 1400);

  // 3. Background Music Configuration
  let bgMusic = null;
  let isMusicPlaying = false;

  function initAudio() {
    bgMusic = new Audio("musica.mp3");
    bgMusic.preload = "auto"; // Preload audio immediately
    bgMusic.loop = true;
    bgMusic.volume = 0.45; // 45% volume
  }

  // Initialize immediately to start buffering audio on page load
  initAudio();

  function startMusic() {
    if (!bgMusic) initAudio();
    
    bgMusic.play()
      .then(() => {
        isMusicPlaying = true;
        musicToggle.classList.remove("paused");
      })
      .catch(err => {
        console.error("Audio playback error:", err);
      });
  }

  function pauseMusic() {
    if (bgMusic) {
      bgMusic.pause();
      isMusicPlaying = false;
      musicToggle.classList.add("paused");
    }
  }

  // Toggle button actions
  musicToggle.addEventListener("click", (e) => {
    e.stopPropagation(); // Avoid triggering screen click events
    if (isMusicPlaying) {
      pauseMusic();
    } else {
      startMusic();
    }
  });

  // 4. Open Invitation Action (Image Cover Opening)
  const triggerOpen = () => {
    if (coverCard.classList.contains("open")) return;
    
    coverCard.classList.add("open");
    
    // Play music immediately on user gesture
    startMusic();
    
    // Delay screen transition to let the cover card animate out
    setTimeout(() => {
      // Hide welcome, show main invitation
      welcomeScreen.classList.add("opened");
      appContainer.classList.remove("hidden");
      
      // Make music control button visible
      musicToggle.classList.add("visible");
      
      // Start continuous lanterns spawning in main background
      setInterval(() => {
        spawnLantern(backgroundSky, false);
      }, 1800);

      // Trigger reveal elements
      setTimeout(triggerScrollReveal, 100);

      // Hide welcome screen after transition
      welcomeScreen.addEventListener("transitionend", () => {
        welcomeScreen.style.display = "none";
      }, { once: true });
    }, 1800); // 1.8s delay matches the open & card rise beautifully!
  };

  // Add click listeners to both the card and the entire welcome screen overlay for redundancy
  coverCard.addEventListener("click", triggerOpen);
  welcomeScreen.addEventListener("click", triggerOpen);

  // 5. Countdown Timer Logic
  const countdownDate = new Date(CONFIG.eventDateStr).getTime();

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = countdownDate - now;

    const timerContainer = document.getElementById("countdown-timer");
    if (distance < 0) {
      if (timerContainer) {
        timerContainer.innerHTML = "<div class='countdown-ended'>¡Llegó el día tan esperado! ✨</div>";
      }
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    // Update numbers
    const dEl = document.getElementById("days");
    const hEl = document.getElementById("hours");
    const mEl = document.getElementById("minutes");
    const sEl = document.getElementById("seconds");

    if (dEl) dEl.innerText = String(days).padStart(2, "0");
    if (hEl) hEl.innerText = String(hours).padStart(2, "0");
    if (mEl) mEl.innerText = String(minutes).padStart(2, "0");
    if (sEl) sEl.innerText = String(seconds).padStart(2, "0");
  }

  // Run immediately and then start interval
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 6. Scroll Reveal Animations
  const revealElements = document.querySelectorAll(".reveal");
  const rightContentPanel = document.querySelector(".right-content-panel");

  function triggerScrollReveal() {
    const triggerBottom = window.innerHeight * 0.92;

    revealElements.forEach(el => {
      const rect = el.getBoundingClientRect();
      const elTop = rect.top;

      if (elTop < triggerBottom) {
        el.classList.add("active");
      }
    });
  }

  // Register scroll event:
  // On desktop, the scrolling element is the '.right-content-panel'
  if (rightContentPanel) {
    rightContentPanel.addEventListener("scroll", triggerScrollReveal);
  }
  // On mobile, the window itself scrolls
  window.addEventListener("scroll", triggerScrollReveal);
  
  // Run once initially
  triggerScrollReveal();

  // 7. Load Dynamic Itinerary
  async function loadItinerary() {
    try {
      const res = await fetch('itinerary.json');
      const data = await res.json();
      if (data) {
        if (data.t_ceremonia) {
          const el = document.getElementById('badge-ceremonia');
          if (el) el.textContent = data.t_ceremonia;
        }
        if (data.t_recepcion) {
          const el = document.getElementById('badge-recepcion');
          if (el) el.textContent = data.t_recepcion;
        }
        if (data.t_vals) {
          const el = document.getElementById('badge-vals');
          if (el) el.textContent = data.t_vals;
        }
        if (data.t_cena) {
          const el = document.getElementById('badge-cena');
          if (el) el.textContent = data.t_cena;
        }
        if (data.t_baile) {
          const el = document.getElementById('badge-baile');
          if (el) el.textContent = data.t_baile;
        }
      }
    } catch (err) {
      console.log("Itinerary config not found or error loading it. Using default times.");
    }
  }
  loadItinerary();
});
