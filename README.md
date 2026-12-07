# 🥋 Gestão Comunitária & Chamada Digital — Projeto Sociocultural de Capoeira (MVP)

Aplicação web responsiva e instalável (**PWA**) desenvolvida para digitalizar o controle de presença, o monitoramento de alertas médicos/contatos de emergência, a comunicação de horários com familiares e a geração automática de indicadores mensais de assiduidade de um projeto comunitário gratuito de capoeira conduzido pelo **Mestre Gustavinho**.

---

## 📋 Problema e Contexto

Projetos socioculturais gratuitos realizados ao ar livre enfrentam barreiras operacionais no controle manual de alunos (caderno físico e caneta):
- Dificuldade de registro rápido em pé antes do início das rodas sob luz solar direta e oscilação de rede móvel (4G);
- Risco na consulta imediata de restrições de saúde (ex.: asma, condições cardíacas) e telefones de emergência durante as aulas;
- Falha na comunicação rápida com familiares sobre transferências de local por clima ou avisos urgentes;
- Trabalho manual demorado para consolidar percentuais de assiduidade por faixa etária para prestação de contas e captação de apoios locais.

**Alinhamento ODS:** Conecta-se diretamente ao **ODS 3 (Saúde e Bem-Estar)** ao promover atividade física comunitária inclusiva e segurança preventiva no acompanhamento de praticantes de todas as idades (crianças, jovens, adultos e idosos).

---

## ✨ Funcionalidades Principais (Escopo do MVP)

| Código | Prioridade | Funcionalidade | Descrição |
| :--- | :--- | :--- | :--- |
| **RF-01** | Obrigatório | Cadastro Simplificado de Participantes | Registro de nome completo, faixa etária (`crianca`, `jovem`, `adulto`, `idoso`), telefone de emergência e restrições de saúde. |
| **RF-02** | Obrigatório | Chamada Digital em Toque Único | Marcação ágil de presença diária com trava contra duplicidade na mesma data, cache local offline (PWA) e alerta médico destacado. |
| **RF-03** | Obrigatório | Mural Público de Comunicados | Consulta pública sem necessidade de login para familiares verificarem horários, locais de treino e avisos urgentes. |
| **RF-04** | Obrigatório | Painel de Indicadores Mensais | Consolidação automática de alunos ativos e percentuais de assiduidade por faixa etária filtrados por mês/ano. |
| **RF-05** | Desejável *(fora do MVP inicial)* | Exportação de Relatórios (PDF/CSV) | Geração de arquivos para prestação de contas (adiada para iteração futura para preservar o escopo). |

---

## 🏗️ Arquitetura e Stack Tecnológica

O sistema adota uma **Arquitetura Monolítica em Camadas (MVC)** otimizada para desenvolvimento individual, baixo consumo de banda móvel e hospedagem gratuita em nuvem:

- **Linguagem & Backend:** Python 3.12 + Flask
- **ORM & Validação:** SQLAlchemy 2.0 + Pydantic
- **Banco de Dados:** PostgreSQL (hospedado no **Supabase**)
- **Hospedagem Web & PWA:** **Render** + Service Worker / Cache Local para resiliência a quedas de 4G
- **Frontend:** HTML5 semântico, CSS3 responsivo (Mobile-First) e JavaScript leve sem bibliotecas pesadas

### Modelagem de Entidades Principais
1. **`participantes`**: `id`, `nome_completo`, `faixa_etaria`, `telefone_emergencia`, `restricao_saude`, `ativo`
2. **`presencas`**: `id`, `participante_id` (FK), `data_aula`, `presente` *(com restrição de unicidade por participante/data)*
3. **`comunicados`**: `id`, `titulo`, `dia_local`, `mensagem`, `urgente` (boolean), `ativo`

---

## 🛡️ Requisitos Não Funcionais (Segurança, Desempenho e Acessibilidade)

- **RNF-01 — Isolamento de Perfis:** Separação estrita entre consulta pública anônima (`/`) e rotas administrativas autenticadas (`/chamada`, `/indicadores`).
- **RNF-02 — Segurança (OWASP Top 10):** Senhas armazenadas exclusivamente com hash robusto **PBKDF2-HMAC-SHA256** (via Werkzeug), prevenção contra XSS com escape automático de templates, consultas parametrizadas via ORM e mensagens de erro genéricas sem exposição de *stack trace*.
- **RNF-03 — Desempenho em Rede Móvel:** Carregamento inicial **≤ 3,0 segundos** em conexão *Slow 4G*, sem imagens pesadas, e registro de chamada offline com sincronização automática.
- **RNF-04 — Acessibilidade em Campo:**
  - Contraste mínimo **≥ 4,5:1** legível sob luz solar direta;
  - Tipografia base **≥ 16 px** e suporte a *zoom* de até 200% sem quebra de layout;
  - Áreas de toque **≥ 44×44 px** (cartões de alunos com altura **≥ 56 px** e espaçamento **≥ 8 px**) para operação com uma mão;
  - Comunicação multimodal combinando cor, ícone e texto explícito (`! URGENTE`, `✓ Sincronizado`, `⏳ Pendente offline`, `⚠ Validação`);
  - Rótulos `<label>` programaticamente associados a todos os campos de formulário.

---

## 🖥️ Fluxo das Três Telas do Protótipo

1. **Entrada Principal — Mural Público de Comunicados (`/`)**
   - Exibe avisos vigentes sem exigir senha, destacando alertas críticos com selo vermelho, ícone `!` e texto **URGENTE**, além do botão **Área do Educador** para login.
2. **Execução Central — Chamada Digital do Dia (`/chamada`)**
   - Apresenta seletor de data, contador dinâmico de presentes, barra de status online/offline e cartões de largura total com selo médico e acesso rápido ao telefone de emergência.
3. **Alertas e Resultados — Painel de Indicadores e Cadastro (`/indicadores`)**
   - Consolida percentuais mensais de assiduidade por faixa etária e oferece formulário acessível de cadastro com validação orientativa clara.

---

## 🧪 Plano de Validação em Campo (Teste Piloto)

- **Representante Externo:** Mestre Gustavinho (educador social e coordenador do projeto comunitário), com consentimento formalizado via TCLE e uso exclusivo de dados fictícios durante o piloto.
- **Data Planejada:** `04/02/2027` (contingência em `06/02/2027`), presencialmente no local das aulas, em smartphone Android/iOS sob luz natural e rede 4G.
- **Critérios de Aceitação:**
  - **Usabilidade (Eficácia):** Mínimo de **67%** de conclusão sem ajuda (pelo menos 2 de 3 tarefas, com sucesso obrigatório na Chamada Digital).
  - **Eficiência:** Conclusão da Chamada Digital + consulta de alerta médico em **≤ 45 segundos**.
  - **Satisfação:** Nota **≥ 4** na escala neutra de 1 (*Muito difícil*) a 5 (*Muito fácil*).

---

## 📅 Cronograma das Etapas Finalizadas e Previstas

- **Etapa 3 — Codificação e Testes do MVP:** `04/01/2027` a `31/01/2027` (32h)
- **Etapa 4 — Deploy, Validação em Campo e Encerramento:** `01/02/2027` a `14/02/2027` (14h)

---

## 📄 Licença

Projeto acadêmico desenvolvido no âmbito da Experiência Prática de Engenharia de Software com foco em impacto social comunitário.