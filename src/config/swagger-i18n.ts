import type { OpenAPIObject, OperationObject, ReferenceObject, ResponseObject, SchemaObject } from '@nestjs/swagger';
import swaggerPortugueseTranslations from './swagger-translations.pt-BR.json';

const TAGS: Record<string, [string, string]> = {
  sessions: ['Sessões', 'Gerenciamento de sessões do WhatsApp'],
  messages: ['Mensagens', 'Envio e gerenciamento de mensagens'],
  webhooks: ['Webhooks', 'Configuração de webhooks'],
  contacts: ['Contatos', 'Gerenciamento de contatos'],
  groups: ['Grupos', 'Gerenciamento de grupos'],
  labels: ['Etiquetas', 'Gerenciamento de etiquetas do WhatsApp Business'],
  channels: ['Canais', 'Gerenciamento de canais e newsletters'],
  catalog: ['Catálogo', 'Catálogo de produtos do WhatsApp Business'],
  status: ['Status', 'Status e stories'],
  calls: ['Chamadas', 'Gerenciamento de chamadas'],
  profile: ['Perfil', 'Gerenciamento do perfil da conta'],
  search: ['Busca', 'Busca global de mensagens'],
  statistics: ['Estatísticas', 'Estatísticas de uso'],
  templates: ['Modelos', 'Modelos de mensagem'],
  plugins: ['Plugins', 'Gerenciamento de plugins'],
  settings: ['Configurações', 'Configurações da aplicação'],
  infrastructure: ['Infraestrutura', 'Infraestrutura e armazenamento de dados'],
  integration: ['Integrações', 'Webhooks e instâncias de provedores'],
  auth: ['Autenticação', 'Gerenciamento de chaves de API'],
  audit: ['Auditoria', 'Registros de auditoria'],
  metrics: ['Métricas', 'Métricas Prometheus'],
  health: ['Saúde', 'Verificações de saúde da aplicação'],
  automation: ['Automação', 'Regras de resposta automática'],
  media: ['Mídia', 'Conversão de mídia'],
};

