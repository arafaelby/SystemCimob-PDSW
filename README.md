# SystemCImob

## 1. VISÃO GERAL

O SystemCImob é uma aplicação web proposta para centralizar e facilitar o gerenciamento das atividades de uma imobiliária. A solução foi planejada para apoiar o trabalho de administradores, gerentes e corretores, permitindo organizar cadastros, acompanhar atendimentos, agendar visitas e monitorar propostas e negociações.

## 2. IDENTIFICAÇÃO DO PROJETO

| Informação | Descrição |
|---|---|
| Nome do projeto | SystemCImob |
| Autor | Alex Rafael Lopes Avelino |
| Tipo de sistema | Customer Relationship Management (CRM) / Enterprise Resource Planning (ERP) |
| Área | Gestão comercial e operacional |
| Público-alvo | Imobiliárias, administradores de imóveis, corretores e gestores |
| Instituição | AESA-CESA |
| Curso | Análise e Desenvolvimento de Sistemas |
| Disciplina | Projeto de Desenvolvimento de Sistemas Web |
| Orientador | Prof. Dennys Cavalcanti Carvalho |

## 3. PERFIS DE ACESSO

O projeto prevê três perfis de acesso:

| Perfil | Responsabilidade geral |
|---|---|
| Administrador | Gerenciamento dos usuários e administração geral do sistema. |
| Gerente | Acompanhamento da operação imobiliária e das atividades dos corretores. |
| Corretor | Atendimento aos clientes, acompanhamento de imóveis, visitas e negociações sob sua responsabilidade. |

## 4. ARQUITETURA E FLUXO DE DADOS

## 5. TECNOLOGIAS UTILIZADAS

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/React_Router-7-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white" alt="React Router 7" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Lucide_React-Icons-F56565?style=for-the-badge&logo=lucide&logoColor=white" alt="Lucide React" />
</p>

| Tecnologia/Ferramenta | Utilização |
|---|---|
| HTML5 | Estrutura do documento da aplicação. |
| CSS3 | Estilização e organização visual da interface. |
| JavaScript (ES Modules) | Lógica e interatividade da aplicação. |
| React 19 | Construção da interface por componentes. |
| React DOM | Renderização da aplicação no navegador. |
| React Router DOM 7 | Gerenciamento das rotas e navegação entre páginas. |
| Vite 8 | Ambiente de desenvolvimento e ferramenta de build. |
| Lucide React | Biblioteca de ícones utilizada na interface. |
| Oxlint | Verificação estática e lint do código. |
| npm | Gerenciamento das dependências e execução dos scripts. |

## 6. ESTRUTURA DO REPOSITÓRIO

```text
SystemCImob/
│
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   ├── icons.svg
│   │   └── logo-systemcimob.png
│   │
│   ├── src/
│   │   ├── assets/          # Imagens e recursos da interface
│   │   ├── components/      # Componentes reutilizáveis
│   │   ├── context/         # Contextos de autenticação e dados
│   │   ├── hooks/           # Hooks de acesso aos contextos
│   │   ├── pages/           # Páginas e telas do sistema
│   │   ├── routes/          # Configuração das rotas
│   │   ├── services/        # Serviços e dados da aplicação
│   │   ├── styles/          # Estilos globais
│   │   ├── utils/           # Funções utilitárias
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── backend/
├── docs/
└── README.md
```

## 7. COMO EXECUTAR O PROJETO

## 8. GUIA DE DOCUMENTOS
