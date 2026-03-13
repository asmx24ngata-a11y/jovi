// Base de datos de actividades por materia
const actividadesDB = {
    matematicas: [
        {
            id: 1,
            titulo: "Sumas Divertidas",
            emoji: "➕",
            tipo: "suma",
            pregunta: "2 + 3 = ?",
            opciones: [4, 5, 6, 7],
            correcta: 1
        },
        {
            id: 2,
            titulo: "Restas Fáciles",
            emoji: "➖",
            tipo: "resta",
            pregunta: "8 - 3 = ?",
            opciones: [3, 4, 5, 6],
            correcta: 2
        },
        {
            id: 3,
            titulo: "Multiplicaciones",
            emoji: "✖️",
            tipo: "multiplicacion",
            pregunta: "4 × 2 = ?",
            opciones: [6, 7, 8, 9],
            correcta: 2
        },
        {
            id: 4,
            titulo: "Divisiones",
            emoji: "➗",
            tipo: "division",
            pregunta: "10 ÷ 2 = ?",
            opciones: [3, 4, 5, 6],
            correcta: 2
        }
    ],
    artes: [
        {
            id: 1,
            titulo: "Colores Primarios",
            emoji: "🎨",
            tipo: "colores",
            pregunta: "¿Qué color es este? 🔴",
            opciones: ["Azul", "Verde", "Rojo", "Amarillo"],
            correcta: 2
        },
        {
            id: 2,
            titulo: "Formas Geométricas",
            emoji: "🔺",
            tipo: "formas",
            pregunta: "¿Cuántos lados tiene un triángulo?",
            opciones: [2, 3, 4, 5],
            correcta: 1
        },
        {
            id: 3,
            titulo: "Mezcla de Colores",
            emoji: "🌈",
            tipo: "mezcla",
            pregunta: "¿Qué color se forma al mezclar azul y amarillo?",
            opciones: ["Morado", "Verde", "Naranja", "Rosa"],
            correcta: 1
        }
    ],
    castellano: [
        {
            id: 1,
            titulo: "Plurales",
            emoji: "📝",
            tipo: "gramatica",
            pregunta: "¿Cuál es el plural de 'casa'?",
            opciones: ["casas", "casis", "cases", "casoes"],
            correcta: 0
        },
        {
            id: 2,
            titulo: "Sinónimos",
            emoji: "📖",
            tipo: "vocabulario",
            pregunta: "Sinónimo de 'feliz'",
            opciones: ["triste", "contento", "enojado", "cansado"],
            correcta: 1
        },
        {
            id: 3,
            titulo: "Antónimos",
            emoji: "🔄",
            tipo: "vocabulario",
            pregunta: "Antónimo de 'grande'",
            opciones: ["enorme", "pequeño", "alto", "ancho"],
            correcta: 1
        }
    ],
    catalan: [
        {
            id: 1,
            titulo: "Vocabulario Básico",
            emoji: "🏠",
            tipo: "vocabulario",
            pregunta: "¿Cómo se dice 'casa' en catalán?",
            opciones: ["casa", "maison", "house", "Haus"],
            correcta: 0
        },
        {
            id: 2,
            titulo: "Números",
            emoji: "🔢",
            tipo: "numeros",
            pregunta: "¿Cómo se dice 'tres' en catalán?",
            opciones: ["dos", "tres", "quatre", "cinc"],
            correcta: 1
        },
        {
            id: 3,
            titulo: "Colores",
            emoji: "🎨",
            tipo: "colores",
            pregunta: "¿Cómo se dice 'rojo' en catalán?",
            opciones: ["blau", "verd", "vermell", "groc"],
            correcta: 2
        }
    ],
    historia: [
        {
            id: 1,
            titulo: "Descubrimiento de América",
            emoji: "🚢",
            tipo: "fechas",
            pregunta: "¿En qué año llegó Colón a América?",
            opciones: ["1490", "1492", "1495", "1500"],
            correcta: 1
        },
        {
            id: 2,
            titulo: "Arte Renacentista",
            emoji: "🎭",
            tipo: "personajes",
            pregunta: "¿Quién pintó la Mona Lisa?",
            opciones: ["Picasso", "Van Gogh", "Da Vinci", "Michelangelo"],
            correcta: 2
        },
        {
            id: 3,
            titulo: "Civilizaciones",
            emoji: "🏛️",
            tipo: "cultura",
            pregunta: "¿Qué civilización construyó las pirámides?",
            opciones: ["Romana", "Griega", "Egipcia", "Maya"],
            correcta: 2
        }
    ],
    ingles: [
        {
            id: 1,
            titulo: "Animales",
            emoji: "🐕",
            tipo: "vocabulario",
            pregunta: "¿Cómo se dice 'perro' en inglés?",
            opciones: ["cat", "dog", "bird", "fish"],
            correcta: 1
        },
        {
            id: 2,
            titulo: "Colores",
            emoji: "🔵",
            tipo: "colores",
            pregunta: "What color is the sky?",
            opciones: ["Red", "Green", "Blue", "Yellow"],
            correcta: 2
        },
        {
            id: 3,
            titulo: "Números",
            emoji: "🔢",
            tipo: "numeros",
            pregunta: "¿Cómo se dice 'cinco' en inglés?",
            opciones: ["four", "five", "six", "seven"],
            correcta: 1
        }
    ]
};