const OPERATIONS: Record<string, string> = {
  'Add a label to a chat': 'Adicionar uma etiqueta à conversa',
  'Add or remove a reaction to a message': 'Adicionar ou remover uma reação de mensagem',
  'Add participants to a group': 'Adicionar participantes ao grupo',
  'Approve pending join requests': 'Aprovar solicitações pendentes para entrar no grupo',
  'Archive or unarchive a chat': 'Arquivar ou desarquivar uma conversa',
  'Basic health check': 'Verificação básica de saúde',
  'Batch-resolve profile picture URLs for up to 50 contacts':
    'Resolver em lote as URLs de foto de perfil de até 50 contatos',
  'Block a contact': 'Bloquear um contato',
  'Cancel a running batch': 'Cancelar um lote em execução',
  'Cast a vote on a poll': 'Votar em uma enquete',
  'Change group description': 'Alterar a descrição do grupo',
  'Change group name/subject': 'Alterar o nome ou assunto do grupo',
  'Check if a phone number exists on WhatsApp': 'Verificar se um número de telefone existe no WhatsApp',
  'Check plugin health': 'Verificar a saúde do plugin',
  'Click a button on a WhatsApp Business prompt (Baileys only)':
    'Clicar em um botão de uma mensagem interativa do WhatsApp Business (somente Baileys)',
  'Compare the running version with the latest OpenWA release':
    'Comparar a versão em execução com a versão mais recente do OpenWA',
  'Convert audio into a WhatsApp voice note (Ogg/Opus)': 'Converter áudio em mensagem de voz do WhatsApp (Ogg/Opus)',
  'Convert video into a WhatsApp-compatible MP4': 'Converter vídeo para MP4 compatível com o WhatsApp',
  'Create a channel': 'Criar um canal',
  'Create a message template for the session': 'Criar um modelo de mensagem para a sessão',
  'Create a new API key (admin only)': 'Criar uma chave de API (somente administrador)',
  'Create a new WhatsApp session': 'Criar uma sessão do WhatsApp',
  'Create a new group': 'Criar um grupo',
  'Create a webhook for the session': 'Criar um webhook para a sessão',
  'Create an autoreply rule': 'Criar uma regra de resposta automática',
  'Create or update a label': 'Criar ou atualizar uma etiqueta',
  'Delete API key (admin only)': 'Excluir uma chave de API (somente administrador)',
  'Delete a channel this account owns': 'Excluir um canal de propriedade desta conta',
  'Delete a chat from the chat list (e.g. a group you have left)':
    'Remover uma conversa da lista (por exemplo, um grupo que você deixou)',
  'Delete a label': 'Excluir uma etiqueta',
  'Delete a message': 'Excluir uma mensagem',
  'Delete a session': 'Excluir uma sessão',
  'Delete a template': 'Excluir um modelo',
  'Delete a webhook': 'Excluir um webhook',
  'Delete an autoreply rule': 'Excluir uma regra de resposta automática',
  'Delete every message in a chat, keeping the chat itself':
    'Excluir todas as mensagens de uma conversa sem excluir a conversa',
  'Delete own status': 'Excluir o próprio status',
  'Demote a channel admin back to a subscriber':
    'Remover a função de administrador do canal e tornar a conta assinante',
  'Demote participants from admin': 'Remover participantes da função de administrador',
  'Disable a plugin': 'Desativar um plugin',
  'Download a message’s stored media': 'Baixar a mídia armazenada de uma mensagem',
  'Edit the text of a message sent by this account': 'Editar o texto de uma mensagem enviada por esta conta',
  'Enable a plugin': 'Ativar um plugin',
  'Exchange an API key header for an HttpOnly browser session cookie':
    'Trocar o cabeçalho da chave de API por um cookie de sessão HttpOnly',
  'Export all data from Data DB for migration': 'Exportar os dados do banco Data para migração',
  'Export all storage files as tar.gz': 'Exportar os arquivos de armazenamento em tar.gz',
  'Fetch chat history live from WhatsApp': 'Buscar o histórico ao vivo diretamente do WhatsApp',
  'Force-kill a stuck session (SIGKILL its wedged engine, then tear it down)':
    'Encerrar à força uma sessão travada (SIGKILL no mecanismo e depois desmontá-lo)',
  'Forward a message to another chat': 'Encaminhar uma mensagem para outra conversa',
  'Generate a shareable WhatsApp call link': 'Gerar um link compartilhável para chamada do WhatsApp',
  'Get API key details (admin only)': 'Consultar os detalhes de uma chave de API (somente administrador)',
  'Get QR code for session authentication': 'Obter o QR code de autenticação da sessão',
  'Get a specific channel by ID': 'Consultar um canal pelo identificador',
  'Get a specific contact by ID': 'Consultar um contato pelo identificador',
  'Get a specific label by ID': 'Consultar uma etiqueta pelo identificador',
  'Get a specific product (Baileys engine only)': 'Consultar um produto (somente mecanismo Baileys)',
  'Get a template by ID': 'Consultar um modelo pelo identificador',
  'Get a webhook by ID': 'Consultar um webhook pelo identificador',
  'Get active chats for a session': 'Consultar as conversas ativas de uma sessão',
  'Get all contact status updates': 'Consultar todas as atualizações de status dos contatos',
  'Get all contacts for a session': 'Consultar todos os contatos de uma sessão',
  'Get all groups for a session': 'Consultar todos os grupos de uma sessão',
  'Get all labels (WhatsApp Business only)': 'Consultar todas as etiquetas (somente WhatsApp Business)',
  'Get all subscribed channels/newsletters': 'Consultar todos os canais e newsletters assinados',
  'Get application settings': 'Consultar as configurações da aplicação',
  'Get available WhatsApp engines': 'Consultar os mecanismos do WhatsApp disponíveis',
  'Get batch processing status': 'Consultar o estado do processamento em lote',
  'Get business catalog info (Baileys engine only)':
    'Consultar informações do catálogo comercial (somente mecanismo Baileys)',
  'Get current active engine': 'Consultar o mecanismo ativo',
  'Get delivery and read receipts for a specific message':
    'Consultar as confirmações de entrega e leitura de uma mensagem',
  'Get detailed group info': 'Consultar informações detalhadas do grupo',
  'Get every chat carrying a label': 'Consultar todas as conversas que usam uma etiqueta',
  'Get file count in current storage': 'Consultar a quantidade de arquivos no armazenamento atual',
  'Get group invite code/link': 'Consultar o código ou link de convite do grupo',
  'Get group settings (announce / locked / ephemeral timer / member-add mode)':
    'Consultar as configurações do grupo (avisos, bloqueio, mensagens temporárias e inclusão de membros)',
  'Get infrastructure status': 'Consultar o estado da infraestrutura',
  'Get labels for a specific chat': 'Consultar as etiquetas de uma conversa',
  'Get message statistics with time series': 'Consultar estatísticas de mensagens ao longo do tempo',
  'Get messages from a channel': 'Consultar mensagens de um canal',
  'Get one autoreply rule': 'Consultar uma regra de resposta automática',
  'Get overall statistics': 'Consultar estatísticas gerais',
  'Get plugin by ID': 'Consultar um plugin pelo identificador',
  'Get profile picture URL for a contact': 'Consultar a URL da foto de perfil de um contato',
  'Get reactions for a specific message': 'Consultar as reações de uma mensagem',
  'Get session by ID': 'Consultar uma sessão pelo identificador',
  'Get session statistics for multi-session monitoring':
    'Consultar estatísticas das sessões para monitoramento múltiplo',
  'Get statistics for a specific session': 'Consultar estatísticas de uma sessão',
  'Get status updates from a specific contact': 'Consultar atualizações de status de um contato',
  "Get the group's picture URL": 'Consultar a URL da foto do grupo',
  'Get the per-session egress proxy configuration (credentials masked)':
    'Consultar a configuração de proxy de saída da sessão (credenciais ocultas)',
  'Get the tunable configuration for a session': 'Consultar as configurações ajustáveis de uma sessão',
  'Health check endpoint': 'Endpoint de verificação de saúde',
  'Import data to Data DB (replaces existing data)': 'Importar dados para o banco Data (substitui os dados existentes)',
  'Import storage files from tar.gz': 'Importar arquivos de armazenamento de tar.gz',
  'Install a plugin by downloading its .zip from a URL (SSRF-guarded)':
    'Instalar um plugin baixando seu .zip de uma URL (com proteção contra SSRF)',
  'Install a plugin from an uploaded .zip package': 'Instalar um plugin de um arquivo .zip enviado',
  'Join a group via invite code': 'Entrar em um grupo usando o código de convite',
  'Leave a group': 'Sair de um grupo',
  'List all API keys (admin only)': 'Listar todas as chaves de API (somente administrador)',
  'List all plugins': 'Listar todos os plugins',
  'List all sessions': 'Listar todas as sessões',
  'List all templates for a session': 'Listar todos os modelos de uma sessão',
  'List all webhooks for a session': 'Listar todos os webhooks de uma sessão',
  'List audit logs with optional filters': 'Listar registros de auditoria com filtros opcionais',
  'List catalog products (Baileys engine only)': 'Listar produtos do catálogo (somente mecanismo Baileys)',
  'List failed or unsent webhook deliveries, most recent first':
    'Listar entregas de webhook com falha ou não enviadas, começando pelas mais recentes',
  'List pending join requests for a group': 'Listar solicitações pendentes para entrar em um grupo',
  'List the contacts this account has blocked': 'Listar os contatos bloqueados por esta conta',
  'List the remote plugin catalog, annotated with install state':
    'Listar o catálogo remoto de plugins com o estado de instalação',
  'List the session’s autoreply rules': 'Listar as regras de resposta automática da sessão',
  'List webhooks visible to the calling key (scoped to its allowed sessions)':
    'Listar os webhooks visíveis à chave chamadora, limitados às sessões permitidas',
  'Liveness probe for Kubernetes': 'Sonda de atividade para Kubernetes',
  'Log out of WhatsApp (unlinks this device) and stop the session':
    'Desconectar este dispositivo do WhatsApp e encerrar a sessão',
  'Look up the LID of a phone number': 'Consultar o LID de um número de telefone',
  'Mark a chat as read/seen': 'Marcar uma conversa como lida',
  'Mark a chat as unread': 'Marcar uma conversa como não lida',
  'Mute or unmute a channel': 'Silenciar ou reativar notificações de um canal',
  'Mute or unmute a chat': 'Silenciar ou reativar notificações de uma conversa',
  'Pin a message in its chat': 'Fixar uma mensagem na conversa',
  'Pin or unpin a chat at the top of the chat list': 'Fixar ou desafixar uma conversa no topo da lista',
  'Post a text status': 'Publicar um status de texto',
  'Post a video status': 'Publicar um status de vídeo',
  'Post an audio status as a voice note': 'Publicar um status de áudio como mensagem de voz',
  'Post an image status': 'Publicar um status de imagem',
  'Preview a group from its invite code, without joining': 'Visualizar um grupo pelo código de convite sem entrar nele',
  'Prometheus metrics (requires METRICS_TOKEN bearer)': 'Métricas Prometheus (exige token METRICS_TOKEN)',
  'Promote participants to admin': 'Promover participantes a administradores',
  "Read a chat's last reported presence": 'Consultar a última presença informada na conversa',
  'Read the effective infrastructure configuration for the dashboard form':
    'Consultar a configuração efetiva da infraestrutura usada no painel',
  'Readiness probe — verifies the auth/audit + data databases respond':
    'Sonda de prontidão — verifica se os bancos de autenticação/auditoria e dados respondem',
  'Reject a ringing incoming call': 'Recusar uma chamada recebida que está tocando',
  'Reject pending join requests': 'Recusar solicitações pendentes para entrar no grupo',
  'Remove a contact from the account’s addressbook': 'Remover um contato da agenda da conta',
  "Remove a contact from the account's addressbook": 'Remover um contato da agenda da conta',
  'Remove a label from a chat': 'Remover uma etiqueta de uma conversa',
  'Remove a message’s pin': 'Desafixar uma mensagem',
  'Remove participants from a group': 'Remover participantes de um grupo',
  'Remove the account’s profile picture': 'Remover a foto de perfil da conta',
  "Remove the account's profile picture": 'Remover a foto de perfil da conta',
  'Remove the group’s picture': 'Remover a foto do grupo',
  "Remove the group's picture": 'Remover a foto do grupo',
  'Render a stored text template and send it as a text message':
    'Renderizar um modelo de texto armazenado e enviá-lo como mensagem',
  'Replay recorded webhook deliveries that still hold their event data':
    'Reprocessar entregas de webhook registradas que ainda mantêm os dados do evento',
  'Reply to a message': 'Responder a uma mensagem',
  'Request an 8-char pairing code to link via phone number (alternative to QR)':
    'Solicitar um código de pareamento de 8 caracteres para vincular pelo telefone (alternativa ao QR)',
  'Request server restart with Docker orchestration': 'Solicitar reinicialização do servidor com orquestração Docker',
  'Resolve a contact id (e.g. an @lid) to a phone number — best-effort':
    'Resolver um identificador de contato (por exemplo, @lid) para um telefone — tentativa aproximada',
  'Revoke API key (admin only)': 'Revogar uma chave de API (somente administrador)',
  'Revoke group invite code and generate new one': 'Revogar o código de convite do grupo e gerar outro',
  'Revoke the current browser session and clear the session cookie':
    'Revogar a sessão atual do navegador e remover seu cookie',
  'Save a contact to the account’s addressbook, or edit an existing entry':
    'Salvar um contato na agenda da conta ou editar um registro existente',
  "Save a contact to the account's addressbook, or edit an existing entry":
    'Salvar um contato na agenda da conta ou editar um registro existente',
  'Save infrastructure configuration to .env file': 'Salvar a configuração de infraestrutura no arquivo .env',
  'Search messages across sessions (active search provider)':
    'Buscar mensagens entre sessões usando o provedor de busca ativo',
  'Send a contact card message': 'Enviar uma mensagem com cartão de contato',
  'Send a document/file': 'Enviar um documento ou arquivo',
  'Send a location message': 'Enviar uma mensagem com localização',
  'Send a native WhatsApp poll': 'Enviar uma enquete nativa do WhatsApp',
  'Send a product message (Baileys engine only)': 'Enviar uma mensagem de produto (somente mecanismo Baileys)',
  'Send a sticker message': 'Enviar uma figurinha',
  'Send a text message': 'Enviar uma mensagem de texto',
  "Send a typing/recording presence indicator to a chat (or clear it with 'paused')":
    'Enviar o indicador de digitando ou gravando para uma conversa (ou limpar com `paused`)',
  'Send a video message': 'Enviar um vídeo',
  'Send an audio/voice message': 'Enviar uma mensagem de áudio ou voz',
  'Send an image message': 'Enviar uma imagem',
  'Send messages to multiple recipients (async batch processing)':
    'Enviar mensagens a vários destinatários (processamento em lote assíncrono)',
  'Send photos as one album': 'Enviar fotos como um álbum',
  'Serve a plugin’s sandboxed config-UI entry HTML (for an iframe srcdoc)':
    'Servir o HTML de configuração isolado de um plugin para uso em iframe',
  "Serve a plugin's sandboxed config-UI entry HTML (for an iframe srcdoc)":
    'Fornecer o HTML de entrada isolado da interface de configuração do plugin (para iframe srcdoc)',
  'Set a plugin config override for a specific session (empty = clear it)':
    'Definir uma configuração de plugin para uma sessão específica (vazio remove o valor)',
  'Set the account about/status text': 'Definir o texto de recado ou status da conta',
  'Set the account display name': 'Definir o nome de exibição da conta',
  'Set the account profile picture (URL or base64 image)': 'Definir a foto de perfil da conta (URL ou imagem base64)',
  'Set the account’s own global presence (appear online or offline)':
    'Definir a presença global da conta (online ou offline)',
  "Set the account's own global presence (appear online or offline)":
    'Definir a presença global da conta (aparecer online ou offline)',
  'Set the group’s picture': 'Definir a foto do grupo',
  "Set the group's picture": 'Definir a foto do grupo',
  'Set this account’s member label in a group': 'Definir a etiqueta desta conta no grupo',
  "Set this account's member label in a group": 'Definir a etiqueta desta conta como participante do grupo',
  "Set which sessions a session-scoped plugin is activated for (['*'] = all)":
    "Definir em quais sessões um plugin será ativado (['*'] = todas)",
  'Star or unstar a message': 'Marcar ou desmarcar uma mensagem como favorita',
  'Start a session and initialize WhatsApp connection': 'Iniciar uma sessão e conectar ao WhatsApp',
  'Stop a session and disconnect WhatsApp': 'Encerrar uma sessão e desconectar do WhatsApp',
  'Stream a stored status media file': 'Transmitir um arquivo de mídia de status armazenado',
  'Subscribe to a channel using invite code': 'Assinar um canal usando o código de convite',
  "Subscribe to a chat's presence": 'Assinar as atualizações de presença de uma conversa',
  'Subscribe to a chat’s presence': 'Assinar as atualizações de presença de uma conversa',
  'Test a webhook by sending a test payload': 'Testar um webhook enviando um payload de teste',
  'Transfer channel ownership to another account': 'Transferir a propriedade do canal para outra conta',
  'Unblock a contact': 'Desbloquear um contato',
  'Uninstall a plugin (removes its files; built-ins are protected)':
    'Desinstalar um plugin (remove seus arquivos; plugins internos são protegidos)',
  'Unsubscribe from a channel': 'Cancelar a assinatura de um canal',
  'Update API key (admin only)': 'Atualizar uma chave de API (somente administrador)',
  'Update a template': 'Atualizar um modelo',
  'Update a webhook': 'Atualizar um webhook',
  'Update an autoreply rule': 'Atualizar uma regra de resposta automática',
  'Update an installed plugin in place from a URL (preserves config + enabled state)':
    'Atualizar um plugin instalado por URL (mantém configuração e estado)',
  'Update group settings (announce / locked / ephemeral timer / member-add mode)':
    'Atualizar as configurações do grupo (avisos, bloqueio, mensagens temporárias e inclusão de membros)',
  'Update plugin configuration': 'Atualizar a configuração do plugin',
  'Update the per-session egress proxy configuration': 'Atualizar a configuração de proxy de saída da sessão',
  'Update the tunable configuration for a session': 'Atualizar as configurações ajustáveis de uma sessão',
  'Validate an API key': 'Validar uma chave de API',
  'Validate the active browser session cookie or API key header':
    'Validar o cookie de sessão do navegador ou o cabeçalho da chave de API',
  'Whether server-side media conversion is available': 'Verificar se a conversão de mídia no servidor está disponível',
  'Get participant consent for the exact chat archive scope': 'Consultar autorização de arquivo da conversa exata',
  'Record explicit participant approvals for one exact chat':
    'Registrar autorizações explícitas dos participantes da conversa',
  'Revoke and erase the exact chat archive authorization': 'Revogar e apagar o arquivo da conversa exata',
  'Get message history for a session': 'Consultar histórico de mensagens da sessão',
};

