// Sistema de puntos y progreso del usuario
class MathMasterApp {
    constructor() {
        this.puntos = 0;
        this.logros = [];
        this.progreso = {
            kinder: 0,
            primaria: 0,
            secundaria: 0,
            universidad: 0
        };
        this.init();
    }

    init() {
        this.loadUserData();
        this.setupEventListeners();
        this.updateDisplay();
        this.animateOnLoad();
    }

    // Cargar datos del usuario desde localStorage
    loadUserData() {
        const savedData = this.getSavedData();
        this.puntos = savedData.puntos || 0;
        this.logros = savedData.logros || [];
        this.progreso = { ...this.progreso, ...savedData.progreso };
    }

    // Obtener datos guardados con manejo de errores
    getSavedData() {
        try {
            const saved = localStorage.getItem('mathMasterData');
            if (saved) {
                return JSON.parse(saved);
            }
        } catch (e) {
            console.error('Error loading data:', e);
            localStorage.removeItem('mathMasterData'); // Limpia datos corruptos
        }
        return {
            puntos: 0,
            logros: [],
            progreso: {
                kinder: 0,
                primaria: 0,
                secundaria: 0,
                universidad: 0
            }
        };
    }

    // Guardar progreso
    saveProgress() {
        const data = {
            puntos: this.puntos,
            logros: this.logros,
            progreso: this.progreso
        };
        localStorage.setItem('mathMasterData', JSON.stringify(data));
    }

    // Actualizar puntos del usuario (previene negativos)
    updatePoints(newPoints) {
        if (newPoints < 0) return; // Prevenir puntos negativos
        this.puntos += newPoints;
        this.saveProgress();
        this.updateDisplay();
        this.showPointsAnimation(newPoints);
        this.checkAchievements();
    }

    // Actualizar visualización de puntos y progreso dinámico
    updateDisplay() {
        const pointsElement = document.getElementById('user-points');
        if (pointsElement) {
            pointsElement.textContent = `${this.puntos.toLocaleString()} Puntos`;
        }
        // Actualiza progresos en tarjetas dinámicamente
        Object.keys(this.progreso).forEach(level => {
            const progressBar = document.querySelector(`[data-level="${level}"] .progress`);
            if (progressBar) {
                progressBar.style.width = this.progreso[level] + '%';
            }
        });
    }

    // Animación de puntos ganados
    showPointsAnimation(points) {
        const pointsContainer = document.querySelector('.points-container');
        if (!pointsContainer) return;

        const animation = document.createElement('div');
        animation.textContent = `+${points}`;
        animation.className = 'points-animation';
        pointsContainer.appendChild(animation);

        setTimeout(() => {
            animation.remove();
        }, 2000);
    }

    // Verificar logros desbloqueados (expandidos con más logros)
    checkAchievements() {
        const achievements = [
            { id: 'primer_punto', points: 1, name: 'Primer Paso', description: '¡Ganaste tu primer punto!' },
            { id: 'puntos_100', points: 100, name: 'Centurión', description: '¡Alcanzaste 100 puntos!' },
            { id: 'puntos_500', points: 500, name: 'Maestro Matemático', description: '¡Increíbles 500 puntos!' },
            { id: 'nivel_kinder', points: 50, name: 'Graduado Kinder', description: '¡Completaste Preescolar!' } // Nuevo
        ];

        achievements.forEach(achievement => {
            if (this.puntos >= achievement.points && !this.logros.includes(achievement.id)) {
                this.logros.push(achievement.id);
                this.showAchievementNotification(achievement);
                this.saveProgress();
            }
        });
    }

