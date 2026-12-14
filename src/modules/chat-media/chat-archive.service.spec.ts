import { DataSource, Repository } from 'typeorm';
import { ChatArchiveConsent } from '../message/entities/chat-archive-consent.entity';
import { AuthorizedMessageSnapshot } from '../message/entities/authorized-message-snapshot.entity';
import { Message, MessageDirection, MessageStatus } from '../message/entities/message.entity';
import { ChatArchiveService } from './chat-archive.service';
import { StorageService } from '../../common/storage/storage.service';

describe('ChatArchiveService exact scope and retention', () => {
  let dataSource: DataSource;
  let consent: Repository<ChatArchiveConsent>;
  let snapshots: Repository<AuthorizedMessageSnapshot>;
  let messages: Repository<Message>;
  let service: ChatArchiveService;

  const allowed = {
    chatId: '15550001111@c.us',
    participants: [
      { participantId: '15550001111@c.us', consentedAt: '2026-01-01T00:00:00.000Z', evidence: 'paper consent form' },
      { participantId: '15550000000@c.us', consentedAt: '2026-01-01T00:00:00.000Z', evidence: 'paper consent form' },
    ],
  };

  beforeEach(async () => {
    dataSource = await new DataSource({
      type: 'better-sqlite3',
      database: ':memory:',
      entities: [ChatArchiveConsent, AuthorizedMessageSnapshot, Message],
      synchronize: true,
    }).initialize();
    consent = dataSource.getRepository(ChatArchiveConsent);
    snapshots = dataSource.getRepository(AuthorizedMessageSnapshot);
    messages = dataSource.getRepository(Message);
    service = new ChatArchiveService(consent, snapshots, messages, {
      deleteFile: jest.fn().mockResolvedValue(undefined),
    } as unknown as StorageService);
  });

  afterEach(async () => {
    if (dataSource?.isInitialized) await dataSource.destroy();
  });

  const row = async (sessionId = 's1', chatId = allowed.chatId): Promise<Message> =>
    messages.save(
      messages.create({
        sessionId,
        chatId,
        waMessageId: 'm1',
        from: chatId,
        to: '15550000000@c.us',
        body: 'before',
        type: 'text',
        direction: MessageDirection.INCOMING,
        status: MessageStatus.SENT,
        timestamp: 1,
        metadata: { edited: true, media: { data: 'ZmljdGlvbmFs', mimetype: 'image/png' } },
      }),
    );

  it('fails closed without consent and keeps session/chat scopes independent', async () => {
    expect(await service.isAuthorized('s1', allowed.chatId)).toBe(false);
    await service.setConsent('s1', allowed);

    expect(await service.isAuthorized('s1', allowed.chatId)).toBe(true);
    expect(await service.isAuthorized('s2', allowed.chatId)).toBe(false);
    expect(await service.isAuthorized('s1', '15550002222@c.us')).toBe(false);
    expect(await service.archivePrevious(await row('s2'), 'revoke')).toBeNull();
    expect(await snapshots.count()).toBe(0);
  });

  it('rejects blank or wildcard chat IDs, too few approvals, invalid dates and retention outside the cap', async () => {
    await expect(service.setConsent('s1', { ...allowed, chatId: '   ' })).rejects.toThrow(/chat ID/);
    await expect(service.setConsent('s1', { ...allowed, chatId: 'all@c.us*' })).rejects.toThrow(/wildcards/);
    await expect(service.setConsent('s1', { ...allowed, participants: [allowed.participants[0]] })).rejects.toThrow(
      /At least two/,
    );
    await expect(
      service.setConsent('s1', {
        ...allowed,
        participants: allowed.participants.map(item => ({ ...item, consentedAt: 'not-a-date' })),
      }),
    ).rejects.toThrow(/timestamps/);
    await expect(service.setConsent('s1', { ...allowed, retentionDays: 0 })).rejects.toThrow(/Retention/);
    await expect(service.setConsent('s1', { ...allowed, retentionDays: 366 })).rejects.toThrow(/Retention/);
    expect(await consent.count()).toBe(0);
  });

  it('updates the existing consent record, supplies the default retention and returns zero when nothing can be revoked', async () => {
    expect(await service.revokeConsent('s1', allowed.chatId)).toBe(0);
    const first = await service.setConsent('s1', allowed);
    const updated = await service.setConsent('s1', { ...allowed, participants: allowed.participants });
    expect(updated.id).toBe(first.id);
    expect(updated.retentionDays).toBe(30);
    expect(await consent.count()).toBe(1);
  });

  it('runs and stops its guarded retention schedule, including a rejected purge', async () => {
    const purge = jest.spyOn(service, 'purgeExpired').mockRejectedValue(new Error('synthetic storage failure'));
    const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    service.onModuleInit();
    await new Promise<void>(resolve => setImmediate(resolve));
    service.onModuleDestroy();
    service.onModuleDestroy();

    expect(purge).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining('Authorized archive retention purge failed'));
  });

  it('records only explicitly authorized text versions and excludes media payloads', async () => {
    await service.setConsent('s1', allowed);
    const archived = await service.archivePrevious(await row(), 'edit');

    expect(archived).toMatchObject({
      sessionId: 's1',
      chatId: allowed.chatId,
      waMessageId: 'm1',
      version: 1,
      kind: 'edit',
      body: 'before',
    });
    expect(archived?.metadata).toEqual({ edited: true });
    expect(archived?.expiresAt.getTime()).toBeGreaterThan(Date.now() + 29 * 24 * 60 * 60 * 1000);
    expect(await service.history('s1', allowed.chatId, ['m1'])).toHaveLength(1);
  });

  it('refuses invalid or revoked source rows and returns no history for empty or unauthorized scopes', async () => {
    const source = await row();
    expect(await service.archivePrevious({ ...source, sessionId: '' }, 'edit')).toBeNull();
    expect(await service.archivePrevious({ ...source, chatId: '' }, 'edit')).toBeNull();
    expect(await service.archivePrevious({ ...source, waMessageId: '' }, 'edit')).toBeNull();
    expect(await service.archivePrevious({ ...source, type: 'revoked' }, 'edit')).toBeNull();
    expect(await service.history('s1', allowed.chatId, [])).toEqual([]);
    expect(await service.history('s1', allowed.chatId, ['m1'])).toEqual([]);
    expect(await service.withActiveConsent('s1', allowed.chatId, () => Promise.resolve('must not run'))).toBeNull();
    expect(await service.retentionDays('s1', allowed.chatId)).toBeNull();
  });

  it('keeps only an already archived media path with the snapshot and serves it only under active consent', async () => {
    await service.setConsent('s1', allowed);
    const message = await row();
    await messages.update({ id: message.id }, { mediaPath: 'chat-media/s1/archive.png', mediaMimetype: 'image/png' });
    await service.archivePrevious(
      { ...message, mediaPath: 'chat-media/s1/archive.png', mediaMimetype: 'image/png' },
      'revoke',
    );

    await expect(service.archivedMedia('s1', [allowed.chatId], 'm1')).resolves.toEqual({
      path: 'chat-media/s1/archive.png',
      mimetype: 'image/png',
    });
    expect((await service.history('s1', allowed.chatId, ['m1']))[0]).toMatchObject({
      mediaPath: 'chat-media/s1/archive.png',
      mediaMimetype: 'image/png',
    });

    await service.revokeConsent('s1', allowed.chatId);
    await expect(service.archivedMedia('s1', [allowed.chatId], 'm1')).resolves.toBeNull();
  });

  it('versions repeated edits and serves only snapshots with both a path and MIME type', async () => {
    await service.setConsent('s1', allowed);
    const message = await row();
    const first = await service.archivePrevious(message, 'edit');
    const second = await service.archivePrevious({ ...message, body: 'second version' }, 'edit');
    expect(first?.version).toBe(1);
    expect(second).toMatchObject({ version: 2, body: 'second version' });
    expect(await service.withActiveConsent('s1', allowed.chatId, () => Promise.resolve('authorized'))).toBe(
      'authorized',
    );
    expect(await service.archivedMedia('s1', [allowed.chatId, allowed.chatId], 'm1')).toBeNull();
  });

  it('deletes snapshot-owned media immediately when consent is revoked', async () => {
    const deleteFile = jest.fn().mockResolvedValue(undefined);
    service = new ChatArchiveService(consent, snapshots, messages, { deleteFile } as unknown as StorageService);
    await service.setConsent('s1', allowed);
    const message = await row();
    const mediaPath = 'chat-media/s1/snapshot.png';
    await service.archivePrevious({ ...message, mediaPath, mediaMimetype: 'image/png' }, 'revoke');

    await service.revokeConsent('s1', allowed.chatId);

    expect(deleteFile).toHaveBeenCalledWith(mediaPath);
    expect(await snapshots.count()).toBe(0);
  });

  it('rejects wildcard, duplicate and future-dated consent identities', async () => {
    await expect(
      service.setConsent('s1', { ...allowed, participants: [...allowed.participants, allowed.participants[0]] }),
    ).rejects.toThrow(/unique/);
    await expect(
      service.setConsent('s1', {
        ...allowed,
        participants: [{ ...allowed.participants[0], participantId: '*' }, allowed.participants[1]],
      }),
    ).rejects.toThrow(/wildcard/);
    await expect(
      service.setConsent('s1', {
        ...allowed,
        participants: allowed.participants.map(item => ({ ...item, consentedAt: '2999-01-01T00:00:00.000Z' })),
      }),
    ).rejects.toThrow(/future/);
    expect(await consent.count()).toBe(0);
  });

  it('revokes the exact chat authorization and erases its snapshots', async () => {
    await service.setConsent('s1', allowed);
    await service.archivePrevious(await row(), 'revoke');
    expect(await service.revokeConsent('s1', allowed.chatId)).toBe(1);
    expect(await service.isAuthorized('s1', allowed.chatId)).toBe(false);
    expect(await service.history('s1', allowed.chatId, ['m1'])).toEqual([]);
    expect(await snapshots.count()).toBe(0);
  });

  it('deletes and unlinks previously archived media when chat consent is revoked', async () => {
    const deleteFile = jest.fn().mockResolvedValue(undefined);
    service = new ChatArchiveService(consent, snapshots, messages, { deleteFile } as unknown as StorageService);
    await service.setConsent('s1', allowed);
    const message = await row();
    await messages.update({ id: message.id }, { mediaPath: 'chat-media/s1/file.png', mediaMimetype: 'image/png' });

    await service.revokeConsent('s1', allowed.chatId);

    expect(deleteFile).toHaveBeenCalledWith('chat-media/s1/file.png');
    expect(await messages.findOneByOrFail({ id: message.id })).toMatchObject({ mediaPath: null, mediaMimetype: null });
  });

  it('does not delete or unlink media outside the chat archive namespace on revocation', async () => {
    const deleteFile = jest.fn().mockResolvedValue(undefined);
    service = new ChatArchiveService(consent, snapshots, messages, { deleteFile } as unknown as StorageService);
    await service.setConsent('s1', allowed);
    const message = await row();
    await messages.update({ id: message.id }, { mediaPath: 'legacy-media/external.png', mediaMimetype: 'image/png' });

    await service.revokeConsent('s1', allowed.chatId);

    expect(deleteFile).not.toHaveBeenCalled();
    expect(await messages.findOneByOrFail({ id: message.id })).toMatchObject({
      mediaPath: 'legacy-media/external.png',
      mediaMimetype: 'image/png',
    });
  });

  it('continues revocation when owned media deletion and pointer unlink both fail', async () => {
    const deleteFile = jest.fn().mockRejectedValue(new Error('synthetic store failure'));
    service = new ChatArchiveService(consent, snapshots, messages, { deleteFile } as unknown as StorageService);
    await service.setConsent('s1', allowed);
    const message = await row();
    const ownedPath = 'chat-media/s1/revoked.png';
    await messages.update({ id: message.id }, { mediaPath: ownedPath, mediaMimetype: 'image/png' });
    await service.archivePrevious({ ...message, mediaPath: ownedPath, mediaMimetype: 'image/png' }, 'revoke');
    jest.spyOn(messages, 'update').mockRejectedValue(new Error('synthetic database failure'));

    await expect(service.revokeConsent('s1', allowed.chatId)).resolves.toBe(1);
    expect(deleteFile).toHaveBeenCalledWith(ownedPath);
    expect(await service.isAuthorized('s1', allowed.chatId)).toBe(false);
  });

  it('purges snapshots past their finite expiry', async () => {
    await service.setConsent('s1', { ...allowed, retentionDays: 1 });
    const archived = await service.archivePrevious(await row(), 'edit');
    expect(archived).not.toBeNull();

    expect(await service.purgeExpired(new Date(Date.now() + 2 * 24 * 60 * 60 * 1000))).toBe(1);
    expect(await snapshots.count()).toBe(0);
  });
});
