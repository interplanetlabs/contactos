# Contact OS - Visão do Projeto

## Objetivo
Criar um **Sistema Operacional de Gerenciamento de Contatos** focado em alta performance para quem trabalha com grandes agendas de contatos (divulgação e CRM). O foco principal é resolver o travamento e a confusão causados pelo Google Contacts e aplicativos similares ao lidar com listas massivas.

## Funcionalidades Principais
- **Importação Inteligente de CSV:** Carregar arquivos CSV do Google, tratar os dados automaticamente, eliminar colunas inúteis e unificar campos (ex: Nome + Sobrenome).
- **Tratamento de Dados:** Sanitização de telefones (apenas números e prefixo +) e e-mails.
- **Ações Rápidas:** Integração direta com `mailto:`, comandos de chamada e API do WhatsApp para cada contato.
- **Interface Familiar:** Layout inspirado no Google Contacts para garantir compatibilidade cognitiva e facilidade de uso, mas com performance otimizada.
- **Controle de Acesso (RBAC):**
  - **Administrador:** Acesso total ao sistema, incluindo configurações e gestão de usuários.
  - **Cliente:** Acesso às ferramentas de gerenciamento de contatos e importação, mas restrito de acessar a área de configurações.

## Tecnologia e Design
- **Localização:** 100% em Português do Brasil (PT-BR).
- **Design:** "O Curador Analítico" - Foco em densidade de dados, elegância e rapidez (sem linhas, uso de profundidade tonal).
- **Framework:** Next.js 15+ com Tailwind CSS v4.
