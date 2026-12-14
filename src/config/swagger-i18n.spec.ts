import type { OpenAPIObject } from '@nestjs/swagger';
import { localizeSwaggerPortuguese } from './swagger-i18n';
import openApi from '../../openapi.json';

describe('Portuguese Swagger localization', () => {
  it('localizes display labels while preserving routes, operation IDs and schemas', () => {
    const source = {
      openapi: '3.0.0',
      info: { title: 'OpenWA API', version: '1.0', description: 'English description' },
      tags: [{ name: 'messages', description: 'Send and manage messages' }],
      paths: {
        '/api/sessions/{sessionId}/chats/archive-consent': {
          put: {
            operationId: 'SessionController_setChatArchiveConsent',
            summary: 'Record explicit participant approvals for one exact chat',
            tags: ['messages'],
            parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string' } }],
            responses: { '200': { description: 'All listed participant approvals were stored for this exact chat.' } },
          },
        },
      },
      components: { schemas: { Consent: { type: 'object', properties: { retentionDays: { type: 'integer' } } } } },
    } as unknown as OpenAPIObject;

    const translated = localizeSwaggerPortuguese(source);

    expect(Object.keys(translated.paths)).toEqual(Object.keys(source.paths));
    expect(translated.components?.schemas).toEqual(source.components?.schemas);
    expect(translated.paths['/api/sessions/{sessionId}/chats/archive-consent']?.put?.operationId).toBe(
      source.paths['/api/sessions/{sessionId}/chats/archive-consent']?.put?.operationId,
    );
    expect(translated.paths['/api/sessions/{sessionId}/chats/archive-consent']?.put?.summary).toBe(
      'Registrar autorizações explícitas dos participantes da conversa',
    );
    expect(translated.tags?.[0]).toEqual({ name: 'Mensagens', description: 'Envio e gerenciamento de mensagens' });
    expect(source.info.description).toBe('English description');
    expect(translated.info.description).toContain('API de código aberto');
  });

  it('localizes every operation summary in the checked-in OpenAPI snapshot', () => {
    const source = openApi as unknown as OpenAPIObject;
    const translated = localizeSwaggerPortuguese(source);
    let count = 0;

    for (const [path, item] of Object.entries(source.paths ?? {})) {
      const translatedPath = translated.paths?.[path];
      for (const [method, raw] of Object.entries(item ?? {})) {
        if (!raw || typeof raw !== 'object' || !('responses' in raw) || !raw.summary) continue;
        count++;
        const localizedSummary = (translatedPath as unknown as Record<string, { summary?: string }> | undefined)?.[
          method
        ]?.summary;
        expect(localizedSummary).not.toBe(raw.summary);
      }
    }

    expect(count).toBe(199);
  });
});
