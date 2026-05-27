// ========== GESTIÓN DE DATOS DEL SUEÑO ==========

const STORAGE_KEY = 'dreaminsight_sleep_data';
let sleepRecords = [];

function loadData() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        sleepRecords = JSON.parse(stored);
    } else {
        sleepRecords = [];
    }
    updateStats();
    updateSolutions();
}

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sleepRecords));
    updateStats();
    updateSolutions();
}

function addRecord(record) {
    sleepRecords.unshift(record);
    if (sleepRecords.length > 30) {
        sleepRecords = sleepRecords.slice(0, 30);
    }
    saveData();
}

function clearAllData() {
    if (confirm('⚠️ ¿Estás seguro de que quieres borrar TODOS tus registros de sueño? Esta acción no se puede deshacer.')) {
        sleepRecords = [];
        saveData();
        
        const msgDiv = document.getElementById('confirmationMessage');
        if (msgDiv) {
            msgDiv.style.display = 'block';
            msgDiv.innerHTML = '🗑️ Todos tus datos han sido eliminados.';
            setTimeout(() => {
                msgDiv.style.display = 'none';
            }, 3000);
        }
        
        const form = document.getElementById('sleepForm');
        if (form) form.reset();
        setDefaultDate();
    }
}

function updateStats() {
    const avgSleepEl = document.getElementById('avgSleep');
    const badDaysEl = document.getElementById('badDays');
    const totalRecordsEl = document.getElementById('totalRecords');
    const avgBadgeEl = document.getElementById('avgBadge');
    const badDaysBadgeEl = document.getElementById('badDaysBadge');
    const recordsBadgeEl = document.getElementById('recordsBadge');
    
    if (!avgSleepEl) return;
    
    if (sleepRecords.length === 0) {
        avgSleepEl.textContent = '--';
        badDaysEl.textContent = '--';
        totalRecordsEl.textContent = '0';
        if (avgBadgeEl) avgBadgeEl.textContent = 'Sin datos';
        if (badDaysBadgeEl) badDaysBadgeEl.textContent = '📉 Registra tu sueño';
        if (recordsBadgeEl) recordsBadgeEl.textContent = '📝 Comienza ahora';
        return;
    }

    const last7Days = sleepRecords.slice(0, 7);
    const totalHours = last7Days.reduce((sum, record) => sum + record.hours, 0);
    const avgHours = (totalHours / last7Days.length).toFixed(1);
    const badDays = last7Days.filter(record => record.hours < 7).length;
    
    avgSleepEl.textContent = avgHours;
    badDaysEl.textContent = badDays;
    totalRecordsEl.textContent = sleepRecords.length;
    
    if (avgBadgeEl) {
        if (avgHours < 6) {
            avgBadgeEl.textContent = '⚠️ Muy bajo - Necesitas ayuda';
            avgBadgeEl.className = 'stat-badge danger';
        } else if (avgHours < 7) {
            avgBadgeEl.textContent = '⚠️ Por debajo de lo recomendado';
            avgBadgeEl.className = 'stat-badge warning';
        } else {
            avgBadgeEl.textContent = '✅ ¡Buen descanso!';
            avgBadgeEl.className = 'stat-badge success';
        }
    }
    
    if (badDaysBadgeEl) {
        if (badDays >= 5) {
            badDaysBadgeEl.textContent = '⚠️ ¡Alerta! Muchos días malos';
            badDaysBadgeEl.className = 'stat-badge danger';
        } else if (badDays >= 3) {
            badDaysBadgeEl.textContent = '📉 Necesitas mejorar';
            badDaysBadgeEl.className = 'stat-badge warning';
        } else if (badDays > 0) {
            badDaysBadgeEl.textContent = '📊 Puedes mejorar';
            badDaysBadgeEl.className = 'stat-badge';
        } else {
            badDaysBadgeEl.textContent = '🌟 ¡Todos los días bien!';
            badDaysBadgeEl.className = 'stat-badge success';
        }
    }
    
    if (recordsBadgeEl) {
        recordsBadgeEl.textContent = `📝 ${sleepRecords.length} registros`;
    }
}

