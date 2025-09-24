    // Datos de los grados y niveles
    const grados = {
      1: {
        titulo: "Primer Grado (3-4 años)",
        niveles: [
          { nombre: "Conteo", url: "juegos1/conteo.html", icono: "🔢", descripcion: "Aprende a contar del 1 al 10 con divertidos juegos visuales" },
          { nombre: "Aventura Matemática de Formas", url: "juegos2/formas.html", icono: "🎨🧮", descripcion: "Clasifica círculos, cuadrados y triángulos mientras practicas sumas divertidas"},
          { nombre: "Números", url: "juegos3/numeros.html", icono: "🔢", descripcion: "Reconoce y aprende los números del 1 al 10" }
        ]
      },
      2: {
        titulo: "Segundo Grado (4-5 años)",
        niveles: [
          { nombre: "Conteo Avanzado", url: "juegos/conteo.html", icono: "🧮", descripcion: "Cuenta objetos y aprende números más grandes" },
          { nombre: "Patrones", url: "juegos/patrones.html", icono: "🎭", descripcion: "Identifica y crea secuencias y patrones matemáticos" },
          { nombre: "Comparación", url: "juegos/comparacion.html", icono: "⚖️", descripcion: "Compara cantidades: mayor, menor e igual" }
        ]
      },
      3: {
        titulo: "Tercer Grado (5-6 años)",
        niveles: [
          { nombre: "Suma", url: "juegos/suma.html", icono: "➕", descripcion: "Aprende a sumar números de forma fácil y divertida" },
          { nombre: "Geometría", url: "juegos/formas.html", icono: "🔺", descripcion: "Conoce las formas geométricas básicas y sus propiedades" },
          { nombre: "Lógica", url: "juegos/logica.html", icono: "🧩", descripcion: "Desarrolla el pensamiento lógico con puzzles matemáticos" }
        ]
      }
    };

    // Obtener el grado de la URL (ej: grado.html?grado=1)
    const params = new URLSearchParams(window.location.search);
    const gradoId = params.get("grado");

    // Función para cargar y mostrar los niveles
    function cargarNiveles() {
      if (gradoId && grados[gradoId]) {
        // Actualizar el título del grado
        document.getElementById("gradoTitulo").textContent = grados[gradoId].titulo;
        
        const nivelesContainer = document.getElementById("nivelesContainer");
        nivelesContainer.innerHTML = ""; // Limpiar contenido previo
        
        // Crear las tarjetas de niveles dinámicamente
        grados[gradoId].niveles.forEach((nivel, index) => {
          const levelCard = document.createElement("div");
          levelCard.className = "level-card";
          levelCard.style.animationDelay = `${index * 0.1}s`;
          
          // Simular progreso (esto se puede conectar con datos reales del localStorage)
          const progress = getGameProgress(nivel.url);
          const statusClass = progress === 100 ? 'completed' : '';
          if (statusClass) levelCard.classList.add(statusClass);
          
          levelCard.innerHTML = `
            <div class="level-icon">${nivel.icono}</div>
            <h2 class="level-title">${nivel.nombre}</h2>
            <p class="level-description">${nivel.descripcion}</p>
            <div class="level-progress">
              <div class="level-progress-bar" style="width: ${progress}%"></div>
            </div>
            <div class="level-status">${getStatusText(progress)}</div>
          `;
          
          // Agregar evento click para navegar al juego
          levelCard.onclick = () => {
            // Efecto visual antes de navegar
            levelCard.style.transform = 'scale(0.95)';
            setTimeout(() => {
              levelCard.style.transform = '';
              showMessage(`¡Iniciando ${nivel.nombre}!`, 'success');
              
              // Navegar al juego después de un breve delay para el efecto
              setTimeout(() => {
                window.location.href = nivel.url;
              }, 500);
            }, 200);
          };
          
          nivelesContainer.appendChild(levelCard);
        });
      } else {
        // Mostrar error si no se encuentra el grado
        document.body.innerHTML = `
          <div style="
            display: flex; 
            flex-direction: column; 
            align-items: center; 
            justify-content: center; 
            min-height: 100vh; 
            text-align: center;
            color: white;
            font-family: 'Fredoka One', cursive;
          ">
            <div style="font-size: 5rem; margin-bottom: 2rem;">😕</div>
            <h2 style="font-size: 3rem; margin-bottom: 1rem;">¡Ups!</h2>
            <p style="font-size: 1.5rem; margin-bottom: 2rem;">No encontramos ese grado</p>
            <a href="index.html" style="
              background: linear-gradient(135deg, #ff6b6b, #ffd93d);
              color: white;
              text-decoration: none;
              padding: 1rem 2rem;
              border-radius: 25px;
              font-size: 1.2rem;
              font-weight: bold;
              transition: all 0.3s ease;
            " onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'">
              🏠 Volver al inicio
            </a>
          </div>
        `;
      }
    }

    // Función para obtener el progreso de un juego (simulado)
    function getGameProgress(gameUrl) {
      // Aquí podrías conectar con localStorage o una API real
      // Por ahora retornamos valores aleatorios para demostración
      const saved = localStorage.getItem(`progress_${gameUrl}`);
      if (saved) return parseInt(saved);
      
      // Simular progreso aleatorio para demostración
      return Math.floor(Math.random() * 101);
    }

    // Función para obtener el texto del estado basado en el progreso
    function getStatusText(progress) {
      if (progress === 0) return "Sin empezar";
      if (progress === 100) return "Completado ✓";
      return `En progreso - ${progress}%`;
    }

    // Funcionalidad del toggle de tema
    const themeToggle = document.querySelector('.theme-toggle');
    const themeIcon = document.querySelector('.theme-icon');
    const body = document.body;

    themeToggle.addEventListener('click', () => {
      body.classList.toggle('dark-theme');
      
      if (body.classList.contains('dark-theme')) {
        themeIcon.textContent = '☀️';
        localStorage.setItem('theme', 'dark');
      } else {
        themeIcon.textContent = '🌙';
        localStorage.setItem('theme', 'light');
      }
    });

    // Cargar tema guardado
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      body.classList.add('dark-theme');
      themeIcon.textContent = '☀️';
    }

    // Función para mostrar ayuda
    function showHelp() {
      showMessage('💡 Tip: ¡Completa los niveles para mejorar tus habilidades matemáticas!', 'info');
    }

    // Sistema de mensajes
    function showMessage(text, type = 'info') {
      const message = document.createElement('div');
      message.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 2rem;
        border-radius: 10px;
        color: white;
        font-weight: 600;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        max-width: 300px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      `;
      
      const colors = {
        success: 'linear-gradient(135deg, #6bcf7f, #4ecdc4)',
        warning: 'linear-gradient(135deg, #ffd93d, #ffab4a)',
        error: 'linear-gradient(135deg, #ff6b6b, #ff8cc8)',
        info: 'linear-gradient(135deg, #4ecdc4, #9c88ff)'
      };
      
      message.style.background = colors[type] || colors.info;
      message.textContent = text;
      
      document.body.appendChild(message);
      
      setTimeout(() => {
        message.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => message.remove(), 300);
      }, 3000);
    }

    // Añadir animaciones CSS para mensajes
    const messageStyles = document.createElement('style');
    messageStyles.textContent = `
      @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
      }
    `;
    document.head.appendChild(messageStyles);

    // Inicializar la página cuando se carga
    document.addEventListener('DOMContentLoaded', cargarNiveles);