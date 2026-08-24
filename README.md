# BADEP Solution — sistema funcional (protótipo)

## O que foi realizado
- Dashboard Hoje com agenda, tarefas e documentos.
- Agenda mensal navegável, seleção de dias e criação de compromissos.
- Tarefas com criação, filtro por prioridade, conclusão e exclusão.
- Documentos com categorias, criação e exclusão.
- Notificações com preferências persistidas.
- Dados compartilhados entre as páginas por `localStorage`.
- Layout responsivo baseado no material enviado.
- Modais, estados vazios e ações funcionais.

## Como executar
Abra `index.html` no navegador. Não precisa de servidor para usar os recursos locais.

## Limite importante
Google/Gmail/Drive/Calendar, Microsoft/Outlook e envio real de e-mail não foram fingidos como conectados. A interface está preparada para integração, mas uma conexão real exige OAuth, credenciais e backend seguro.

## Dados
Os dados são armazenados no navegador em `localStorage` com a chave `badep_solution_v1`.
