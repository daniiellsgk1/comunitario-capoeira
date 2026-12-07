(() => {
  "use strict";

  const SESSION_KEY = "roda_comunitaria_sessao";
  const PARTICIPANTS_KEY = "roda_comunitaria_participantes_v1";

  const INDICADORES_POR_MES = {
    "2026-12": {
      rotulo: "Dezembro/2026",
      ativos: 42,
      criancas: 88,
      jovens: 79,
      adultos: 84,
      idosos: 92
    },
    "2026-11": {
      rotulo: "Novembro/2026",
      ativos: 40,
      criancas: 85,
      jovens: 76,
      adultos: 81,
      idosos: 90
    }
  };

  const formFiltro = document.getElementById("form-filtro");
  const filtroMes = document.getElementById("filtro-mes");
  const periodoAtivo = document.getElementById("periodo-ativo");
  const totalAtivosEl = document.getElementById("total-ativos");
  const taxaCriancasEl = document.getElementById("taxa-criancas");
  const taxaJovensEl = document.getElementById("taxa-jovens");
  const taxaAdultosEl = document.getElementById("taxa-adultos");
  const taxaIdososEl = document.getElementById("taxa-idosos");

  const formCadastro = document.getElementById("form-cadastro");
  const nomeInput = document.getElementById("nome-completo");
  const faixaSelect = document.getElementById("faixa-etaria");
  const telInput = document.getElementById("telefone-emergencia");
  const restricaoInput = document.getElementById("restricao-saude");
  const alertaBox = document.getElementById("alerta-validacao");
  const alertaTexto = document.getElementById("alerta-texto");
  const logoutBtn = document.getElementById("btn-sair");

  let extrasCadastrados = 0;

  function formatarMesAno(valorISO) {
    const meses = [
      "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
      "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
    ];
    const [ano, mes] = (valorISO || "2026-12").split("-");
    const idx = parseInt(mes, 10) - 1;
    const nomeMes = meses[idx] || "Dezembro";
    return `${nomeMes}/${ano || "2026"}`;
  }

  function atualizarIndicadores(mesISO) {
    const dados = INDICADORES_POR_MES[mesISO] || {
      rotulo: formatarMesAno(mesISO),
      ativos: 42,
      criancas: 88,
      jovens: 79,
      adultos: 84,
      idosos: 92
    };

    periodoAtivo.innerHTML = "";
    const prefixo = document.createTextNode("Exibindo dados de: ");
    const strong = document.createElement("strong");
    strong.textContent = dados.rotulo;
    periodoAtivo.appendChild(prefixo);
    periodoAtivo.appendChild(strong);

    totalAtivosEl.textContent = String(dados.ativos + extrasCadastrados);
    taxaCriancasEl.textContent = `${dados.criancas}%`;
    taxaJovensEl.textContent = `${dados.jovens}%`;
    taxaAdultosEl.textContent = `${dados.adultos}%`;
    taxaIdososEl.textContent = `${dados.idosos}%`;
  }

  function exibirAlerta(tipo, simbolo, mensagem) {
    alertaBox.className = `validation-alert ${
      tipo === "sucesso" ? "validation-alert--success" : "validation-alert--error"
    }`;
    const iconSpan = alertaBox.querySelector(".validation-icon");
    if (iconSpan) {
      iconSpan.textContent = simbolo;
    }
    alertaTexto.textContent = mensagem;
  }

  formFiltro.addEventListener("submit", (e) => {
    e.preventDefault();
    atualizarIndicadores(filtroMes.value || "2026-12");
  });

  formCadastro.addEventListener("submit", (e) => {
    e.preventDefault();

    const nome = nomeInput.value.trim();
    const faixa = faixaSelect.value;
    const telDigitos = telInput.value.replace(/\D/g, "");
    const restricao = restricaoInput.value.trim();

    if (nome.length < 3) {
      exibirAlerta("erro", "⚠", "Informe o nome completo do participante antes de salvar.");
      nomeInput.focus();
      return;
    }

    if (!faixa) {
      exibirAlerta("erro", "⚠", "Selecione a faixa etária do participante antes de salvar.");
      faixaSelect.focus();
      return;
    }

    if (telDigitos.length < 10 || telDigitos.length > 11) {
      exibirAlerta("erro", "⚠", "Informe o telefone de emergência com DDD antes de salvar.");
      telInput.focus();
      return;
    }

    try {
      const lista = JSON.parse(localStorage.getItem(PARTICIPANTS_KEY) || "[]");
      lista.push({
        nome,
        faixaEtaria: faixa,
        telefoneEmergencia: telInput.value.trim(),
        restricaoSaude: restricao || null
      });
      localStorage.setItem(PARTICIPANTS_KEY, JSON.stringify(lista));
    } catch (_) {
      // Continua mesmo sem localStorage
    }

    extrasCadastrados += 1;
    atualizarIndicadores(filtroMes.value || "2026-12");
    exibirAlerta("sucesso", "✓", `Participante "${nome}" salvo com sucesso.`);
    formCadastro.reset();
  });

  logoutBtn.addEventListener("click", () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
    } catch (_) {
      // Ignora erro de armazenamento
    }
    window.location.href = "index.html";
  });
})();
