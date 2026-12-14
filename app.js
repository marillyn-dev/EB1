/* ==========================================================================
   1. NAVEGACIÓN ENTRE PANTALLAS (HCI: Consistencia y orientación clara)
   ========================================================================== */
const navButtons = document.querySelectorAll('.nav-btn');
const screens = document.querySelectorAll('.screen');

navButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const targetId = btn.getAttribute('data-target');
    navButtons.forEach(b => b.classList.remove('active'));
    screens.forEach(s => s.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(targetId).classList.add('active');
  });
});

/* ==========================================================================
   2. LÓGICA PANTALLA 1: TRABAJADORES (Simulación IA + Prevención de errores)
   ========================================================================== */
const clinicsData = [
  {
    id: 'san-isidro',
    name: 'Centro Médico San Isidro',
    specialty: 'Medicina General • Traumatología • Lab',
    travelMin: 8,
    waitMin: 15,
    cost: 35,
    todayAvailable: true,
    reserved: false
  },
  {
    id: 'miraflores',
    name: 'Policlínico Miraflores',
    specialty: 'Medicina General • Chequeo Ejecutivo',
    travelMin: 18,
    waitMin: 5,
    cost: 20,
    todayAvailable: true,
    reserved: false
  }
];

let activeFilter = 'nearest';
let searchQuery = '';

const filterExplanations = {
  nearest: 'IA ordenando por menor tiempo de traslado desde tu ubicación laboral.',
  wait: 'IA priorizando salas con menor tiempo de espera en recepción.',
  cost: 'IA destacando la sede con el copago más económico según tu plan.',
  today: 'IA verificando cupos confirmados para atención inmediata hoy mismo.'
};

function renderClinics() {
  const container = document.getElementById('clinics-container');
  container.innerHTML = '';

  // Filtrado por buscador rápido
  const filtered = clinicsData.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.specialty.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Ordenamiento dinámico según criterio de IA seleccionado
  filtered.sort((a, b) => {
    if (activeFilter === 'nearest') return a.travelMin - b.travelMin;
    if (activeFilter === 'wait') return a.waitMin - b.waitMin;
    if (activeFilter === 'cost') return a.cost - b.cost;
    if (activeFilter === 'today') return a.waitMin - b.waitMin;
    return 0;
  });

  filtered.forEach((clinic, index) => {
    const isBest = index === 0;
    const card = document.createElement('article');
    card.className = `card clinic-card ${isBest ? 'recommended' : ''}`;

    card.innerHTML = `
      <span class="top-pick-tag">⭐ MEJOR OPCIÓN IA</span>
      <h3 class="clinic-title">${clinic.name}</h3>
      <p class="clinic-sub">${clinic.specialty}</p>
      <div class="metrics-grid">
        <div class="metric-item">
          <span>Viaje</span>
          <strong>${clinic.travelMin} min</strong>
        </div>
        <div class="metric-item">
          <span>Espera</span>
          <strong>${clinic.waitMin} min</strong>
        </div>
        <div class="metric-item">
          <span>Copago</span>
          <strong>S/ ${clinic.cost}</strong>
        </div>
      </div>
      <button
        class="btn-primary"
        data-clinic-id="${clinic.id}"
        ${clinic.reserved ? 'disabled' : ''}
      >
        ${clinic.reserved ? 'Turno reservado (#402)' : 'Reservar turno'}
      </button>
    `;
    container.appendChild(card);
  });

  // Asignar eventos a los botones de reserva
  container.querySelectorAll('.btn-primary').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-clinic-id');
      const targetClinic = clinicsData.find(c => c.id === id);
      if (targetClinic && !targetClinic.reserved) {
        // HCI: Prevención de errores - Deshabilitar botón tras reservar
        targetClinic.reserved = true;
        renderClinics();

        // HCI: Visibilidad del estado del sistema
        const banner = document.getElementById('worker-feedback');
        const text = document.getElementById('worker-feedback-text');
        text.textContent = `¡Turno reservado! Código #402 en ${targetClinic.name}.`;
        banner.classList.add('visible');
      }
    });
  });
}