    // Mostrar notificación de logro (con ARIA para accesibilidad)
    showAchievementNotification(achievement) {
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.setAttribute('role', 'alert');
        notification.setAttribute('aria-live', 'polite');
        notification.innerHTML = `
            <i class="fas fa-trophy"></i>
            <div>
                <h4>¡Nuevo Logro!</h4>
                <p>${achievement.name}</p>
                <span>${achievement.description}</span>
            </div>
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3500);
    }

    // Configurar event listeners (con debounce para hover)
    setupEventListeners() {
        // Navegación por niveles
        document.addEventListener('click', (e) => {
            if (e.target.closest('.nivel-card')) {
                e.preventDefault();
                const card = e.target.closest('.nivel-card');
                this.handleLevelClick(card);
            }
        });

        // Efectos hover en tarjetas (debounced)
        const debounce = (fn, delay) => {
            let timer;
            return (...args) => {
                clearTimeout(timer);
                timer = setTimeout(() => fn(...args), delay);
            };
        };

        document.querySelectorAll('.nivel-card').forEach(card => {
            card.addEventListener('mouseenter', debounce(() => this.handleCardHover(card), 100));
            card.addEventListener('mouseleave', debounce(() => this.handleCardLeave(card), 100));
        });

        // Keyboard navigation para accesibilidad
        document.querySelectorAll('.nivel-card').forEach(card => {
            card.setAttribute('tabindex', '0');
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    this.handleLevelClick(card);
                }
            });
        });
    }

    // Manejar click en tarjeta de nivel
    handleLevelClick(card) {
        const level = card.dataset.level;
        if (!this.canAccessLevel(level)) {
            this.showLockedLevelModal(level);
            return;
        }

        this.showLevelTransition(level);
        
        setTimeout(() => {
            const levelMap = {
                kinder: 'temas/1Preescolar/preescolar.html', // Unificado
                primaria: 'primaria.html',
                secundaria: 'secundaria.html',
                universidad: 'universidad.html'
            };
            
            if (levelMap[level]) {
                window.location.href = levelMap[level];
            }
        }, 500);
    }

    // Verificar si el nivel está desbloqueado (mejorado con kinder como base)
    canAccessLevel(level) {
        const requirements = {
            primaria: { points: 50, achievements: ['primer_punto'] },
            secundaria: { points: 200 },
            universidad: { points: 500 }
        };
        
        if (level === 'kinder') return true; // Siempre accesible
        const req = requirements[level] || {};
        return this.puntos >= (req.points || 0) && 
               (!req.achievements || req.achievements.every(a => this.logros.includes(a)));
    }

    // Mostrar modal de nivel bloqueado (con ARIA)
    showLockedLevelModal(level) {
        const modal = document.createElement('div');
        modal.className = 'locked-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.innerHTML = `
            <div class="modal-content">
                <i class="fas fa-lock"></i>
                <h2>Nivel Bloqueado</h2>
                <p>Necesitas más puntos para desbloquear este nivel</p>
                <button onclick="this.closest('.locked-modal').remove()">Entendido</button>
            </div>
        `;
        document.body.appendChild(modal);
        modal.focus(); // Focus para accesibilidad
    }

    // Animación de transición entre niveles
    showLevelTransition(level) {
        const overlay = document.createElement('div');
        overlay.className = 'level-transition';
        overlay.innerHTML = `
            <i class="fas fa-spinner fa-spin"></i>
            <h3>Cargando ${level.charAt(0).toUpperCase() + level.slice(1)}...</h3>
        `;
        document.body.appendChild(overlay);
    }

    // Efectos de hover para tarjetas
    handleCardHover(card) {
        const icon = card.querySelector('.card-icon');
        if (icon) {
            icon.style.transform = 'scale(1.1) rotate(5deg)';
        }
    }

    handleCardLeave(card) {
        const icon = card.querySelector('.card-icon');
        if (icon) {
            icon.style.transform = 'scale(1) rotate(0deg)';
        }
    }

    // Animaciones al cargar la página
    animateOnLoad() {
        setTimeout(() => {
            this.animateProgressBars();
        }, 500);

        this.animatePointsCounter();
    }

    // Animar barras de progreso
    animateProgressBars() {
        document.querySelectorAll('.progress').forEach(bar => {
            const level = bar.closest('[data-level]')?.dataset.level;
            if (level) {
                const progress = this.progreso[level] || 0;
                bar.style.width = progress + '%';
            }
        });
    }

    // Animar contador de puntos
    animatePointsCounter() {
        const pointsElement = document.getElementById('user-points');
        if (!pointsElement || this.puntos === 0) return;

        let current = 0;
        const increment = this.puntos / 50;
        const timer = setInterval(() => {
            current += increment;
            if (current >= this.puntos) {
                current = this.puntos;
                clearInterval(timer);
            }
            pointsElement.textContent = `${Math.floor(current)} Puntos`;
        }, 30);
    }

    // Función para completar tema (validación de params)
    completeTema(points, temaName) {
        points = parseInt(points) || 0; // Validar
        if (points <= 0 || !temaName) return;
        this.updatePoints(points);
        this.showCompletionModal(points, temaName);
        
        // Actualizar progreso del nivel
        const currentPage = window.location.pathname.split('/').pop();
        const level = currentPage.split('.')[0];
        if (level && this.progreso[level] !== undefined) {
            this.updateProgress(level, this.progreso[level] + 10);
        }
    }

    // Modal de completar tema (con ARIA)
    showCompletionModal(points, temaName) {
        const modal = document.createElement('div');
        modal.className = 'completion-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.innerHTML = `
            <div class="modal-content">
                <i class="fas fa-check-circle"></i>
                <h2>¡Tema Completado!</h2>
                <p>Has terminado: <strong>${temaName}</strong></p>
                <div class="points-earned">
                    <i class="fas fa-star"></i>
                    <span>+${points} puntos ganados</span>
                </div>
                <button onclick="this.closest('.completion-modal').remove()">
                    Continuar
                </button>
            </div>
        `;
        document.body.appendChild(modal);
        modal.focus();
    }

    // Actualizar progreso de un nivel (clamp entre 0-100)
    updateProgress(nivel, porcentaje) {
        if (this.progreso[nivel] !== undefined) {
            this.progreso[nivel] = Math.min(100, Math.max(0, porcentaje));
            this.saveProgress();
            this.animateProgressBars();
        }
    }

    // Cargar temas para un nivel (expandidos)
    loadTemas(nivel) {
        const temasDB = {
            kinder: [
                { id: 'contar', nombre: 'Contar hasta 10', puntos: 10 },
                { id: 'sumas-basicas', nombre: 'Sumas básicas', puntos: 15 }
            ],
            primaria: [
                { id: 'multiplicar', nombre: 'Tablas de multiplicar', puntos: 20 },
                { id: 'fracciones', nombre: 'Fracciones básicas', puntos: 25 },
                { id: 'geometria', nombre: 'Figuras geométricas', puntos: 30 }
            ],
            secundaria: [
                { id: 'algebra', nombre: 'Álgebra básica', puntos: 40 },
                { id: 'ecuaciones', nombre: 'Ecuaciones lineales', puntos: 50 }
            ],
            universidad: [
                { id: 'calculo', nombre: 'Cálculo diferencial', puntos: 60 },
                { id: 'estadistica', nombre: 'Estadística avanzada', puntos: 70 }
            ]
        };
        return temasDB[nivel] || [];
    }

    // Nueva: Reset progreso (para debugging o usuario)
    resetProgress() {
        this.puntos = 0;
        this.logros = [];
        this.progreso = { kinder: 0, primaria: 0, secundaria: 0, universidad: 0 };
        this.saveProgress();
        this.updateDisplay();
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.app = new MathMasterApp();
    
    // Completar tema si se especifica en la URL
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('complete')) {
        const temaId = urlParams.get('complete');
        const temaPoints = parseInt(urlParams.get('points')) || 10;
        const temaName = urlParams.get('name') || temaId;
        app.completeTema(temaPoints, temaName);
    }

    // Botón de reset (opcional, agrégalo en HTML si quieres)
    const resetBtn = document.getElementById('reset-progress');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => app.resetProgress());
    }
});