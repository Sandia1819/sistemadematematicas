    // Variables del juego
    let semillas = 0;
    let meta = 5;
    let nivel = 1;
    let tiempoInicio = Date.now();
    let tiempoInterval;
    let juegoCompletado = false;

    // Elementos del DOM
    const campo = document.getElementById("campo");
    const contador = document.getElementById("contador");
    const metaElement = document.getElementById("meta");
    const progreso = document.getElementById("progreso");
    const mensajeFinal = document.getElementById("mensajeFinal");
    const mensajePista = document.getElementById("mensajePista");
    const nivelDisplay = document.getElementById("nivelDisplay");

    // Sonidos simulados con efectos visuales
    const efectosSonido = {
      plantar: () => crearEfectoVisual('🎵'),
      completar: () => crearConfetti(),
      clic: () => {}
    };

    // Inicializar juego
    function inicializarJuego() {
      actualizarDisplay();
      iniciarTemporizador();
      mostrarTutorial();
    }

    // Actualizar display
    function actualizarDisplay() {
      contador.textContent = `🌱 Semillas: ${semillas}`;
      metaElement.textContent = meta;
      nivelDisplay.textContent = nivel;
      const porcentaje = Math.min((semillas / meta) * 100, 100);
      progreso.style.width = `${porcentaje}%`;
    }

    // Temporizador
    function iniciarTemporizador() {
      tiempoInterval = setInterval(() => {
        if (!juegoCompletado) {
          const tiempoTranscurrido = Math.floor((Date.now() - tiempoInicio) / 1000);
          const minutos = Math.floor(tiempoTranscurrido / 60);
          const segundos = tiempoTranscurrido % 60;
          document.getElementById('tiempo').textContent = 
            `⏱️ ${minutos.toString().padStart(2, '0')}:${segundos.toString().padStart(2, '0')}`;
        }
      }, 1000);
    }

    // Evento principal del juego
    campo.addEventListener("click", (e) => {
      if (juegoCompletado) return;
      
      // Solo permitir clics en el área de tierra (parte inferior del campo)
      const rect = campo.getBoundingClientRect();
      const clickY = e.clientY - rect.top;
      const campoHeight = campo.offsetHeight;
      
      // Verificar si el clic está en el área de tierra (50% inferior del campo)
      if (clickY < campoHeight * 0.5) {
        mostrarMensaje("¡Haz clic en la tierra marrón para plantar! 🌱", 'warning');
        return;
      }
      
      // Crear efecto de clic
      crearEfectoClic(e.offsetX, e.offsetY);
      
      // Incrementar contador
      semillas++;
      actualizarDisplay();
      efectosSonido.plantar();

      // Crear semilla con posición mejorada
      const semilla = document.createElement("div");
      semilla.classList.add("semilla");
      
      // Posición más inteligente (evitar bordes)
      const x = Math.max(25, Math.min(e.offsetX - 17.5, campo.offsetWidth - 60));
      const y = Math.max(campoHeight * 0.5, Math.min(e.offsetY - 17.5, campo.offsetHeight - 60));
      
      semilla.style.left = x + "px";
      semilla.style.top = y + "px";
      
      // Añadir número de semilla
      const numeroSemilla = document.createElement("div");
      numeroSemilla.classList.add("number-display");
      numeroSemilla.textContent = semillas;
      numeroSemilla.style.left = (x + 40) + "px";
      numeroSemilla.style.top = (y - 20) + "px";
      campo.appendChild(numeroSemilla);
      
      // Remover número después de un tiempo
      setTimeout(() => {
        if (numeroSemilla.parentNode) {
          numeroSemilla.parentNode.removeChild(numeroSemilla);
        }
      }, 2000);

      campo.appendChild(semilla);

      // Hacer que las semillas cercanas crezcan
      animarSemillasCercanas(x, y);

      // Verificar si se completó la meta
      if (semillas >= meta) {
        completarNivel();
      }
    });

    // Crear efecto de clic
    function crearEfectoClic(x, y) {
      const efecto = document.createElement("div");
      efecto.classList.add("click-effect");
      efecto.style.left = (x - 30) + "px";
      efecto.style.top = (y - 30) + "px";
      campo.appendChild(efecto);
      
      setTimeout(() => {
        if (efecto.parentNode) {
          efecto.parentNode.removeChild(efecto);
        }
      }, 600);
    }

    // Animar semillas cercanas
    function animarSemillasCercanas(x, y) {
      const semillasExistentes = campo.querySelectorAll('.semilla');
      semillasExistentes.forEach(semilla => {
        const semillaX = parseInt(semilla.style.left);
        const semillaY = parseInt(semilla.style.top);
        const distancia = Math.sqrt((x - semillaX) ** 2 + (y - semillaY) ** 2);
        
        if (distancia < 80) {
          semilla.classList.add('creciendo');
          setTimeout(() => semilla.classList.remove('creciendo'), 1000);
        }
      });
    }

    // Completar nivel
    function completarNivel() {
      juegoCompletado = true;
      clearInterval(tiempoInterval);
      efectosSonido.completar();
      
      const tiempoTotal = Math.floor((Date.now() - tiempoInicio) / 1000);
      const mensajes = [
        "🎉 ¡Increíble! ¡Eres un jardinero experto! 🎉",
        "🌟 ¡Fantástico! ¡Tu jardín está hermoso! 🌟",
        "🏆 ¡Excelente trabajo! ¡Completaste la meta! 🏆",
        "🎊 ¡Maravilloso! ¡Eres genial contando! 🎊"
      ];
      
      mensajeFinal.innerHTML = `
        ${mensajes[Math.floor(Math.random() * mensajes.length)]}
        <br><br>
        <div style="font-size: 1.2rem; margin-top: 1rem;">
          ⏱️ Tiempo: ${Math.floor(tiempoTotal / 60)}:${(tiempoTotal % 60).toString().padStart(2, '0')}<br>
          🌱 Semillas plantadas: ${semillas}
        </div>
      `;
      mensajeFinal.style.display = "block";

      // Guardar progreso
      guardarProgreso(100);

      // Auto-reiniciar después de 4 segundos
      setTimeout(() => {
        mensajeFinal.style.display = "none";
        siguienteNivel();
      }, 4000);
    }

    // Siguiente nivel
    function siguienteNivel() {
      nivel++;
      meta = Math.min(3 + (nivel * 2), 15); // Progresión más gradual
      reiniciarJuego();
      mostrarMensaje(`🆙 ¡Nivel ${nivel}! Nueva meta: ${meta} semillas`, 'info');
    }

    // Reiniciar juego
    function reiniciarJuego() {
      semillas = 0;
      juegoCompletado = false;
      tiempoInicio = Date.now();
      campo.innerHTML = "";
      actualizarDisplay();
      
      if (tiempoInterval) clearInterval(tiempoInterval);
      iniciarTemporizador();
      
      // Efecto de limpieza
      campo.style.transform = 'scale(0.95)';
      setTimeout(() => {
        campo.style.transform = 'scale(1)';
      }, 200);
    }

    // Mostrar pista
    function mostrarPista() {
      const faltantes = meta - semillas;
      const pistas = [
        `💡 ¡Necesitas plantar ${faltantes} semillas más!`,
        "🌱 ¡Haz clic en la tierra marrón para plantar!",
        "🎯 ¡Cada clic planta una semilla mágica!",
        "✨ ¡Las semillas cercanas crecen juntas!",
        "🌟 ¡Puedes hacerlo! ¡Sigue plantando!",
        `🔢 ¡Ya tienes ${semillas} de ${meta} semillas!`
      ];
      
      let pistaSeleccionada;
      if (faltantes > 0) {
        pistaSeleccionada = pistas[0]; // Mostrar cuántas faltan
      } else {
        pistaSeleccionada = pistas[Math.floor(Math.random() * (pistas.length - 1)) + 1];
      }
      
      mensajePista.textContent = pistaSeleccionada;
      mensajePista.style.display = 'block';
      
      setTimeout(() => {
        mensajePista.style.display = 'none';
      }, 3000);
    }

    // Tutorial inicial
    function mostrarTutorial() {
      setTimeout(() => {
        const flecha = document.createElement('div');
        flecha.classList.add('tutorial-arrow');
        flecha.innerHTML = '👆';
        flecha.style.left = '50%';
        flecha.style.top = '70%';
        flecha.style.transform = 'translateX(-50%)';
        campo.appendChild(flecha);
        
        mostrarMensaje("¡Haz clic en la tierra marrón para plantar tu primera semilla! 🌱", 'info');
        
        setTimeout(() => {
          if (flecha.parentNode && semillas === 0) {
            mostrarMensaje("¡Recuerda hacer clic solo en la parte marrón! 🪨", 'info');
          }
          if (flecha.parentNode) {
            flecha.parentNode.removeChild(flecha);
          }
        }, 5000);
      }, 2000);
    }

    // Crear confetti
    function crearConfetti() {
      const emojis = ['🎉', '🎊', '⭐', '✨', '🌟', '🎈', '🌈', '🦄'];
      
      for (let i = 0; i < 30; i++) {
        const confetti = document.createElement('div');
        confetti.classList.add('confetti-piece');
        confetti.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        confetti.style.left = Math.random() * window.innerWidth + 'px';
        confetti.style.animationDelay = Math.random() * 2 + 's';
        document.body.appendChild(confetti);
        
        setTimeout(() => {
          if (confetti.parentNode) {
            confetti.parentNode.removeChild(confetti);
          }
        }, 3000);
      }
    }

    // Crear efecto visual
    function crearEfectoVisual(emoji) {
      const efecto = document.createElement('div');
      efecto.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        font-size: 2rem;
        z-index: 1000;
        animation: bounce 0.5s ease;
        pointer-events: none;
      `;
      efecto.textContent = emoji;
      document.body.appendChild(efecto);
      
      setTimeout(() => {
        if (efecto.parentNode) {
          efecto.parentNode.removeChild(efecto);
        }
      }, 500);
    }

    // Mostrar mensaje general
    function mostrarMensaje(texto, tipo = 'info') {
      const mensaje = document.createElement('div');
      mensaje.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        padding: 1rem 2rem;
        border-radius: 25px;
        font-weight: 700;
        color: white;
        z-index: 1500;
        animation: bounce 0.5s ease;
        text-align: center;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        max-width: 90vw;
        font-size: 1.1rem;
      `;
      
      const colores = {
        success: 'linear-gradient(135deg, #6bcf7f, #4ecdc4)',
        info: 'linear-gradient(135deg, #4ecdc4, #9c88ff)',
        warning: 'linear-gradient(135deg, #ffd93d, #ffab4a)'
      };
      
      mensaje.style.background = colores[tipo] || colores.info;
      mensaje.textContent = texto;
      document.body.appendChild(mensaje);
      
      setTimeout(() => {
        if (mensaje.parentNode) {
          mensaje.parentNode.removeChild(mensaje);
        }
      }, 3000);
    }

    // Guardar progreso
    function guardarProgreso(progreso) {
      try {
        const key = 'progress_juegos1_conteo';
        const data = {
          progreso: progreso,
          tiempo: Date.now(),
          nivel: nivel
        };
        // Usar variables en memoria en lugar de localStorage
        window.gameProgress = data;
        console.log('Progreso guardado:', data);
      } catch (error) {
        console.log('Progreso guardado en memoria');
      }
    }

    // Cargar progreso guardado
    function cargarProgreso() {
      try {
        const data = window.gameProgress;
        if (data && data.nivel) {
          nivel = data.nivel || 1;
          meta = Math.min(3 + ((nivel - 1) * 2), 15);
          mostrarMensaje(`¡Bienvenido de vuelta! Continuando en nivel ${nivel}`, 'info');
        }
      } catch (error) {
        console.log('Iniciando juego nuevo');
      }
    }

    // Eventos adicionales
    document.addEventListener('keydown', (e) => {
      // Tecla Espacio para pista
      if (e.code === 'Space') {
        e.preventDefault();
        mostrarPista();
      }
      // Tecla R para reiniciar
      if (e.code === 'KeyR' && e.ctrlKey) {
        e.preventDefault();
        reiniciarJuego();
        mostrarMensaje('¡Jardín reiniciado! 🔄', 'info');
      }
    });

    // Prevenir clic derecho en el campo de juego
    campo.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      mostrarMensaje("¡Usa clic izquierdo para plantar! 😊", 'warning');
    });

    // Efectos de partículas al mover el mouse sobre el campo
    let particleTimeout;
    campo.addEventListener('mousemove', (e) => {
      clearTimeout(particleTimeout);
      particleTimeout = setTimeout(() => {
        if (Math.random() > 0.98) { // Menos frecuente para mejor rendimiento
          crearMicroParticula(e.offsetX, e.offsetY);
        }
      }, 100);
    });

    function crearMicroParticula(x, y) {
      const particula = document.createElement('div');
      particula.style.cssText = `
        position: absolute;
        left: ${x}px;
        top: ${y}px;
        width: 4px;
        height: 4px;
        background: ${['#FFD700', '#FF6347', '#90EE90'][Math.floor(Math.random() * 3)]};
        border-radius: 50%;
        pointer-events: none;
        animation: fadeOut 1s ease forwards;
      `;
      campo.appendChild(particula);
      
      setTimeout(() => {
        if (particula.parentNode) {
          particula.parentNode.removeChild(particula);
        }
      }, 1000);
    }

    // Función para mostrar información del nivel
    function mostrarInfoNivel() {
      const tiempoLimite = nivel <= 3 ? 'Sin límite' : `${2 + nivel} minutos`;
      const dificultad = nivel <= 2 ? 'Fácil' : nivel <= 4 ? 'Medio' : 'Difícil';
      
      mostrarMensaje(`Nivel ${nivel} - ${dificultad} - Meta: ${meta} semillas`, 'info');
    }

    // Mejorar la experiencia de hover en el campo
    campo.addEventListener('mouseenter', () => {
      if (!juegoCompletado && semillas < 2) {
        campo.style.cursor = 'crosshair';
      }
    });

    campo.addEventListener('mouseleave', () => {
      campo.style.cursor = 'pointer';
    });

    // Prevenir selección de texto accidental
    campo.addEventListener('selectstart', (e) => {
      e.preventDefault();
    });

    // Optimización: limpiar elementos DOM huérfanos
    function limpiarElementosHuerfanos() {
      const elementos = campo.querySelectorAll('.click-effect, .number-display');
      elementos.forEach(elemento => {
        if (elemento.parentNode) {
          elemento.parentNode.removeChild(elemento);
        }
      });
    }

    // Inicializar el juego cuando la página se carga
    document.addEventListener('DOMContentLoaded', () => {
      cargarProgreso();
      inicializarJuego();
      
      // Mensaje de bienvenida más tarde para evitar sobreposición
      setTimeout(() => {
        mostrarMensaje("¡Bienvenido al Jardín Mágico! 🌟", 'success');
        setTimeout(() => {
          mostrarInfoNivel();
        }, 3500);
      }, 1000);
    });

    // Limpiar intervalos y elementos al salir de la página
    window.addEventListener('beforeunload', () => {
      if (tiempoInterval) clearInterval(tiempoInterval);
      limpiarElementosHuerfanos();
    });

    // Manejar visibilidad de la página para pausar/reanudar
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (tiempoInterval) {
          clearInterval(tiempoInterval);
        }
      } else {
        if (!juegoCompletado) {
          iniciarTemporizador();
        }
      }
    });