const DESCRIPTIONS: Record<string, string> = {
  'Exact WhatsApp participant ID (JID); wildcards are not accepted.':
    'Identificador exato do participante no WhatsApp (JID); curingas não são aceitos.',
  'Timestamp when the participant explicitly consented, in ISO 8601 format.':
    'Data e hora em que o participante consentiu explicitamente, no formato ISO 8601.',
  'Short description of the recorded consent evidence. Do not include message content.':
    'Descrição breve da evidência de consentimento registrada. Não inclua conteúdo de mensagens.',
  'Exact chat ID this authorization applies to.': 'Identificador exato da conversa abrangida por esta autorização.',
  'Finite local retention period in days.': 'Prazo finito de retenção local, em dias.',
  'Exact chat ID whose retained anti-delete/edit archive will be revoked and erased.':
    'Identificador exato da conversa cujo arquivo autorizado será revogado e apagado.',
  'Exact WhatsApp chat ID; wildcard values are rejected.':
    'Identificador exato da conversa no WhatsApp; curingas são rejeitados.',
  'Consent record for the exact session/chat pair, or null when absent.':
    'Registro de consentimento para esta combinação exata de sessão e conversa, ou nulo quando ausente.',
  'All listed participant approvals were stored for this exact chat.':
    'As autorizações listadas dos participantes foram registradas para esta conversa exata.',
  'Duplicate, wildcard or invalid participant approvals.': 'Autorizações duplicadas, com curinga ou inválidas.',
  'Consent was revoked and all archived snapshots for the chat were deleted.':
    'O consentimento foi revogado e os snapshots arquivados da conversa foram apagados.',
  'Previous text versions or the deleted text, present only when requested and the exact chat has active participant consent. A boolean indicates when media is available from the authorized archive; storage paths and bytes are never included.':
    'Versões anteriores do texto ou o texto apagado, presentes somente quando solicitados e quando há consentimento ativo para a conversa exata. Um valor booleano indica se há mídia disponível no arquivo autorizado; caminhos de armazenamento e bytes nunca são incluídos.',
};

