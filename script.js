document.addEventListener('DOMContentLoaded', () => {
  const htmlEl = document.documentElement;
  let tamanhoAtual = 16;

  // Controles de tamanho de fonte
  const btnAumentar = document.getElementById('btn-aumentar');
  const btnDiminuir = document.getElementById('btn-diminuir');
  const btnResetar = document.getElementById('btn-resetar');

  if (btnAumentar) {
    btnAumentar.addEventListener('click', () => {
      if (tamanhoAtual < 24) {
        tamanhoAtual += 2;
        htmlEl.style.setProperty('--tamanho-base', `${tamanhoAtual}px`);
      }
    });
  }

  if (btnDiminuir) {
    btnDiminuir.addEventListener('click', () => {
      if (tamanhoAtual > 12) {
        tamanhoAtual -= 2;
        htmlEl.style.setProperty('--tamanho-base', `${tamanhoAtual}px`);
      }
    });
  }

  if (btnResetar) {
    btnResetar.addEventListener('click', () => {
      tamanhoAtual = 16;
      htmlEl.style.setProperty('--tamanho-base', '16px');
    });
  }

  // Alternar Alto Contraste
  const btnContraste = document.getElementById('btn-contraste');
  if (btnContraste) {
    btnContraste.addEventListener('click', () => {
      const ativo = document.body.classList.toggle('alto-contraste');
      btnContraste.setAttribute('aria-pressed', String(ativo));
    });
  }

  // Paginação da Cartilha
  const paginas = Array.from(document.querySelectorAll('.pagina-cartilha'));
  const totalPaginas = paginas.length;
  let paginaAtual = 1;
  let modoTodasPaginas = false;

  const btnPagAnterior = document.getElementById('btn-pag-anterior');
  const btnPagProxima = document.getElementById('btn-pag-proxima');
  const textoPaginacao = document.getElementById('texto-paginacao');
  const indicadoresPagina = document.getElementById('indicadores-pagina');
  const btnVerTodas = document.getElementById('btn-ver-todas');

  if (indicadoresPagina) {
    paginas.forEach((_, idx) => {
      const num = idx + 1;
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = String(num);
      b.setAttribute('aria-label', `Ir para a página ${num}`);
      b.addEventListener('click', () => irParaPagina(num));
      indicadoresPagina.appendChild(b);
    });
  }

  function atualizarPaginacao() {
    paginas.forEach((pag, idx) => {
      const num = idx + 1;
      pag.classList.toggle('pagina-ativa', num === paginaAtual);
    });

    if (textoPaginacao) {
      textoPaginacao.textContent = `Página ${paginaAtual} de ${totalPaginas}`;
    }

    if (btnPagAnterior) {
      btnPagAnterior.disabled = modoTodasPaginas || paginaAtual <= 1;
    }
    if (btnPagProxima) {
      btnPagProxima.disabled = modoTodasPaginas || paginaAtual >= totalPaginas;
    }

    if (indicadoresPagina) {
      indicadoresPagina.querySelectorAll('button').forEach((b, idx) => {
        b.classList.toggle('ativo', !modoTodasPaginas && idx + 1 === paginaAtual);
        b.disabled = modoTodasPaginas;
      });
    }
  }

  function irParaPagina(numero, rolarTopo = true) {
    if (numero < 1 || numero > totalPaginas) return;
    if (modoTodasPaginas) {
      modoTodasPaginas = false;
      document.body.classList.remove('modo-todas-paginas');
      if (btnVerTodas) btnVerTodas.setAttribute('aria-pressed', 'false');
    }
    paginaAtual = numero;
    atualizarPaginacao();
    if (rolarTopo) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  if (btnPagAnterior) {
    btnPagAnterior.addEventListener('click', () => irParaPagina(paginaAtual - 1));
  }

  if (btnPagProxima) {
    btnPagProxima.addEventListener('click', () => irParaPagina(paginaAtual + 1));
  }

  if (btnVerTodas) {
    btnVerTodas.addEventListener('click', () => {
      modoTodasPaginas = !modoTodasPaginas;
      document.body.classList.toggle('modo-todas-paginas', modoTodasPaginas);
      btnVerTodas.setAttribute('aria-pressed', String(modoTodasPaginas));
      atualizarPaginacao();
    });
  }

  // Links do Sumário
  document.querySelectorAll('[data-ir-pagina]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const alvo = Number(link.getAttribute('data-ir-pagina'));
      if (alvo) irParaPagina(alvo);
    });
  });

  // Navegação por setas do teclado (quando não estiver digitando em campo)
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || modoTodasPaginas) return;
    if (e.key === 'ArrowRight') irParaPagina(paginaAtual + 1);
    if (e.key === 'ArrowLeft') irParaPagina(paginaAtual - 1);
  });

  atualizarPaginacao();

  // Filtro de ferramentas por categoria
  const botoesFiltro = document.querySelectorAll('.btn-filtro');
  const cardsFerramenta = document.querySelectorAll('.card-ferramenta');

  botoesFiltro.forEach((btn) => {
    btn.addEventListener('click', () => {
      botoesFiltro.forEach((b) => b.classList.remove('ativo'));
      btn.classList.add('ativo');

      const filtro = btn.getAttribute('data-filtro');
      cardsFerramenta.forEach((card) => {
        const cat = card.getAttribute('data-categoria');
        if (filtro === 'todas' || cat === filtro) {
          card.classList.remove('oculto-filtro');
        } else {
          card.classList.add('oculto-filtro');
        }
      });
    });
  });

  // Busca rápida por palavra-chave
  const campoBusca = document.getElementById('campo-busca');
  const btnLimparBusca = document.getElementById('btn-limpar-busca');

  function normalizar(texto) {
    return (texto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function aplicarBusca() {
    const termo = normalizar(campoBusca ? campoBusca.value : '');

    if (!termo) {
      cardsFerramenta.forEach((card) => card.classList.remove('oculto-busca'));
      paginas.forEach((pag) => pag.classList.remove('oculto-filtro'));
      if (!modoTodasPaginas) {
        document.body.classList.remove('modo-todas-paginas');
      }
      atualizarPaginacao();
      return;
    }

    document.body.classList.add('modo-todas-paginas');

    cardsFerramenta.forEach((card) => {
      const corresponde = normalizar(card.innerText).includes(termo);
      card.classList.toggle('oculto-busca', !corresponde);
    });

    paginas.forEach((pag) => {
      const temCards = pag.querySelectorAll('.card-ferramenta').length > 0;
      if (temCards) {
        const visiveis = Array.from(pag.querySelectorAll('.card-ferramenta')).some(
          (c) => !c.classList.contains('oculto-busca')
        );
        const tituloBate = normalizar(pag.querySelector('h2')?.innerText || '').includes(termo);
        pag.classList.toggle('oculto-filtro', !visiveis && !tituloBate);
      } else {
        const bate = normalizar(pag.innerText).includes(termo);
        pag.classList.toggle('oculto-filtro', !bate);
      }
    });
  }

  if (campoBusca) {
    campoBusca.addEventListener('input', aplicarBusca);
  }

  if (btnLimparBusca && campoBusca) {
    btnLimparBusca.addEventListener('click', () => {
      campoBusca.value = '';
      botoesFiltro.forEach((b, idx) => b.classList.toggle('ativo', idx === 0));
      cardsFerramenta.forEach((card) => card.classList.remove('oculto-filtro', 'oculto-busca'));
      paginas.forEach((pag) => pag.classList.remove('oculto-filtro'));
      if (!modoTodasPaginas) {
        document.body.classList.remove('modo-todas-paginas');
      }
      atualizarPaginacao();
    });
  }

  // Leitura em voz alta: Pausar, Continuar e Parar
  const btnLerTudo = document.getElementById('btn-ler');
  const btnPararTudo = document.getElementById('btn-parar-tudo');
  const botoesSecao = document.querySelectorAll('.btn-ler-secao');
  const botoesPararSecao = document.querySelectorAll('.btn-parar-secao');

  let leituraId = 0;

  let estadoLeitura = {
    origem: null,
    btnParar: null,
    frases: [],
    indice: 0,
    status: 'parado'
  };

  function atualizarVisualBotoes() {
    if (btnLerTudo) {
      btnLerTudo.textContent = '🔊 Ouvir Cartilha';
      btnLerTudo.setAttribute('aria-pressed', 'false');
    }
    if (btnPararTudo) {
      btnPararTudo.disabled = true;
    }

    botoesSecao.forEach((btn) => {
      btn.textContent = '🔊 Ouvir página';
      btn.setAttribute('aria-pressed', 'false');
    });

    botoesPararSecao.forEach((btn) => {
      btn.disabled = true;
    });

    if (!estadoLeitura.origem || estadoLeitura.status === 'parado') return;

    const ehGeral = estadoLeitura.origem === btnLerTudo;
    if (ehGeral && btnLerTudo) {
      btnLerTudo.textContent = estadoLeitura.status === 'pausado'
        ? '▶️ Continuar Cartilha'
        : '⏸️ Pausar Cartilha';
      btnLerTudo.setAttribute('aria-pressed', 'true');
      if (btnPararTudo) btnPararTudo.disabled = false;
    } else if (!ehGeral) {
      estadoLeitura.origem.textContent = estadoLeitura.status === 'pausado'
        ? '▶️ Continuar página'
        : '⏸️ Pausar página';
      estadoLeitura.origem.setAttribute('aria-pressed', 'true');
      if (estadoLeitura.btnParar) estadoLeitura.btnParar.disabled = false;
    }
  }

  function pararTudo() {
    leituraId += 1;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    estadoLeitura = {
      origem: null,
      btnParar: null,
      frases: [],
      indice: 0,
      status: 'parado'
    };
    atualizarVisualBotoes();
  }

  function extrairTextoLimpo(elemento) {
    const clone = elemento.cloneNode(true);
    clone.querySelectorAll('.acoes-secao, .filtros-ferramentas, .paginacao-cartilha').forEach((el) => el.remove());
    return clone.innerText.trim();
  }

  function prepararTextoParaFala(texto) {
    return texto
      .replace(/\b(\d{4})\s*[-–—]\s*(\d{4})\b/g, '$1 a $2')
      .replace(/(^|\n)\s*(\d+)\.\s+/g, '$1$2, ')
      .replace(/\b(\d{1,3})([A-Za-zÀ-ÿ])/g, '$1, $2')
      .replace(/([.,:;!?])(\S)/g, '$1 $2')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function quebrarEmFrases(texto) {
    const lista = texto
      .split(/(?<=[.!?])\s+|\n+/)
      .map((item) => item.trim())
      .filter(Boolean);
    return lista.length ? lista : [texto];
  }

  function falarFrase(idAtual) {
    if (idAtual !== leituraId || estadoLeitura.status !== 'lendo') return;

    if (estadoLeitura.indice >= estadoLeitura.frases.length) {
      pararTudo();
      return;
    }

    const fraseAtual = estadoLeitura.frases[estadoLeitura.indice];
    const fala = new SpeechSynthesisUtterance(fraseAtual);
    fala.lang = 'pt-BR';
    fala.rate = 0.95;
    fala.pitch = 1.0;

    fala.onend = () => {
      if (idAtual !== leituraId || estadoLeitura.status !== 'lendo') return;
      estadoLeitura.indice += 1;
      falarFrase(idAtual);
    };

    fala.onerror = (e) => {
      if (idAtual !== leituraId) return;
      if (e.error !== 'interrupted' && e.error !== 'canceled') {
        pararTudo();
      }
    };

    window.speechSynthesis.speak(fala);
  }

  function pausarLeitura() {
    if (estadoLeitura.status !== 'lendo') return;
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.pause();
      } catch (_) {}
    }
    estadoLeitura.status = 'pausado';
    atualizarVisualBotoes();
  }

  function continuarLeitura() {
    if (estadoLeitura.status !== 'pausado') return;
    estadoLeitura.status = 'lendo';
    atualizarVisualBotoes();

    if (!('speechSynthesis' in window)) return;

    const idAtual = leituraId;
    try {
      window.speechSynthesis.resume();
    } catch (_) {}

    setTimeout(() => {
      if (idAtual !== leituraId || estadoLeitura.status !== 'lendo') return;
      if (!window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        setTimeout(() => falarFrase(idAtual), 60);
      }
    }, 250);
  }

  function aoClicarLer(textoBruto, origemBotao, btnPararCorrespondente) {
    if (!('speechSynthesis' in window)) {
      alert('Seu navegador não suporta leitura por voz nativa.');
      return;
    }

    if (estadoLeitura.origem === origemBotao) {
      if (estadoLeitura.status === 'lendo') {
        pausarLeitura();
        return;
      }
      if (estadoLeitura.status === 'pausado') {
        continuarLeitura();
        return;
      }
    }

    const textoLimpo = prepararTextoParaFala(textoBruto);
    if (!textoLimpo) return;

    pararTudo();
    leituraId += 1;
    const novoId = leituraId;

    estadoLeitura = {
      origem: origemBotao,
      btnParar: btnPararCorrespondente || null,
      frases: quebrarEmFrases(textoLimpo),
      indice: 0,
      status: 'lendo'
    };

    atualizarVisualBotoes();
    setTimeout(() => falarFrase(novoId), 60);
  }

  if (btnLerTudo) {
    btnLerTudo.addEventListener('click', (e) => {
      e.preventDefault();
      const principal = document.getElementById('conteudo-principal');
      aoClicarLer(principal ? extrairTextoLimpo(principal) : '', btnLerTudo, btnPararTudo);
    });
  }

  if (btnPararTudo) {
    btnPararTudo.addEventListener('click', (e) => {
      e.preventDefault();
      pararTudo();
    });
  }

  botoesSecao.forEach((btn) => {
    const cabecalho = btn.closest('.cabecalho-secao');
    const btnParar = cabecalho ? cabecalho.querySelector('.btn-parar-secao') : null;

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const secao = btn.closest('.secao-audivel');
      aoClicarLer(secao ? extrairTextoLimpo(secao) : '', btn, btnParar);
    });

    if (btnParar) {
      btnParar.addEventListener('click', (e) => {
        e.preventDefault();
        pararTudo();
      });
    }
  });

  window.addEventListener('beforeunload', () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  });

  // Exportar / Imprimir PDF
  const btnPdf = document.getElementById('btn-pdf');
  if (btnPdf) {
    btnPdf.addEventListener('click', () => {
      window.print();
    });
  }

  // Progresso do Checklist Interativo
  const checkboxes = document.querySelectorAll('.lista-checklist input[type="checkbox"]');
  const statusChecklist = document.getElementById('status-checklist');

  checkboxes.forEach((cb) => {
    cb.addEventListener('change', () => {
      const marcados = document.querySelectorAll('.lista-checklist input[type="checkbox"]:checked').length;
      if (statusChecklist) {
        statusChecklist.textContent = `${marcados} de ${checkboxes.length} práticas marcadas.`;
      }
    });
  });
});