function updateSolutions() {
    const solutionsContainer = document.getElementById('solutionsContainer');
    const solutionsSubtitle = document.getElementById('solutionsSubtitle');
    
    if (!solutionsContainer) return;
    
    if (sleepRecords.length === 0) {
        solutionsContainer.innerHTML = '<div class="loading-solutions">🌟 Completa el formulario arriba para recibir recomendaciones personalizadas</div>';
        if (solutionsSubtitle) solutionsSubtitle.textContent = 'Registra tu primer sueño para ver recomendaciones';
        return;
    }
    
    const lastRecord = sleepRecords[0];
    const hours = lastRecord.hours;
    const stressLevel = lastRecord.stressLevel;
    
    if (hours < 6) {
        if (solutionsSubtitle) solutionsSubtitle.textContent = '⚠️ Detectamos que dormiste muy poco. Estas soluciones son para ti:';
    } else if (hours < 7) {
        if (solutionsSubtitle) solutionsSubtitle.textContent = '📊 Puedes mejorar tus horas de sueño. Prueba estas recomendaciones:';
    } else {
        if (solutionsSubtitle) solutionsSubtitle.textContent = '🌟 ¡Buen descanso! Sigue manteniendo estos hábitos:';
    }
    
    let solutions = [];
    
    if (hours < 6) {
        solutions = [
            { icon: "🕯️", text: "Establece una rutina fija: acuéstate siempre a la misma hora" },
            { icon: "📵", text: "Apaga pantallas 1 hora antes de dormir (luz azul afecta el sueño)" },
            { icon: "🍵", text: "Prueba infusiones relajantes: valeriana, manzanilla o pasiflora" },
            { icon: "🎧", text: "Meditación guiada o sonidos de lluvia antes de dormir" },
            { icon: "🏃", text: "Evita ejercicio intenso 3 horas antes de acostarte" },
            { icon: "☕", text: "Reduce cafeína después de las 5 PM" }
        ];
    } else if (hours < 7) {
        solutions = [
            { icon: "⏰", text: "Ajusta tu alarma para tener al menos 7h de descanso" },
            { icon: "📖", text: "Lee un libro físico (sin pantallas) 20 minutos antes de dormir" },
            { icon: "🌡️", text: "Mantén tu habitación a temperatura fresca (18-20°C)" },
            { icon: "🧘", text: "Practica respiración profunda: inhala 4s, aguanta 7s, exhala 8s" }
        ];
    } else {
        solutions = [
            { icon: "✅", text: "¡Sigue así! Mantén tu rutina de sueño saludable" },
            { icon: "📊", text: "Sigue registrando tus horas para mantener el hábito" },
            { icon: "🌞", text: "Aprovecha la luz natural al despertar para regular tu ritmo circadiano" }
        ];
    }
    
    if (stressLevel === 'alto' || stressLevel === 'muy_alto') {
        solutions.unshift({ icon: "😟", text: "⚠️ Detectamos estrés elevado. Prueba journaling antes de dormir para liberar pensamientos" });
        solutions.unshift({ icon: "🎨", text: "Actividad relajante 1 hora antes: dibujar, escuchar música suave o estiramientos" });
    } else if (stressLevel === 'moderado') {
        solutions.unshift({ icon: "💭", text: "Escribe 3 cosas positivas del día antes de dormir (reduce ansiedad nocturna)" });
    }
    
    if (lastRecord.notes && lastRecord.notes.toLowerCase().includes('pesadilla')) {
        solutions.unshift({ icon: "🌙", text: "Mencionaste pesadillas. Prueba visualización positiva antes de dormir: imagina un lugar tranquilo" });
    }
    if (lastRecord.notes && (lastRecord.notes.toLowerCase().includes('café') || lastRecord.notes.toLowerCase().includes('cafeina'))) {
        solutions.unshift({ icon: "☕", text: "Evita cafeína después del mediodía para mejorar la calidad del sueño" });
    }
    
    solutionsContainer.innerHTML = solutions.map(solution => `
        <div class="solution-item">
            <span class="solution-icon">${solution.icon}</span>
            <span>${solution.text}</span>
        </div>
    `).join('');
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    const date = document.getElementById('sleepDate').value;
    const hours = parseFloat(document.getElementById('sleepHours').value);
    const bedTime = document.getElementById('bedTime').value;
    const wakeTime = document.getElementById('wakeTime').value;
    const stressLevel = document.getElementById('stressLevel').value;
    const notes = document.getElementById('notes').value;
    
    if (!date) {
        alert('Por favor selecciona una fecha');
        return;
    }
    if (isNaN(hours) || hours < 0 || hours > 24) {
        alert('Por favor ingresa horas válidas (0-24)');
        return;
    }
    if (!bedTime || !wakeTime) {
        alert('Por favor ingresa hora de acostarte y levantarte');
        return;
    }
    
    const newRecord = {
        id: Date.now(),
        date: date,
        hours: hours,
        bedTime: bedTime,
        wakeTime: wakeTime,
        stressLevel: stressLevel,
        notes: notes || '',
        timestamp: new Date().toISOString()
    };
    
    addRecord(newRecord);
    
    const msgDiv = document.getElementById('confirmationMessage');
    if (msgDiv) {
        msgDiv.style.display = 'block';
        msgDiv.innerHTML = `✅ ¡Registro guardado! Dormiste ${hours} horas el ${date}.`;
        setTimeout(() => {
            msgDiv.style.display = 'none';
        }, 3000);
    }
    
    document.getElementById('notes').value = '';
    document.getElementById('stressLevel').value = 'ninguno';
    
    // Scroll suave a estadísticas
    setTimeout(() => {
        document.getElementById('estadisticas').scrollIntoView({ behavior: 'smooth' });
    }, 500);
}

function setDefaultDate() {
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('sleepDate');
    if (dateInput && !dateInput.value) {
        dateInput.value = today;
    }
}

// ========== FUNCIÓN PARA AÑADIR EL LOGO ==========
function setLogo(imagePath) {
    const logoImg = document.getElementById('logoImg');
    const logoPlaceholder = document.getElementById('logoPlaceholder');
    
    const imgTest = new Image();
    imgTest.onload = function() {
        logoImg.src = imagePath;
        logoImg.classList.add('active');
        logoPlaceholder.style.display = 'none';
        console.log('✅ Logo cargado correctamente:', imagePath);
    };
    imgTest.onerror = function() {
        console.warn('⚠️ No se pudo cargar la imagen en:', imagePath);
        console.warn('Asegúrate de que el archivo existe y la ruta es correcta.');
    };
    imgTest.src = imagePath;
}

// ========== INICIALIZACIÓN ==========
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    setDefaultDate();
    
    const form = document.getElementById('sleepForm');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    }
    
    const clearBtn = document.getElementById('clearDataBtn');
    if (clearBtn) {
        clearBtn.addEventListener('click', clearAllData);
    }
});

// ========== AÑADE TU LOGO AQUÍ ==========
// Cambia 'tu-logo.png' por el nombre real de tu archivo de imagen
// Ejemplo: setLogo('mi-logo.png');
setLogo('ChatGPT Image 18 may 2026, 09_38_04.png');
