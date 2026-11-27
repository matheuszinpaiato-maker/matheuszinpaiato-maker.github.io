document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
    const loader = document.getElementById("loader");
    const barra = document.getElementById("loader-progresso");
    const porcentagem = document.getElementById("loader-porcentagem");

    const TEMPO_MINIMO = 1500;
    const inicio = Date.now();
    let progresso = 0;
    let paginaCarregada = false;

    function atualizar(valor) {
        progresso = Math.min(valor, 100);
        barra.style.width = progresso + "%";
        porcentagem.textContent = Math.floor(progresso) + "%";
    }

    const intervalo = setInterval(() => {
        const limite = paginaCarregada ? 100 : 90;
        if (progresso < limite) {
            atualizar(progresso + Math.random() * 8 + 2);
        }

        const tempoPassou = Date.now() - inicio >= TEMPO_MINIMO;
        if (paginaCarregada && tempoPassou && progresso >= 100) {
            clearInterval(intervalo);
            esconderLoader();
        }
    }, 120);
    window.addEventListener("load", () => {
        paginaCarregada = true;
    });
    function esconderLoader() {
        loader.classList.add("escondido");
        document.body.classList.remove("carregando");
        iniciarAnimacoes();
        setTimeout(() => loader.remove(), 800);
    }

    setTimeout(() => {
        if (document.getElementById("loader")) {
            clearInterval(intervalo);
            atualizar(100);
            esconderLoader();
        }
    }, 8000);

    let animacoesIniciadas = false;
    function iniciarAnimacoes() {
        if (animacoesIniciadas) return;
        animacoesIniciadas = true;
        const alvos = document.querySelectorAll(".reveal");
        const observer = new IntersectionObserver(
            (entradas) => {
                entradas.forEach((entrada) => {
                    if (entrada.isIntersecting) {
                        entrada.target.classList.add("visivel");
                        observer.unobserve(entrada.target);
                    }
                });
            },
            { threshold: 0.15 }
        );
        alvos.forEach((el) => observer.observe(el));

        iniciarDigitacao();
    }

    function iniciarDigitacao() {
        const el = document.getElementById("digitando");
        if (!el) return;
        let frases;
        try {
            frases = JSON.parse(el.dataset.frases);
        } catch {
            return;
        }
        let f = 0;
        let c = 0;
        let apagando = false;
        function digitar() {
            const frase = frases[f];
            el.textContent = frase.substring(0, c);
            let velocidade = apagando ? 35 : 70;
            if (!apagando && c === frase.length) {
                velocidade = 1800; // pausa com a frase completa
                apagando = true;
            } else if (apagando && c === 0) {
                apagando = false;
                f = (f + 1) % frases.length;
                velocidade = 400;
            }
            c += apagando ? -1 : 1;
            c = Math.max(0, Math.min(c, frase.length));
            setTimeout(digitar, velocidade);
        }
        el.textContent = "";
        digitar();
    }

    const botaoMenu = document.getElementById("menu-toggle");
    const menu = document.getElementById("menu");
    botaoMenu.addEventListener("click", () => {
        const aberto = menu.classList.toggle("aberto");
        botaoMenu.setAttribute("aria-expanded", aberto);
        botaoMenu.querySelector("i").className = aberto ? "fa-solid fa-xmark" : "fa-solid fa-bars";
    });

    menu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            menu.classList.remove("aberto");
            botaoMenu.setAttribute("aria-expanded", "false");
            botaoMenu.querySelector("i").className = "fa-solid fa-bars";
        });
    });

    const header = document.querySelector("header");
    const voltarTopo = document.getElementById("voltar-topo");
    const links = document.querySelectorAll("nav a");
    const secoes = [...links]
        .map((l) => document.querySelector(l.getAttribute("href")))
        .filter(Boolean);
    function aoRolar() {
        const y = window.scrollY;
        header.classList.toggle("rolou", y > 40);
        voltarTopo.classList.toggle("mostrar", y > 400);
        let atual = null;
        secoes.forEach((secao) => {
            if (secao.getBoundingClientRect().top <= 140) atual = secao.id;
        });
        links.forEach((l) => {
            l.classList.toggle("ativo", l.getAttribute("href") === "#" + atual);
        });
    }
    window.addEventListener("scroll", aoRolar, { passive: true });
    aoRolar();
    voltarTopo.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    const form = document.getElementById("form-contato");
    const status = document.getElementById("form-status");
    const NUMERO_WHATSAPP = "5519971099241";
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const campos = [
            document.getElementById("nome"),
            document.getElementById("email"),
            document.getElementById("mensagem"),
        ];
        let valido = true;
        campos.forEach((campo) => {
            const ok = campo.value.trim() !== "" && campo.checkValidity();
            campo.classList.toggle("erro", !ok);
            if (!ok) valido = false;
        });
        if (!valido) {
            status.textContent = "Preencha todos os campos corretamente.";
            status.className = "form-status falha";
            return;
        }
        const [nome, email, mensagem] = campos.map((c) => c.value.trim());
        const texto =
            `Olá! Meu nome é ${nome}.\n` +
            `Email: ${email}\n\n` +
            `${mensagem}`;
        window.open(
            `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(texto)}`,
            "_blank",
            "noopener"
        );
        status.textContent = "Obrigado! Abrindo o WhatsApp para enviar sua mensagem...";
        status.className = "form-status ok";
        form.reset();
    });
    form.querySelectorAll("input, textarea").forEach((campo) => {
        campo.addEventListener("input", () => campo.classList.remove("erro"));
    });
});