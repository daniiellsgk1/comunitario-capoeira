(() => {
  "use strict";

  const STORAGE_KEY = "roda_comunitaria_chamada_v1";
  const SESSION_KEY = "roda_comunitaria_sessao";

  // Dados fictícios de demonstração para 07/12/2026
  const ALUNOS = [
    {
      id: "aluno-1",
      nome: "Lucas Silva",
      faixaEtaria: "Criança",
      alertaMedico: "Asma leve (usar bombinha)",
      emergencia: "(22) 99100-1122",
      presenteInicial: true
    },
    {
      id: "aluno-2",
      nome: "Dona Tereza",
      faixaEtaria: "Idoso",
      alertaMedico: null,
      emergencia: null,
      presenteInicial: true
    },
    {
      id: "aluno-3",
      nome: "Rafael Costa",
      faixaEtaria: "Jovem",
      alertaMedico: null,
      emergencia: null,
      presenteInicial: false
    }
  ];

  const dateInput = document.getElementById("data-aula");
  const counterEl = document.getElementById("contador-presentes");
  const statusBar = document.getElementById("status-bar");
  const statusText = document.getElementById("status-texto");
  const listEl = document.getElementById("lista-alunos");
  const logoutBtn = document.getElementById("btn-sair");

  // Estado em memória: { [dataISO]: { [alunoId]: { presente: boolean, status: "sincronizado" | "pendente" } } }
  function carregarRegistros() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (_) {
      // Ignora erro de armazenamento em modo privado
    }

    const inicial = {};
    inicial["2026-12-07"] = {};
    ALUNOS.forEach((aluno) => {
      if (aluno.presenteInicial) {
        inicial["2026-12-07"][aluno.id] = {
          presente: true,
          status: navigator.onLine ? "sincronizado" : "pendente"
        };
      }
    });
    return inicial;
  }

  let registros = carregarRegistros();
  const contatosAbertos = new Set();

  function salvarRegistros() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(registros));
    } catch (_) {
      // Fallback apenas em memória
    }
  }

  function obterMapaData(dataISO) {
    if (!registros[dataISO]) {
      registros[dataISO] = {};
    }
    return registros[dataISO];
  }

  function sincronizarPendentes() {
    if (!navigator.onLine) return;
    let alterou = false;
    Object.values(registros).forEach((mapaData) => {
      Object.values(mapaData).forEach((item) => {
        if (item.presente && item.status === "pendente") {
          item.status = "sincronizado";
          alterou = true;
        }
      });
    });
    if (alterou) {
      salvarRegistros();
    }
  }

  function atualizarBarraConexao() {
    const dataISO = dateInput.value || "2026-12-07";
    const mapa = obterMapaData(dataISO);
    const temPendente = Object.values(mapa).some(
      (item) => item.presente && item.status === "pendente"
    );

    if (!navigator.onLine) {
      statusBar.className = "sync-bar sync-bar--offline";
      statusText.textContent = temPendente
        ? "Offline — Pendente de sincronização"
        : "Offline — Registro local ativo";
    } else if (temPendente) {
      sincronizarPendentes();
      statusBar.className = "sync-bar sync-bar--online";
      statusText.textContent = "Online — Sincronizado";
    } else {
      statusBar.className = "sync-bar sync-bar--online";
      statusText.textContent = "Online — Sincronizado";
    }
  }

  function alternarPresenca(alunoId) {
    const dataISO = dateInput.value || "2026-12-07";
    const mapa = obterMapaData(dataISO);
    const atual = mapa[alunoId];

    // Garante registro único por aluno e data (sem duplicidade)
    if (atual && atual.presente) {
      delete mapa[alunoId];
    } else {
      mapa[alunoId] = {
        presente: true,
        status: navigator.onLine ? "sincronizado" : "pendente"
      };
    }

    salvarRegistros();
    atualizarBarraConexao();
    renderizarLista();
  }

  function criarIconeCruz() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "3");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("aria-hidden", "true");

    const vLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
    vLine.setAttribute("x1", "12");
    vLine.setAttribute("y1", "5");
    vLine.setAttribute("x2", "12");
    vLine.setAttribute("y2", "19");

    const hLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
    hLine.setAttribute("x1", "5");
    hLine.setAttribute("y1", "12");
    hLine.setAttribute("x2", "19");
    hLine.setAttribute("y2", "12");

    svg.appendChild(vLine);
    svg.appendChild(hLine);
    return svg;
  }

  function renderizarLista() {
    const dataISO = dateInput.value || "2026-12-07";
    const mapa = obterMapaData(dataISO);

    let presentes = 0;
    listEl.innerHTML = "";

    ALUNOS.forEach((aluno) => {
      const registro = mapa[aluno.id];
      const estaPresente = Boolean(registro && registro.presente);
      if (estaPresente) presentes += 1;

      const card = document.createElement("div");
      card.className = `student-card ${
        estaPresente ? "student-card--present" : "student-card--absent"
      }`;
      card.setAttribute("role", "listitem");

      // Botão principal de largura total (>= 56px) para marcar/desmarcar presença
      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "student-toggle";
      toggleBtn.setAttribute("aria-pressed", String(estaPresente));
      toggleBtn.addEventListener("click", () => alternarPresenca(aluno.id));

      const infoCol = document.createElement("div");
      infoCol.className = "student-info";

      const nameRow = document.createElement("div");
      nameRow.className = "student-name-row";

      const nameEl = document.createElement("span");
      nameEl.className = "student-name";
      nameEl.textContent = aluno.nome;

      const ageEl = document.createElement("span");
      ageEl.className = "student-age";
      ageEl.textContent = `(${aluno.faixaEtaria})`;

      nameRow.appendChild(nameEl);
      nameRow.appendChild(ageEl);
      infoCol.appendChild(nameRow);

      if (aluno.alertaMedico) {
        const medBadge = document.createElement("span");
        medBadge.className = "medical-badge";
        medBadge.appendChild(criarIconeCruz());
        const medText = document.createElement("span");
        medText.textContent = `Alerta: ${aluno.alertaMedico}`;
        medBadge.appendChild(medText);
        infoCol.appendChild(medBadge);
      }

      const statusPill = document.createElement("span");
      statusPill.className = `presence-pill ${
        estaPresente
          ? registro.status === "pendente"
            ? "presence-pill--pending"
            : "presence-pill--synced"
          : "presence-pill--unmarked"
      }`;

      if (estaPresente) {
        const checkSpan = document.createElement("span");
        checkSpan.setAttribute("aria-hidden", "true");
        checkSpan.textContent = "✓";
        statusPill.appendChild(checkSpan);

        const labelSpan = document.createElement("span");
        labelSpan.textContent =
          registro.status === "pendente" ? "Pendente offline" : "Sincronizado";
        statusPill.appendChild(labelSpan);
      } else {
        statusPill.textContent = "Não marcado";
      }

      toggleBtn.appendChild(infoCol);
      toggleBtn.appendChild(statusPill);
      card.appendChild(toggleBtn);

      // Botão rápido de emergência separado para não alternar presença ao consultar telefone
      if (aluno.emergencia) {
        const emWrap = document.createElement("div");
        emWrap.className = "emergency-row";

        const emBtn = document.createElement("button");
        emBtn.type = "button";
        const aberto = contatosAbertos.has(aluno.id);
        emBtn.className = "emergency-btn";
        emBtn.setAttribute("aria-expanded", String(aberto));
        emBtn.textContent = aberto
          ? "Ocultar emergência"
          : "Telefone de emergência";

        emBtn.addEventListener("click", () => {
          if (contatosAbertos.has(aluno.id)) {
            contatosAbertos.delete(aluno.id);
          } else {
            contatosAbertos.add(aluno.id);
          }
          renderizarLista();
        });

        emWrap.appendChild(emBtn);

        if (aberto) {
          const telLink = document.createElement("a");
          telLink.className = "emergency-tel";
          telLink.href = `tel:${aluno.emergencia.replace(/\D/g, "")}`;
          telLink.textContent = `Emergência: ${aluno.emergencia}`;
          emWrap.appendChild(telLink);
        }

        card.appendChild(emWrap);
      }

      listEl.appendChild(card);
    });

    counterEl.textContent = `${presentes}/${ALUNOS.length}`;
  }

  dateInput.addEventListener("change", () => {
    atualizarBarraConexao();
    renderizarLista();
  });

  window.addEventListener("online", () => {
    sincronizarPendentes();
    atualizarBarraConexao();
    renderizarLista();
  });

  window.addEventListener("offline", () => {
    atualizarBarraConexao();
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

  // Inicialização
  atualizarBarraConexao();
  renderizarLista();
})();
