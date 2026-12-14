# Handoff — estado incorporado à Missão Final

Este arquivo preserva o destino e os invariantes do handoff anterior. A Missão 02.3 não foi mantida como tarefa independente e esta atualização não inicia a Missão 03.

## Estado de trabalho

- Branch atual da implementação: `task/mission-final-features`, derivada de `task/mission-02-2`.
- Commits da continuação incluem `5d97839e6`, `4371988a9`, `4edb7f879`, `65a220e08`, `d115b603b`, `bc8ca5979`, `260b0c042` e `a10748e1e`.
- O PR #1 foi atualizado: a branch remota `task/mission-02-2` avançou por fast-forward até `a10748e1e`, mantendo `personal` como destino.
- A branch local `task/mission-final-features` permanece como branch de trabalho. Nenhum merge do PR foi feito.
- Não modificar `main`, não publicar release e não conectar contas reais do WhatsApp.

## Trabalho incorporado

- Recurso de autorização em escopo exato de sessão/conversa, snapshots de texto apagado/editado, expurgo/revogação, retenção finita de mídia e histórico acoplado à mensagem original.
- Dashboard permite informar autorizações, evidência e retenção; consulta o estado ao abrir o painel.
- 14 catálogos do dashboard têm 1.261 chaves e passaram verificação de paridade. Os novos textos foram distribuídos nos catálogos.
- Swagger contém rota pt-BR e inglesa com categorias/resumos localizados e preservação do schema/rotas. A tradução total de operações, parâmetros, respostas e exemplos permanece pendente.
- `5d97839e6` usa `lzma2/ultra` para reduzir tempo de compressão do pacote.
- `bc8ca5979` tenta resolver `sc.exe` 1639 (argumentos inválidos no PowerShell 5.1) construindo a linha de argumentos explicitamente; também substitui cópias recursivas de grandes diretórios por `robocopy /MT:16` com verificação dos códigos de saída. `260b0c042` cita o caminho e `--service` como o valor completo de `binPath`; `a10748e1e` tolera logs vazios. O run [49217902335](https://github.com/NenoMosca/OpenWA/actions/runs/49217902335) ainda precisa validar instalação e pacote completo.
- Docs detalhados e contagens atuais estão em `RELATORIO_FINAL_MISSAO.md` e `STATUS_MISSAO_FINAL.md`.

## Evidência de teste nesta continuação

- Backend direcionado: 5 suítes, 241 testes aprovados.
- Dashboard direcionado: locale 35/35; CSS contraste/RTL 21/21; ChatThread + retry 95/95.
- Backend/dashboard TypeScript, paridade de locale, export/check OpenAPI e build: aprovados.
- `npm run build:all` concluiu em Linux. Não substitui Actions no Windows.
- Não repetir a suíte completa do backend sem necessidade; as restrições da Missão 02.3 e o diagnóstico FFmpeg/SSRF seguem em `RELATORIO_MISSAO02_3.md`.

## Consentimento e segurança

O backend armazena atestação e evidência fornecidas pelo operador, não uma prova independente de consentimento. O produto não identifica participantes nem confirma o roster. Não representar o recurso como verificação criptográfica ou automática. A autorização é exata por sessão/conversa; retenção é finita; revogação apaga conteúdo arquivado. Sem autorização, permanece a limpeza padrão.

Não contornar SSRF, TLS, integridade de pacotes ou validação de certificado. Não atualizar manifests/lockfiles como workaround. Os achados de auditoria npm estão em `SEGURANCA_MISSAO_FINAL.md`.

## Pendências para fechar a entrega atual

1. Deixar os runs Windows de `a10748e1e` concluir sem cancelar e registrar o resultado verificável de instalação, serviço, API/dashboard/Swagger, upgrade e desinstalação. Os runs anteriores falharam durante a criação/diagnóstico do serviço.
2. Completar tradução Swagger para pt-BR e inglês; os endpoints públicos de tradução testados retornaram HTTP 429 e HTTP 403. Não chamar de tradução integral enquanto incompleta.
3. Atualizar os relatórios com qualquer nova evidência e executar `git diff --check`.
4. Atualizar os relatórios com resultado do workflow Windows após a conclusão e confirmar os checks no PR #1; não cancelar o run atual.

Não iniciar missão posterior antes de encerrar as pendências da Missão Final. Nenhum passo requer conexão a uma conta real do WhatsApp.
