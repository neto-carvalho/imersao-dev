let cardContainer = document.querySelector(".card-container");
let campoBusca = document.querySelector("#campo-busca");
let dados = [];

// Efeito de placeholder animado
(function() {
    const placeholders = [
        "Pesquisar",
        "Buscar tecnologias...",
        "Encontrar linguagens...",
        "Explorar conhecimento..."
    ];
    let currentIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    
    function typePlaceholder() {
        const currentPlaceholder = placeholders[currentIndex];
        
        if (!isDeleting && charIndex < currentPlaceholder.length) {
            campoBusca.placeholder = currentPlaceholder.substring(0, charIndex + 1);
            charIndex++;
            setTimeout(typePlaceholder, 100);
        } else if (isDeleting && charIndex > 0) {
            campoBusca.placeholder = currentPlaceholder.substring(0, charIndex - 1);
            charIndex--;
            setTimeout(typePlaceholder, 50);
        } else if (!isDeleting && charIndex === currentPlaceholder.length) {
            setTimeout(() => {
                isDeleting = true;
                typePlaceholder();
            }, 2000);
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            currentIndex = (currentIndex + 1) % placeholders.length;
            setTimeout(typePlaceholder, 500);
        }
    }
    
    // Inicia apenas se o campo não estiver focado
    campoBusca.addEventListener("focus", () => {
        campoBusca.placeholder = "Pesquisar";
    });
    
    campoBusca.addEventListener("blur", () => {
        if (!campoBusca.value) {
            charIndex = 0;
            isDeleting = false;
            typePlaceholder();
        }
    });
    
    // Inicia o efeito após um pequeno delay
    setTimeout(typePlaceholder, 1000);
})();

async function iniciarBusca() {
    // Se os dados ainda não foram carregados, busca do JSON.
    if (dados.length === 0) {
        try {
            let resposta = await fetch("data.json");
            dados = await resposta.json();
        } catch (error) {
            console.error("Falha ao buscar dados:", error);
            return; // Interrompe a execução se houver erro
        }
    }

    const termoBusca = campoBusca.value.toLowerCase().trim();
    const dadosFiltrados = dados.filter(dado => 
        dado.nome.toLowerCase().includes(termoBusca) || 
        dado.descricao.toLowerCase().includes(termoBusca) ||
        (dado.tags && dado.tags.some(tag => tag.toLowerCase().includes(termoBusca)))
    );

    renderizarCards(dadosFiltrados);
}

function renderizarCards(dados) {
    cardContainer.innerHTML = ""; // Limpa os cards existentes antes de renderizar novos
    
    if (dados.length === 0) {
        cardContainer.innerHTML = `
            <div class="no-results">
                <p>Nenhum resultado encontrado. Tente buscar por outra linguagem ou tecnologia.</p>
            </div>
        `;
        return;
    }
    
    for (let dado of dados) {
        let article = document.createElement("article");
        article.classList.add("card");
        
        // Renderiza tags se existirem
        let tagsHTML = "";
        if (dado.tags && dado.tags.length > 0) {
            tagsHTML = `<div class="tags">${dado.tags.slice(0, 3).map(tag => `<span class="tag">${tag}</span>`).join("")}</div>`;
        }
        
        article.innerHTML = `
            <div class="card-header">
                <h2>${dado.nome}</h2>
                <span class="year-badge">${dado.data_criacao}</span>
            </div>
            <p class="description">${dado.descricao}</p>
            ${tagsHTML}
            <a href="${dado.link_oficial}" target="_blank" class="card-link">
                <span>Saiba mais</span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M6 3L11 8L6 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </a>
        `;
        cardContainer.appendChild(article);
    }
}

// Adiciona suporte para Enter na busca
campoBusca.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        iniciarBusca();
    }
});

// Sistema de partículas animadas no background
(function() {
    const canvas = document.getElementById("particles-canvas");
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    let particles = [];
    let animationId;
    
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    
    function createParticle() {
        return {
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 2 + 1,
            speedX: (Math.random() - 0.5) * 0.5,
            speedY: (Math.random() - 0.5) * 0.5,
            opacity: Math.random() * 0.5 + 0.2,
            color: Math.random() > 0.5 ? 'rgba(99, 102, 241, ' : 'rgba(167, 139, 250, '
        };
    }
    
    function initParticles() {
        particles = [];
        const particleCount = Math.floor((canvas.width * canvas.height) / 15000);
        for (let i = 0; i < particleCount; i++) {
            particles.push(createParticle());
        }
    }
    
    function drawParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach((particle, index) => {
            // Atualiza posição
            particle.x += particle.speedX;
            particle.y += particle.speedY;
            
            // Rebote nas bordas
            if (particle.x < 0 || particle.x > canvas.width) particle.speedX *= -1;
            if (particle.y < 0 || particle.y > canvas.height) particle.speedY *= -1;
            
            // Desenha partícula
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            ctx.fillStyle = particle.color + particle.opacity + ')';
            ctx.fill();
            
            // Conecta partículas próximas
            particles.slice(index + 1).forEach(otherParticle => {
                const dx = particle.x - otherParticle.x;
                const dy = particle.y - otherParticle.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 120) {
                    ctx.beginPath();
                    ctx.moveTo(particle.x, particle.y);
                    ctx.lineTo(otherParticle.x, otherParticle.y);
                    ctx.strokeStyle = `rgba(99, 102, 241, ${0.1 * (1 - distance / 120)})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            });
        });
        
        animationId = requestAnimationFrame(drawParticles);
    }
    
    function startParticles() {
        resizeCanvas();
        initParticles();
        drawParticles();
    }
    
    window.addEventListener("resize", () => {
        resizeCanvas();
        initParticles();
    });
    
    // Inicia quando a página carregar
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", startParticles);
    } else {
        startParticles();
    }
})();