document.querySelectorAll('.filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    activeFilter = chip.getAttribute('data-filter');
    document.getElementById('ai-explanation').textContent = filterExplanations[activeFilter];
    renderClinics();
  });
});

document.getElementById('worker-search').addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderClinics();
});

renderClinics();

/* ==========================================================================
   3. LÓGICA PANTALLA 2: FAMILIAS (Control de IA + Cupos en tiempo real)
   ========================================================================== */
const familyProfiles = {
  mama: {
    title: 'Chequeos recomendados para Mamá:',
    criteria: [
      { label: 'Control preventivo ginecológico anual', checked: true },
      { label: 'Despistaje de anemia y perfil lipídico', checked: true },
      { label: 'Recordatorio de vacuna Influenza estacional', checked: false }
    ]
  },
  mateo: {
    title: 'Chequeos recomendados para Mateo (5 años):',
    criteria: [
      { label: 'Refuerzo de vacunación escolar (SPR / DPT)', checked: true },
      { label: 'Control de crecimiento, talla y peso', checked: true },
      { label: 'Evaluación odontológica y agudeza visual', checked: true }
    ]
  },
  papa: {
    title: 'Chequeos recomendados para Papá:',
    criteria: [
      { label: 'Chequeo cardiovascular y presión arterial', checked: true },
      { label: 'Control de glucosa en ayunas', checked: true },
      { label: 'Evaluación oftalmológica laboral', checked: false }
    ]
  }
};

function renderFamilyCriteria(memberKey) {
  const profile = familyProfiles[memberKey];
  document.getElementById('family-ai-title').textContent = profile.title;
  const list = document.getElementById('family-criteria-list');
  list.innerHTML = '';

  profile.criteria.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'criteria-item';
    row.innerHTML = `
      <label>
        <input type="checkbox" ${item.checked ? 'checked' : ''} data-idx="${idx}" />
        <span>${item.label}</span>
      </label>
    `;
    row.querySelector('input').addEventListener('change', (e) => {
      profile.criteria[idx].checked = e.target.checked;
    });
    list.appendChild(row);
  });
}

document.querySelectorAll('.profile-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.profile-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    renderFamilyCriteria(pill.getAttribute('data-member'));
  });
});

renderFamilyCriteria('mateo');

// Lógica de inscripción en campaña (descuento de cupos en tiempo real)
let availableSlots = 12;
const totalSlots = 50;
let childEnrolled = false;

const btnEnroll = document.getElementById('btn-enroll-child');
const btnShare = document.getElementById('btn-share-campaign');
const familyFeedback = document.getElementById('family-feedback');
const familyFeedbackText = document.getElementById('family-feedback-text');

btnEnroll.addEventListener('click', () => {
  if (!childEnrolled && availableSlots > 0) {
    availableSlots -= 1;
    childEnrolled = true;
    const pct = Math.round((availableSlots / totalSlots) * 100);

    document.getElementById('slots-text').textContent = `Quedan ${availableSlots} cupos disponibles de ${totalSlots}`;
    document.getElementById('slots-percent').textContent = `${pct}%`;
    document.getElementById('slots-bar').style.width = `${pct}%`;

    btnEnroll.disabled = true;
    btnEnroll.textContent = '✓ Mateo inscrito en la jornada';

    familyFeedbackText.textContent = '¡Inscripción confirmada para Mateo! Cupo asegurado.';
    familyFeedback.classList.add('visible');
  }
});

btnShare.addEventListener('click', () => {
  familyFeedbackText.textContent = 'Enlace verificado del MINSA / Salud al Día copiado al portapapeles.';
  familyFeedback.classList.add('visible');
});

/* ==========================================================================
   4. LÓGICA PANTALLA 3: ADULTOS MAYORES (Diseño Inclusivo + Voz Editable)
   ========================================================================== */
