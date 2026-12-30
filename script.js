// ==========================================
// MINHA AGENDA
// ==========================================

function iniciarAgenda() {
  // SISTEMA DE TEMAS

  const alternarTema = document.getElementById("alternarTema");

  // Recuperar tema salvo

  const temaSalvo = localStorage.getItem("tema");

  if (temaSalvo === "claro") {
    document.body.classList.add("tema-claro");

    alternarTema.textContent = "🌙 Tema escuro";
  }

  // Alternar entre os temas

  alternarTema.addEventListener("click", function () {
    document.body.classList.toggle("tema-claro");

    if (document.body.classList.contains("tema-claro")) {
      localStorage.setItem("tema", "claro");

      alternarTema.textContent = "🌙 Tema escuro";
    } else {
      localStorage.setItem("tema", "escuro");

      alternarTema.textContent = "☀️ Tema claro";
    }
  });
  // ==========================================
  // ELEMENTOS DO HTML
  // ==========================================

  const botao = document.getElementById("novoCompromisso");
  const lista = document.getElementById("listaCompromissos");
  const descricao = document.getElementById("descricao");
  const data = document.getElementById("data");
  const horario = document.getElementById("horario");
  const categoria = document.getElementById(`categoria`);
  const prioridade = document.getElementById(`prioridade`);
  const pesquisar = document.getElementById("pesquisar");
  const ativarNotificacoes = document.getElementById("ativarNotificacoes");

  ativarNotificacoes.addEventListener("click", async function () {
    if (!("Notification" in window)) {
      alert("Seu navegador não suporta notificações.");

      return;
    }

    const permissao = await Notification.requestPermission();

    if (permissao === "granted") {
      ativarNotificacoes.textContent = "🔔 Notificações ativadas";

      new Notification("Minha Agenda", {
        body: "Notificações ativadas com sucesso!",
      });
    } else {
      alert("Permissão para notificações não concedida.");
    }
  });
  pesquisar.addEventListener("input", function () {
    mostrarCompromissos();
  });

  const mesAno = document.getElementById("mesAno");
  const diasCalendario = document.getElementById("diasCalendario");
  const mesAnterior = document.getElementById("mesAnterior");
  const proximoMes = document.getElementById("proximoMes");

  // ==========================================
  // VARIÁVEIS DE CONTROLE
  // ==========================================

  let compromissos;

  try {
    const dados = JSON.parse(localStorage.getItem("compromissos") || "[]");

    compromissos = dados.map(function (item) {
      if (typeof item === "string") {
        return {
          descricao: item,
          data: "",
          horario: "",
          concluido: false,
        };
      }

      if (!item || typeof item.descricao !== "string") {
        throw new Error("Compromisso inválido");
      }

      return item;
    });
  } catch (erro) {
    console.error(erro);

    alert("Erro ao carregar os compromissos salvos.");

    return;
  }

  let compromissoEdicao = null;
  let dataSelecionada = null;
  let dataAtual = new Date();

  dataAtual.setDate(1);

  // ==========================================
  // SALVAR COMPROMISSOS
  // ==========================================

  function salvarCompromissos() {
    try {
      localStorage.setItem("compromissos", JSON.stringify(compromissos));

      atualizarAgenda();
    } catch (erro) {
      console.error(erro);

      alert("Não foi possível salvar os compromissos.");
    }
  }

  // ==========================================
  // LIMPAR FORMULÁRIO
  // ==========================================

  function limparFormulario() {
    descricao.value = "";
    data.value = dataSelecionada || "";
    horario.value = "";
    categoria.value = `pessoal`;
    prioridade.value = "media";

    compromissoEdicao = null;

    botao.textContent = "Novo compromisso";

    cancelarEdicao.hidden = true;
  }

  // ==========================================
  // ORDENAR COMPROMISSOS
  // ==========================================

  function ordenarCompromissos() {
    compromissos.sort(function (a, b) {
      const dataA = (a.data || "9999-12-31") + (a.horario || "23:59");

      const dataB = (b.data || "9999-12-31") + (b.horario || "23:59");

      return dataA.localeCompare(dataB);
    });
  }

  // ==========================================
  // MOSTRAR COMPROMISSOS
  // ==========================================
  function mostrarCompromissos() {
    lista.innerHTML = "";

    ordenarCompromissos();

    const busca = pesquisar.value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

    compromissos.forEach(function (compromisso, indice) {
      // Filtrar por data

      if (dataSelecionada && compromisso.data !== dataSelecionada) {
        return;
      }

      // Filtrar por pesquisa

      const conteudo = [
        compromisso.descricao,
        compromisso.categoria || "pessoal",
        compromisso.prioridade || "media",
      ]
        .join(" ")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

      if (!conteudo.includes(busca)) {
        return;
      }

      // Criar cartão

      const item = document.createElement("li");

      const categoriaItem = compromisso.categoria || `pessoal`;

      item.classList.add(categoriaItem);

      // ==========================================
      // CAIXA DE SELEÇÃO
      // ==========================================

      const checkbox = document.createElement("input");

      checkbox.type = "checkbox";

      checkbox.checked = compromisso.concluido || false;

      checkbox.classList.add("checkbox");

      checkbox.setAttribute("aria-label", "Concluir " + compromisso.descricao);

      checkbox.style.width = "20px";
      checkbox.style.height = "20px";
      checkbox.style.cursor = "pointer";
      checkbox.style.accentColor = "#00ff88";
      checkbox.style.flexShrink = "0";

      // ==========================================
      // TEXTO DO COMPROMISSO
      // ==========================================

      const texto = document.createElement("span");

      if (compromisso.data) {
        const dataFormatada = compromisso.data.split("-").reverse().join("/");

        texto.textContent =
          compromisso.descricao +
          " | " +
          dataFormatada +
          " | " +
          compromisso.horario;
      } else {
        texto.textContent = compromisso.descricao;
      }

      texto.style.minWidth = "0";

      const nomesCategorias = {
        pessoal: "🏠 Pessoal",
        estudos: "📚 Estudos",
        trabalho: "💼 Trabalho",
        academia: "🏋️ Academia",
        saude: "❤️ Saúde",
      };

      const etiqueta = document.createElement("span");

      etiqueta.classList.add("etiqueta");

      etiqueta.textContent = nomesCategorias[categoriaItem];

      texto.prepend(etiqueta);
      const prioridadeItem = compromisso.prioridade || "media";

      const nomesPrioridades = {
        baixa: "Baixa",
        media: "Média",
        alta: "Alta",
      };

      const etiquetaPrioridade = document.createElement("span");

      etiquetaPrioridade.classList.add("prioridade", prioridadeItem);

      etiquetaPrioridade.textContent = nomesPrioridades[prioridadeItem];

      etiqueta.appendChild(etiquetaPrioridade);

      // Verificar se está concluído

      if (compromisso.concluido) {
        texto.style.textDecoration = "line-through";

        texto.style.color = "#888888";

        item.classList.add("concluido");
      }

      // Marcar ou desmarcar compromisso

      checkbox.addEventListener("change", function () {
        compromisso.concluido = checkbox.checked;

        salvarCompromissos();
      });

      // ==========================================
      // BOTÃO EDITAR
      // ==========================================

      const editar = document.createElement("button");

      editar.type = "button";

      editar.textContent = "Editar";

      editar.classList.add("editar");

      editar.addEventListener("click", function () {
        descricao.value = compromisso.descricao;

        data.value = compromisso.data || "";

        horario.value = compromisso.horario || "";

        categoria.value = compromisso.categoria || `pessoal`;

        prioridade.value = compromisso.prioridade || "media";

        compromissoEdicao = compromisso;

        botao.textContent = "Salvar alterações";

        cancelarEdicao.hidden = false;

        descricao.focus();
      });

      // ==========================================
      // BOTÃO EXCLUIR
      // ==========================================

      const excluir = document.createElement("button");

      excluir.type = "button";

      excluir.textContent = "Excluir";

      excluir.classList.add("excluir");

      excluir.addEventListener("click", function () {
        const confirmar = confirm("Deseja excluir este compromisso?");

        if (confirmar) {
          if (compromissoEdicao === compromisso) {
            limparFormulario();
          }

          compromissos.splice(indice, 1);

          salvarCompromissos();
        }
      });

      // ==========================================
      // ADICIONAR ELEMENTOS AO CARTÃO
      // ==========================================

      item.appendChild(checkbox);

      item.appendChild(texto);

      item.appendChild(editar);

      item.appendChild(excluir);

      lista.appendChild(item);
    });

    // Mensagem quando não houver compromissos

    if (lista.children.length === 0) {
      const mensagem = document.createElement("li");

      mensagem.classList.add("mensagem-vazia");

      mensagem.textContent = dataSelecionada
        ? "Nenhum compromisso para esta data."
        : "Nenhum compromisso cadastrado.";

      lista.appendChild(mensagem);
    }
  }

  // ==========================================
  // BOTÃO CANCELAR EDIÇÃO
  // ==========================================

  const cancelarEdicao = document.createElement("button");

  cancelarEdicao.type = "button";

  cancelarEdicao.textContent = "Cancelar edição";

  cancelarEdicao.id = "cancelarEdicao";

  cancelarEdicao.hidden = true;

  cancelarEdicao.style.backgroundColor = "#555555";

  cancelarEdicao.style.color = "white";

  botao.after(cancelarEdicao);

  cancelarEdicao.addEventListener("click", function () {
    limparFormulario();
  });

  // ==========================================
  // CADASTRAR OU EDITAR COMPROMISSO
  // ==========================================

  botao.type = "button";

  botao.addEventListener("click", function () {
    if (descricao.value.trim() && data.value && horario.value) {
      const compromisso = {
        descricao: descricao.value.trim(),

        data: data.value,

        horario: horario.value,

        categoria: categoria.value,

        prioridade: prioridade.value,

        concluido: compromissoEdicao
          ? compromissoEdicao.concluido || false
          : false,
      };

      // Verificar se está editando

      if (compromissoEdicao !== null) {
        const indice = compromissos.indexOf(compromissoEdicao);

        if (indice !== -1) {
          compromissos[indice] = compromisso;
        }
      } else {
        compromissos.push(compromisso);
      }

      // Atualizar filtro quando necessário

      if (dataSelecionada !== null) {
        dataSelecionada = compromisso.data;
      }

      // Ir para o mês do compromisso

      dataAtual = new Date(compromisso.data + "T12:00:00");

      dataAtual.setDate(1);

      limparFormulario();

      salvarCompromissos();
    } else {
      alert("Preencha todos os campos!");
    }
  });

  // ==========================================
  // CRIAR CALENDÁRIO
  // ==========================================

  function mostrarCalendario() {
    diasCalendario.innerHTML = "";

    const ano = dataAtual.getFullYear();

    const mes = dataAtual.getMonth();

    const primeiroDia = new Date(ano, mes, 1).getDay();

    const ultimoDia = new Date(ano, mes + 1, 0).getDate();

    const hoje = new Date();

    // Mostrar mês e ano

    mesAno.textContent = dataAtual.toLocaleDateString("pt-BR", {
      month: "long",

      year: "numeric",
    });

    // Criar espaços vazios

    for (let i = 0; i < primeiroDia; i++) {
      const vazio = document.createElement("div");

      diasCalendario.appendChild(vazio);
    }

    // Criar os dias

    for (let i = 1; i <= ultimoDia; i++) {
      const dia = document.createElement("button");

      dia.type = "button";

      dia.classList.add("dia");

      dia.textContent = i;

      // Formatar data

      const dataDia =
        ano +
        "-" +
        String(mes + 1).padStart(2, "0") +
        "-" +
        String(i).padStart(2, "0");

      // Destacar o dia atual

      if (
        i === hoje.getDate() &&
        mes === hoje.getMonth() &&
        ano === hoje.getFullYear()
      ) {
        dia.classList.add("hoje");
      }

      // Destacar o dia selecionado

      if (dataDia === dataSelecionada) {
        dia.classList.add("selecionado");
      }

      // Verificar se existem compromissos

      const temCompromisso = compromissos.some(function (compromisso) {
        return compromisso.data === dataDia;
      });

      // Adicionar indicador verde

      if (temCompromisso) {
        dia.classList.add("com-compromisso");
      }

      // Selecionar dia do calendário

      dia.addEventListener("click", function () {
        dataSelecionada = dataDia;

        data.value = dataDia;

        atualizarAgenda();
      });

      diasCalendario.appendChild(dia);
    }
  }

  // ==========================================
  // VOLTAR UM MÊS
  // ==========================================

  mesAnterior.addEventListener("click", function () {
    dataAtual.setDate(1);

    dataAtual.setMonth(dataAtual.getMonth() - 1);

    dataSelecionada = null;

    if (!compromissoEdicao) {
      data.value = "";
    }

    atualizarAgenda();
  });

  // ==========================================
  // AVANÇAR UM MÊS
  // ==========================================

  proximoMes.addEventListener("click", function () {
    dataAtual.setDate(1);

    dataAtual.setMonth(dataAtual.getMonth() + 1);

    dataSelecionada = null;

    if (!compromissoEdicao) {
      data.value = "";
    }

    atualizarAgenda();
  });

  // ==========================================
  // BOTÃO MOSTRAR TODOS
  // ==========================================

  const mostrarTodos =
    document.getElementById("mostrarTodos") || document.createElement("button");

  mostrarTodos.type = "button";

  mostrarTodos.textContent = "Mostrar todos";

  mostrarTodos.id = "mostrarTodos";

  lista.before(mostrarTodos);

  mostrarTodos.addEventListener("click", function () {
    dataSelecionada = null;

    if (!compromissoEdicao) {
      data.value = "";
    }

    atualizarAgenda();
  });

  // ==========================================
  // ATUALIZAR AGENDA
  // ==========================================

  // LEMBRETES AUTOMÁTICOS

  const notificacoesEnviadas = new Set();

  function verificarCompromissos() {
    if (!("Notification" in window)) return;

    if (Notification.permission !== "granted") return;

    const agora = new Date();

    compromissos.forEach(function (compromisso) {
      if (compromisso.concluido) return;

      if (!compromisso.data || !compromisso.horario) return;

      const dataCompromisso = new Date(
        compromisso.data + "T" + compromisso.horario,
      );

      const diferenca = dataCompromisso - agora;

      const minutos = diferenca / 60000;

      const identificador = JSON.stringify([
        compromisso.descricao,
        compromisso.data,
        compromisso.horario,
      ]);

      if (
        minutos > 0 &&
        minutos <= 15 &&
        !notificacoesEnviadas.has(identificador)
      ) {
        new Notification("🔔 Minha Agenda", {
          body:
            compromisso.descricao +
            "\nHorário: " +
            compromisso.horario +
            "\nFaltam " +
            Math.ceil(minutos) +
            " min.",
        });

        notificacoesEnviadas.add(identificador);
      }
    });
  }

  // Verificar imediatamente e a cada 30 segundos

  verificarCompromissos();

  setInterval(verificarCompromissos, 30000);

  // ==========================================
  // EXPORTAR DADOS
  // ==========================================

  const exportar = document.getElementById("exportar");

  exportar.addEventListener("click", function () {
    const dados = JSON.stringify(compromissos, null, 4);

    const arquivo = new Blob([dados], {
      type: "application/json",
    });

    const link = document.createElement("a");

    const url = URL.createObjectURL(arquivo);

    link.href = url;

    link.download = "backup-agenda.json";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  });
  // ==========================================
  // IMPORTAR DADOS
  // ==========================================

  const importar = document.getElementById("importar");

  const arquivoBackup = document.getElementById("arquivoBackup");

  importar.addEventListener("click", function () {
    arquivoBackup.click();
  });

  arquivoBackup.addEventListener("change", async function () {
    const arquivo = arquivoBackup.files[0];

    if (!arquivo) return;

    try {
      const conteudo = await arquivo.text();

      const dados = JSON.parse(conteudo);

      if (!Array.isArray(dados)) {
        throw new Error("Formato inválido");
      }

      const novos = [];

      for (const item of dados) {
        if (
          !item ||
          typeof item.descricao !== "string" ||
          !item.descricao.trim() ||
          typeof item.data !== "string" ||
          typeof item.horario !== "string"
        ) {
          throw new Error("Compromisso inválido");
        }

        const existe = [...compromissos, ...novos].some(function (existente) {
          return (
            existente.descricao === item.descricao &&
            existente.data === item.data &&
            existente.horario === item.horario
          );
        });

        if (!existe) {
          novos.push({
            descricao: item.descricao,
            data: item.data,
            horario: item.horario,
            categoria: [
              "pessoal",
              "estudos",
              "trabalho",
              "academia",
              "saude",
            ].includes(item.categoria)
              ? item.categoria
              : "pessoal",
            prioridade: ["baixa", "media", "alta"].includes(item.prioridade)
              ? item.prioridade
              : "media",
            concluido: item.concluido === true,
          });
        }
      }

      if (novos.length === 0) {
        alert("Nenhum compromisso novo encontrado.");

        return;
      }

      const novaLista = compromissos.concat(novos);

      localStorage.setItem("compromissos", JSON.stringify(novaLista));

      compromissos = novaLista;

      atualizarAgenda();

      alert(novos.length + " compromisso(s) importado(s)!");
    } catch (erro) {
      console.error(erro);

      alert("Não foi possível importar o arquivo.");
    } finally {
      arquivoBackup.value = "";
    }
  });

  function atualizarEstatisticas() {
    const total = compromissos.length;

    const concluidos = compromissos.filter(function (item) {
      return item.concluido === true;
    }).length;

    const pendentes = total - concluidos;

    const porcentagem = total > 0 ? Math.round((concluidos / total) * 100) : 0;

    document.getElementById("porcentagem").textContent = porcentagem + "%";

    document.getElementById("barraProgresso").style.width = porcentagem + "%";

    const altaPrioridade = compromissos.filter(function (item) {
      return item.prioridade === "alta";
    }).length;

    document.getElementById("total").textContent = total;

    document.getElementById("concluidos").textContent = concluidos;

    document.getElementById("pendentes").textContent = pendentes;

    document.getElementById("altaPrioridade").textContent = altaPrioridade;
  }

  function atualizarAgenda() {
    mostrarCompromissos();

    mostrarCalendario();

    atualizarEstatisticas();
  }

  // ==========================================
  // INICIAR AGENDA
  // ==========================================

  atualizarAgenda();
}

// ==========================================
// AGUARDAR O CARREGAMENTO DO HTML
// ==========================================

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciarAgenda);
} else {
  iniciarAgenda();
}
