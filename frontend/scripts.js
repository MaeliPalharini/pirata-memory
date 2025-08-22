let cartas = [];
let primeiraCarta, segundaCarta;
let cartasViradas = 0;
let travaCartas = false;
let tempoRestante = 60;
let contagem;
let nivelAtual = 'Marujo';

const conquistas = [
    { nome: 'Marujo', desbloqueada: false, img: 'assets/marujo.png' },
    { nome: 'Imediato', desbloqueada: false, img: 'assets/imediato.png' },
    { nome: 'Capitão', desbloqueada: false, img: 'assets/capitao.png' }
];


// Função para exibir a tela inicial
function mostrarTelaInicial() {
    document.getElementById('container-pai').innerHTML = `
        <div id="tela-inicial" class="tela-inicial">
            <button id="btn-iniciar-jogo" class="btn">Iniciar jogo</button>
            <button id="btn-conquistas" class="btn">Conquistas</button>
        </div>
    `;
    document.getElementById('btn-iniciar-jogo').addEventListener('click', mostrarTelaSelecaoNivel);
    document.getElementById('btn-conquistas').addEventListener('click', mostrarConquistas);
}

// Função para exibir a seleção de nível
function mostrarTelaSelecaoNivel() {
    document.getElementById('container-pai').innerHTML = `
        <div class="selecao-nivel">
            <h2>Escolha o nível que vai jogar</h2>
            <button id="nivelMarujo" class="btn">Marujo</button>
            <button id="nivelImediato" class="btn">Imediato</button>
            <button id="nivelCapitao" class="btn">Capitão</button>
            <button id="btn-voltar" class="btn">Voltar</button>
        </div>
    `;
    document.getElementById('nivelMarujo').addEventListener('click', () => iniciarJogo('Marujo'));
    document.getElementById('nivelImediato').addEventListener('click', () => iniciarJogo('Imediato'));
    document.getElementById('nivelCapitao').addEventListener('click', () => iniciarJogo('Capitao'));
    document.getElementById('btn-voltar').addEventListener('click', mostrarTelaInicial);
}

// Função para iniciar o jogo
function iniciarJogo(nivel) {
    const niveis = {
        Marujo: { cartas: 8, tempo: 60 },
        Imediato: { cartas: 12, tempo: 90 },
        Capitao: { cartas: 20, tempo: 120 }
    };

    const config = niveis[nivel];
    cartasViradas = 0;
    clearInterval(contagem);
    tempoRestante = config.tempo;

    // Exibe a tela do jogo
    document.getElementById('container-pai').innerHTML = `
        <div id="tela-jogo" class="tela-jogo">
            <div id="relogio">Tempo restante: <span id="tempo">${formatarTempo(tempoRestante)}</span></div>
            <div class="cartas-container"></div> <!-- Container para as cartas -->
        </div>
    `;

    // Gera as cartas no container
    gerarCartas(config.cartas);

    // Adiciona o evento de virar carta
    document.querySelectorAll('.cartas').forEach(carta => carta.addEventListener('click', virarCarta));

    // Inicia a contagem regressiva
    nivelAtual = nivel
    iniciarContagemRegressiva(config.tempo);
}

// Função para gerar as cartas dinamicamente
function gerarCartas(quantidade) {
    cartas = [];
    const container = document.querySelector('.cartas-container');

    for (let i = 0; i < quantidade / 2; i++) {
        const cartaHTML = `
            <div class="cartas">
                <img src="../assets/0.png" alt="frente" class="carta-frente">
                <img src="assets/${(i + 1)}.png" alt="verso" class="carta-verso">
            </div>
        `;
        cartas.push(cartaHTML);
        cartas.push(cartaHTML);
    }

    // Embaralha as cartas
    cartas = embaralhar(cartas);

    // Insere as cartas no container
    container.innerHTML = cartas.join('');

    // Exibe o container das cartas
    container.style.display = 'grid';
}