let selectedSeniorService = 'Consulta Médica General';
const seniorOptions = document.querySelectorAll('.senior-option');
const voiceAiPanel = document.getElementById('voice-ai-panel');

seniorOptions.forEach(opt => {
  opt.addEventListener('click', () => {
    seniorOptions.forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
    selectedSeniorService = opt.getAttribute('data-service');

    // Mostrar panel de dictado editable si elige la opción de voz IA
    if (selectedSeniorService === 'Hablar para pedir cita (IA)') {
      voiceAiPanel.classList.add('visible');
    } else {
      voiceAiPanel.classList.remove('visible');
    }
  });
});

// Simulación de dictado alternativo con texto editable (HCI: Control del usuario)
const samplePhrases = [
  'Necesito una cita con medicina general por la mañana porque me duele un poco la rodilla.',
  'Quisiera agendar mi control de presión arterial para este jueves temprano.',
  'Necesito renovar mi receta médica de todos los meses.'
];
let phraseIndex = 0;

document.getElementById('btn-simulate-dictation').addEventListener('click', () => {
  phraseIndex = (phraseIndex + 1) % samplePhrases.length;
  document.getElementById('voice-transcript').value = samplePhrases[phraseIndex];
});

// Simulación visual y sonora (Web Speech API si está disponible) de lectura en voz alta
const btnReadAloud = document.getElementById('btn-read-aloud');
btnReadAloud.addEventListener('click', () => {
  const isSpeaking = btnReadAloud.classList.toggle('speaking');
  const label = document.getElementById('voice-btn-label');

  if (isSpeaking) {
    label.textContent = '🔊 Leyendo instrucciones en voz alta...';
    btnReadAloud.setAttribute('aria-pressed', 'true');
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(
        'Paso 1 de 3. Elige tu atención tocando uno de los tres botones grandes y luego presiona el botón verde Continuar.'
      );
      utterance.lang = 'es-ES';
      utterance.rate = 0.92;
      utterance.onend = () => {
        btnReadAloud.classList.remove('speaking');
        label.textContent = 'Escuchar instrucciones con voz';
      };
      window.speechSynthesis.speak(utterance);
    }
  } else {
    label.textContent = 'Escuchar instrucciones con voz';
    btnReadAloud.setAttribute('aria-pressed', 'false');
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }
});

// Avance al Paso 2 de 3
document.getElementById('btn-senior-continue').addEventListener('click', () => {
  document.getElementById('senior-step-badge').textContent = 'Paso 2 de 3: Elige día y hora';
  document.getElementById('senior-step-1').style.display = 'none';

  const summary = document.getElementById('senior-summary-text');
  if (selectedSeniorService === 'Hablar para pedir cita (IA)') {
    const transcript = document.getElementById('voice-transcript').value.trim();
    summary.innerHTML = `<strong>Motivo dictado:</strong> "${transcript}"<br><br>Ahora buscaremos un horario cómodo para ti.`;
  } else {
    summary.innerHTML = `<strong>Servicio elegido:</strong> ${selectedSeniorService}<br><br>Ahora buscaremos un horario cómodo para ti.`;
  }
  document.getElementById('senior-step-2').classList.add('visible');
});

// Regreso al Paso 1 de 3
document.getElementById('btn-senior-back').addEventListener('click', () => {
  document.getElementById('senior-step-badge').textContent = 'Paso 1 de 3: Elige tu atención';
  document.getElementById('senior-step-2').classList.remove('visible');
  document.getElementById('senior-step-1').style.display = 'flex';
});

// Botón de soporte humano inmediato
document.getElementById('btn-senior-support').addEventListener('click', () => {
  const banner = document.getElementById('senior-feedback');
  document.getElementById('senior-feedback-text').textContent =
    'Conectando con un asesor humano de Salud al Día (Línea gratuita 0800-1234)...';
  banner.classList.add('visible');
});