let materiaActual = null;
let actividadActual = null;
let puntuacion = 0;
let preguntaActual = 0;

// Abrir materia y mostrar actividades
function abrirMateria(materia) {
    materiaActual = materia;
    const modal = document.getElementById('actividadModal');
    const container = document.getElementById('actividadesContainer');
    const actividades = actividadesDB[materia];
    
    const nombresMaterias = {
        matematicas: '📐 Matemáticas',
        artes: '🎨 Artes',
        castellano: '📖 Castellano',
        catalan: '📕 Catalán',
        historia: '🏛️ Historia',
        ingles: '🌍 Inglés'
    };
    
    container.innerHTML = `
        <div class="materia-header">
            <h2>${nombresMaterias[materia]}</h2>
            <p>Elige una actividad para comenzar</p>
        </div>
        <div class="actividades-list">
            ${actividades.map(act => `
                <div class="actividad-item" onclick="iniciarActividad(${act.id})">
                    <div class="actividad-emoji">${act.emoji}</div>
                    <div class="actividad-info">
                        <h3>${act.titulo}</h3>
                        <p>¡Pon a prueba tus conocimientos!</p>
                    </div>
                    <div class="actividad-arrow">▶️</div>
                </div>
            `).join('')}
        </div>
    `;
    
    modal.style.display = 'block';
}

// Iniciar actividad específica
function iniciarActividad(actividadId) {
    const actividades = actividadesDB[materiaActual];
    actividadActual = actividades.find(a => a.id === actividadId);
    preguntaActual = 0;
    puntuacion = 0;
    
    mostrarPregunta();
}

// Mostrar pregunta
function mostrarPregunta() {
    const container = document.getElementById('actividadesContainer');
    const actividad = actividadActual;
    
    container.innerHTML = `
        <div class="quiz-container">
            <div class="quiz-header">
                <button class="btn-volver" onclick="volverAMateria()">← Volver</button>
                <div class="quiz-progress">
                    <span>Pregunta ${preguntaActual + 1}</span>
                    <span>⭐ Puntos: ${puntuacion}</span>
                </div>
            </div>
            
            <div class="personaje-animado">
                <div class="personaje">🎓</div>
                <div class="personaje-burbuja">
                    ${actividad.pregunta}
                </div>
            </div>
            
            <div class="opciones-container">
                ${actividad.opciones.map((opcion, index) => `
                    <button class="opcion-btn" onclick="verificarRespuesta(${index})">
                        ${opcion}
                    </button>
                `).join('')}
            </div>
            
            <div id="resultadoQuiz"></div>
        </div>
    `;
}