// Função para embaralhar as cartas
function embaralhar(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function iniciarContagemRegressiva(tempo) {
    const relogioContainer = document.getElementById('relogio'); // Container para o relógio e o GIF
    relogioContainer.innerHTML = `
        <img src="../assets/ampulheta.gif" alt="Relógio GIF" class="gif-relogio">
        <span class="tempo-texto">Tempo restante: </span>
        <span id="tempo"></span>
    `;

    const relogio = document.getElementById('tempo');
    tempoRestante = tempo;

    contagem = setInterval(() => {
        tempoRestante--;
        relogio.textContent = formatarTempo(tempoRestante);
        if (tempoRestante <= 0) {
            clearInterval(contagem);
            alert('O tempo acabou! Tente novamente.');
            reiniciarJogo();
        }
    }, 1000);
}


// Função para formatar o tempo em minutos e segundos
function formatarTempo(segundos) {
    const minutos = Math.floor(segundos / 60);
    const segundosRestantes = segundos % 60;
    return `${minutos}:${segundosRestantes < 10 ? '0' : ''}${segundosRestantes}`;
}

// Função para virar carta
function virarCarta() {
    if (travaCartas || this === primeiraCarta || tempoRestante <= 0) return;

    this.classList.add('virada');
    if (!primeiraCarta) {
        primeiraCarta = this;
        return;
    }

    segundaCarta = this;
    verificarPar();
}

// Função para verificar se as cartas combinam
function verificarPar() {
    const ehPar = primeiraCarta.querySelector('.carta-verso').src === segundaCarta.querySelector('.carta-verso').src;
    ehPar ? desativarCartas() : desvirarCartas();
}

// Função para desativar as cartas combinadas
function desativarCartas() {
    primeiraCarta.removeEventListener('click', virarCarta);
    segundaCarta.removeEventListener('click', virarCarta);
    cartasViradas += 2; // Incrementa o contador de cartas corretamente combinadas
    resetarJogo();
}

// Função para desvirar as cartas se não forem iguais
function desvirarCartas() {
    travaCartas = true;
    setTimeout(() => {
        primeiraCarta.classList.remove('virada');
        segundaCarta.classList.remove('virada');
        resetarJogo();
    }, 1000);
}

// document.getElementById('nevoeiro').style.display = 'none';

// Função para resetar jogo
function resetarJogo() {
    [primeiraCarta, segundaCarta, travaCartas] = [null, null, false];

    // Verificar vitória apenas quando todas as cartas tiverem sido combinadas corretamente
    if (cartasViradas === document.querySelectorAll('.cartas').length && tempoRestante > 0) {
        clearInterval(contagem);
        setTimeout(() => {
            alert('Parabéns, sua recompensa aumentou!!');
            let resposta = prompt('Quer ir para o próximo nível? (Responda "Sim" ou "Não")');

            conquistas.filter((nivel) => {if (nivel.nome.toLowerCase() === nivelAtual.toLowerCase()) nivel.desbloqueada = true})

            if (resposta.toLowerCase() === 'sim') {
                proximoNivel();
            } else if (resposta.toLowerCase() === 'não') {
                mostrarTelaInicial();
            } else {
                alert('Resposta inválida. Reiniciando o nível atual.');
                iniciarJogo(nivelAtual);
            }
        }, 500);
    }
}

function proximoNivel(){
    if (nivelAtual === 'Marujo') {
        nivelAtual = 'Imediato';
        iniciarJogo(nivelAtual);
    } else if (nivelAtual === 'Imediato') {
        nivelAtual = 'Capitao';
        iniciarJogo(nivelAtual);
    } else {
        mostrarTelaFinal();
    }
}

function mostrarConquistas() {
    const containerPai = document.getElementById('container-pai');
    containerPai.innerHTML = ''; // Limpa o conteúdo atual

    const conquistasDesbloqueadas = conquistas.filter(c => c.desbloqueada);

    if (conquistasDesbloqueadas.length === 0) {
        // Se não houver conquistas desbloqueadas
        containerPai.innerHTML = `
            <div class="sem-conquista">
                <img src="../assets/bobo.png" alt="Sem Conquistas" id="imagem-bobo">
                <audio id="audio-sem-conquista">
                    <source src="../assets/semconquista.mp3" type="audio/mpeg">
                </audio>
                <button id="btn-voltar-conquistas" class="btn">Voltar</button>
            </div>
        `;

        document.getElementById('btn-voltar-conquistas').addEventListener('click', mostrarTelaInicial);

        const audio = document.getElementById('audio-sem-conquista');
        if (audio) {
            audio.play().catch((error) => {
                console.log('O navegador bloqueou a reprodução automática:', error);
            });
        }
    } else {
        // Se houver conquistas
        let content = '';
        conquistas.filter(conquista => conquista.desbloqueada ?
            content += `<div class="conquistas">
            <img src="assets/${conquista.nome.toLowerCase()}.png" alt="${conquista.nome.toLowerCase()}" class="imagem-conquista">
            <p>${conquista.nome.toLowerCase()}</p>
        </div>` : '');

        // Inserir o conteúdo das conquistas e o botão "Voltar"
        containerPai.innerHTML = content + `
        <button id="btn-voltar-conquistas" class="btn">Voltar</button>
        <audio id="audio-conquista">
            <source src="../assets/conquista.mp3" type="audio/mpeg">
        </audio>
    `;

        document.getElementById('btn-voltar-conquistas').addEventListener('click', mostrarTelaInicial);

        // Tocar o áudio de conquista desbloqueada
        const audio = document.getElementById('audio-conquista');
        if (audio) {
            audio.play().catch((error) => {
                console.log('O navegador bloqueou a reprodução automática:', error);
            });
        }
    }

    function mostrarTelaFinal() {
        document.getElementById('container-pai').innerHTML = `
        <div class="tela-final">
            <img src="../assets/onepiece.gif" alt="one" class="onepiece">
            <div class="mensagem-final">
                <h1>Parabéns, você conquistou todos os níveis e chegou ao One Piece!</h1>
                <h2>Agora você é o Rei dos Piratas!</h2>
                <button class="btn" onclick="mostrarTelaInicial()">Voltar ao início</button>
            </div>
        </div>
    `;
    }
}

window.onload = mostrarTelaInicial;