/** Translate public explanatory labels only; OpenAPI identifiers, schemas and values remain byte-for-byte stable. */
export function localizeSwaggerPortuguese(document: OpenAPIObject): OpenAPIObject {
  const localized = structuredClone(document);
  for (const tag of localized.tags ?? []) {
    const translated = TAGS[tag.name];
    if (translated) {
      tag.name = translated[0];
      tag.description = translated[1];
    }
  }
  for (const path of Object.values(localized.paths ?? {})) {
    for (const [method, rawOperation] of Object.entries(path)) {
      if (!rawOperation || typeof rawOperation !== 'object' || !('responses' in rawOperation)) continue;
      const operation = rawOperation as OperationObject;
      const summary = operation.summary;
      if (summary && OPERATIONS[summary]) operation.summary = OPERATIONS[summary];
      if (operation.tags) operation.tags = operation.tags.map((tag: string) => TAGS[tag]?.[0] ?? tag);
      for (const parameter of operation.parameters ?? []) {
        if ('$ref' in parameter) continue;
        if (parameter.description) parameter.description = translateDisplayText(parameter.description);
      }
      for (const rawResponse of Object.values(operation.responses ?? {})) {
        const response = rawResponse as ResponseObject | ReferenceObject;
        if ('$ref' in response || !response.description) continue;
        response.description = translateDisplayText(response.description);
      }
      void method;
    }
  }
  for (const schema of Object.values(localized.components?.schemas ?? {})) {
    if ('$ref' in schema || !schema.properties) continue;
    for (const rawProperty of Object.values(schema.properties)) {
      const property = rawProperty as SchemaObject | ReferenceObject;
      if ('$ref' in property || !property.description) continue;
      property.description = translateDisplayText(property.description);
    }
  }
  translateDocumentText(localized);
  return localized;
}

function translateDisplayText(text: string): string {
  return DESCRIPTIONS[text] ?? swaggerPortugueseTranslations[text as keyof typeof swaggerPortugueseTranslations] ?? text;
}

/** Translate only OpenAPI display prose; paths, identifiers, property names and enum values are left intact. */
function translateDocumentText(value: unknown): void {
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if ((key === 'title' || key === 'summary' || key === 'description') && typeof child === 'string') {
      (value as Record<string, unknown>)[key] =
        key === 'summary' ? OPERATIONS[child] ?? translateDisplayText(child) : translateDisplayText(child);
    } else {
      translateDocumentText(child);
    }
  }
}