// Verificar respuesta
function verificarRespuesta(seleccion) {
    const actividad = actividadActual;
    const resultadoDiv = document.getElementById('resultadoQuiz');
    const botones = document.querySelectorAll('.opcion-btn');
    
    botones.forEach(btn => btn.disabled = true);
    
    if (seleccion === actividad.correcta) {
        botones[seleccion].classList.add('correcta');
        puntuacion += 10;
        resultadoDiv.innerHTML = `
            <div class="resultado-mensaje exito">
                <span>🎉</span> ¡Correcto! Muy bien hecho
            </div>
        `;
        setTimeout(() => {
            siguientePregunta();
        }, 1500);
    } else {
        botones[seleccion].classList.add('incorrecta');
        botones[actividad.correcta].classList.add('correcta');
        resultadoDiv.innerHTML = `
            <div class="resultado-mensaje error">
                <span>💪</span> La respuesta correcta era: ${actividad.opciones[actividad.correcta]}
            </div>
        `;
        setTimeout(() => {
            siguientePregunta();
        }, 2000);
    }
}

// Siguiente pregunta
function siguientePregunta() {
    const actividades = actividadesDB[materiaActual];
    preguntaActual++;
    
    if (preguntaActual < actividades.length) {
        actividadActual = actividades[preguntaActual];
        mostrarPregunta();
    } else {
        mostrarResultadoFinal();
    }
}

// Mostrar resultado final
function mostrarResultadoFinal() {
    const container = document.getElementById('actividadesContainer');
    const maxPuntos = actividadesDB[materiaActual].length * 10;
    const porcentaje = (puntuacion / maxPuntos) * 100;
    
    let mensaje = '';
    let emoji = '';
    
    if (porcentaje >= 80) {
        mensaje = '¡Excelente! 🌟';
        emoji = '🏆';
    } else if (porcentaje >= 60) {
        mensaje = '¡Muy bien! 👍';
        emoji = '👏';
    } else {
        mensaje = '¡Sigue practicando! 💪';
        emoji = '📚';
    }
    
    container.innerHTML = `
        <div class="resultado-final">
            <div class="resultado-emoji">${emoji}</div>
            <h2>${mensaje}</h2>
            <div class="puntuacion-final">
                <div class="puntos">${puntuacion} / ${maxPuntos}</div>
                <div class="porcentaje">${porcentaje}%</div>
            </div>
            <div class="resultado-botones">
                <button class="btn-reiniciar" onclick="reiniciarActividad()">🔄 Intentar de Nuevo</button>
                <button class="btn-volver-materia" onclick="volverAMateria()">📋 Volver a Materias</button>
            </div>
        </div>
    `;
}

// Reiniciar actividad
function reiniciarActividad() {
    const actividades = actividadesDB[materiaActual];
    actividadActual = actividades[0];
    preguntaActual = 0;
    puntuacion = 0;
    mostrarPregunta();
}

// Volver a la lista de materias
function volverAMateria() {
    const actividades = actividadesDB[materiaActual];
    const container = document.getElementById('actividadesContainer');
    
    const nombresMaterias = {
        matematicas: '📐 Matemáticas',
        artes: '🎨 Artes',
        castellano: '📖 Castellano',
        catalan: '📕 Catalán',
        historia: '🏛️ Historia',
        ingles: '🌍 Inglés'
    };
    
    container.innerHTML = `
        <div class="materia-header">
            <h2>${nombresMaterias[materiaActual]}</h2>
            <p>Elige una actividad para comenzar</p>
        </div>
        <div class="actividades-list">
            ${actividades.map(act => `
                <div class="actividad-item" onclick="iniciarActividad(${act.id})">
                    <div class="actividad-emoji">${act.emoji}</div>
                    <div class="actividad-info">
                        <h3>${act.titulo}</h3>
                        <p>¡Pon a prueba tus conocimientos!</p>
                    </div>
                    <div class="actividad-arrow">▶️</div>
                </div>
            `).join('')}
        </div>
    `;
}

// Cerrar modal
function cerrarMateria() {
    document.getElementById('actividadModal').style.display = 'none';
    materiaActual = null;
    actividadActual = null;
}

// Cerrar modal al hacer clic fuera
window.onclick = function(event) {
    const modal = document.getElementById('actividadModal');
    if (event.target == modal) {
        cerrarMateria();
    }
}