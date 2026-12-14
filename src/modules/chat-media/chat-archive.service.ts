import { BadRequestException, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, LessThanOrEqual, MoreThan, Not, Repository } from 'typeorm';
import { randomUUID } from 'node:crypto';
import { ChatArchiveConsent, ParticipantArchiveConsent } from '../message/entities/chat-archive-consent.entity';
import {
  AuthorizedMessageSnapshot,
  AuthorizedSnapshotKind,
} from '../message/entities/authorized-message-snapshot.entity';
import { Message } from '../message/entities/message.entity';
import { SetChatArchiveConsentDto } from './dto/chat-archive-consent.dto';
import { ApiKey } from '../auth/entities/api-key.entity';
import { startGuardedInterval } from '../../common/utils/guarded-interval';
import { createLogger } from '../../common/services/logger.service';
import { StorageService } from '../../common/storage/storage.service';

const DEFAULT_RETENTION_DAYS = 30;
const MAX_RETENTION_DAYS = 365;

function snapshotMetadata(value: Record<string, unknown> | null): Record<string, unknown> | null {
  if (!value) return null;
  const metadata = { ...value };
  delete metadata.media;
  delete metadata.quotedMessage;
  delete metadata.quote;
  return metadata;
}

/** Exact chat authorization and its separately stored, finite-retention text history. */
@Injectable()
export class ChatArchiveService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = createLogger('ChatArchiveService');
  private stopPurge?: () => void;
  private readonly chatLocks = new Map<string, Promise<void>>();

  constructor(
    @InjectRepository(ChatArchiveConsent, 'data') private readonly consentRepository: Repository<ChatArchiveConsent>,
    @InjectRepository(AuthorizedMessageSnapshot, 'data')
    private readonly snapshotRepository: Repository<AuthorizedMessageSnapshot>,
    @InjectRepository(Message, 'data') private readonly messageRepository: Repository<Message>,
    private readonly storageService: StorageService,
  ) {}

  onModuleInit(): void {
    this.stopPurge = startGuardedInterval(
      () => this.purgeExpired(),
      15 * 60 * 1000,
      error => this.logger.error('Authorized archive retention purge failed', String(error)),
    );
  }

  onModuleDestroy(): void {
    this.stopPurge?.();
    this.stopPurge = undefined;
  }

  async getConsent(sessionId: string, chatId: string): Promise<ChatArchiveConsent | null> {
    return this.consentRepository.findOne({ where: { sessionId, chatId } });
  }

  async isAuthorized(sessionId: string, chatId: string): Promise<boolean> {
    return this.isActive(await this.getConsent(sessionId, chatId));
  }

  async setConsent(sessionId: string, dto: SetChatArchiveConsentDto, apiKey?: ApiKey): Promise<ChatArchiveConsent> {
    const chatId = dto.chatId.trim();
    if (!chatId || chatId.includes('*')) {
      throw new BadRequestException('A chat ID must be one exact value; wildcards are not allowed.');
    }
    const participants: ParticipantArchiveConsent[] = dto.participants.map(item => ({
      participantId: item.participantId.trim(),
      consentedAt: item.consentedAt,
      evidence: item.evidence.trim(),
    }));
    const unique = new Set(participants.map(item => item.participantId));
    if (participants.length < 2) {
      throw new BadRequestException('At least two participant approvals are required.');
    }
    if (unique.size !== participants.length || participants.some(item => item.participantId.includes('*'))) {
      throw new BadRequestException('Participant IDs must be unique exact values; wildcards are not allowed.');
    }
    const now = Date.now();
    if (participants.some(item => Number.isNaN(Date.parse(item.consentedAt)) || Date.parse(item.consentedAt) > now)) {
      throw new BadRequestException('Consent timestamps must be valid and cannot be in the future.');
    }
    const retentionDays = dto.retentionDays ?? DEFAULT_RETENTION_DAYS;
    if (!Number.isInteger(retentionDays) || retentionDays < 1 || retentionDays > MAX_RETENTION_DAYS) {
      throw new BadRequestException(`Retention must be between 1 and ${MAX_RETENTION_DAYS} days.`);
    }

    return this.withChatLock(sessionId, chatId, async () => {
      const existing = await this.getConsent(sessionId, chatId);
      const consent = this.consentRepository.create({
        id: existing?.id ?? randomUUID(),
        sessionId,
        chatId,
        participants,
        retentionDays,
        recordedByKeyId: apiKey?.id ?? null,
        revokedAt: null,
      });
      return this.consentRepository.save(consent);
    });
  }

  async revokeConsent(sessionId: string, chatId: string): Promise<number> {
    return this.withChatLock(sessionId, chatId, async () => {
      const consent = await this.getConsent(sessionId, chatId);
      if (!consent) return 0;
      await this.consentRepository.update({ id: consent.id }, { revokedAt: new Date() });
      const snapshots = await this.snapshotRepository.find({
        where: { sessionId, chatId },
        select: { id: true, mediaPath: true },
      });
      const deleted = await this.snapshotRepository.delete({ sessionId, chatId });
      const mediaRows = await this.messageRepository.find({
        where: { sessionId, chatId, mediaPath: Not(IsNull()) },
        select: { id: true, mediaPath: true },
      });
      // This service owns only objects written under the chat-media namespace. A legacy row may
      // point at another storage namespace; revoking consent must never delete that unrelated file.
      const isOwnedChatMedia = (path: string | null | undefined): path is string =>
        Boolean(path?.startsWith('chat-media/'));
      const paths = [
        ...new Set(
          [...snapshots.map(row => row.mediaPath), ...mediaRows.map(row => row.mediaPath)].filter(isOwnedChatMedia),
        ),
      ];
      for (const path of paths) {
        try {
          await this.storageService.deleteFile(path);
        } catch (error) {
          // The consent is already revoked, so the media endpoint denies reads. The message row
          // retains its pointer for a later retention retry; snapshot-only files are orphan-swept.
          this.logger.error(`Failed to erase revoked chat media ${path}`, String(error));
        }
      }
      for (const row of mediaRows) {
        if (!isOwnedChatMedia(row.mediaPath)) continue;
        try {
          await this.messageRepository.update(
            { id: row.id, mediaPath: row.mediaPath },
            {
              mediaPath: null as unknown as undefined,
              mediaMimetype: null as unknown as undefined,
            },
          );
        } catch (error) {
          this.logger.error(`Failed to unlink revoked chat media ${row.mediaPath}`, String(error));
        }
      }
      return deleted.affected ?? 0;
    });
  }

  /** Run one media archive under the same exact-chat lock used by revocation. */
  async withActiveConsent<T>(sessionId: string, chatId: string, action: () => Promise<T>): Promise<T | null> {
    return this.withChatLock(sessionId, chatId, async () => {
      if (!(await this.isAuthorized(sessionId, chatId))) return null;
      return action();
    });
  }

  /**
   * Saves the previous text version only when every explicitly listed participant has a recorded consent.
   * The caller still performs the ordinary edit/revoke path, so this side store never changes the upstream tombstone.
   */
  async archivePrevious(row: Message, kind: AuthorizedSnapshotKind): Promise<AuthorizedMessageSnapshot | null> {
    if (!row.sessionId || !row.chatId || !row.waMessageId || row.type === 'revoked') return null;
    return this.withChatLock(row.sessionId, row.chatId, async () => {
      const consent = await this.getConsent(row.sessionId, row.chatId);
      if (!this.isActive(consent)) return null;
      const latest = await this.snapshotRepository.findOne({
        where: { sessionId: row.sessionId, chatId: row.chatId, waMessageId: row.waMessageId },
        order: { version: 'DESC' },
      });
      const now = new Date();
      const expiresAt = new Date(
        now.getTime() + Math.min(consent.retentionDays, MAX_RETENTION_DAYS) * 24 * 60 * 60 * 1000,
      );
      const snapshot = this.snapshotRepository.create({
        id: randomUUID(),
        sessionId: row.sessionId,
        chatId: row.chatId,
        waMessageId: row.waMessageId,
        version: (latest?.version ?? 0) + 1,
        kind,
        body: row.body || null,
        messageType: row.type,
        metadata: snapshotMetadata(row.metadata),
        mediaPath: row.mediaPath ?? null,
        mediaMimetype: row.mediaMimetype ?? null,
        archivedAt: now,
        expiresAt,
      });
      return this.snapshotRepository.save(snapshot);
    });
  }

  async history(sessionId: string, chatId: string, messageIds: string[]): Promise<AuthorizedMessageSnapshot[]> {
    if (messageIds.length === 0) return [];
    return this.withChatLock(sessionId, chatId, async () => {
      const consent = await this.getConsent(sessionId, chatId);
      if (!this.isActive(consent)) return [];
      return this.snapshotRepository.find({
        where: { sessionId, chatId, waMessageId: In([...new Set(messageIds)]), expiresAt: MoreThan(new Date()) },
        order: { waMessageId: 'ASC', version: 'ASC' },
      });
    });
  }

  async archivedMedia(
    sessionId: string,
    chatIds: string[],
    waMessageId: string,
  ): Promise<{ path: string; mimetype: string } | null> {
    for (const chatId of [...new Set(chatIds)]) {
      const media = await this.withChatLock(sessionId, chatId, async () => {
        if (!(await this.isAuthorized(sessionId, chatId))) return null;
        const snapshot = await this.snapshotRepository.findOne({
          where: { sessionId, chatId, waMessageId, expiresAt: MoreThan(new Date()), mediaPath: Not(IsNull()) },
          order: { version: 'DESC' },
        });
        return snapshot?.mediaPath && snapshot.mediaMimetype
          ? { path: snapshot.mediaPath, mimetype: snapshot.mediaMimetype }
          : null;
      });
      if (media) {
        return media;
      }
    }
    return null;
  }

  async retentionDays(sessionId: string, chatId: string): Promise<number | null> {
    const consent = await this.getConsent(sessionId, chatId);
    return this.isActive(consent) ? consent.retentionDays : null;
  }

  async purgeExpired(now = new Date()): Promise<number> {
    const result = await this.snapshotRepository.delete({ expiresAt: LessThanOrEqual(now) });
    return result.affected ?? 0;
  }

  private isActive(consent: ChatArchiveConsent | null): consent is ChatArchiveConsent {
    return Boolean(
      consent &&
      consent.revokedAt == null &&
      consent.participants?.length >= 2 &&
      consent.participants.every(
        item => item.participantId && item.evidence && Date.parse(item.consentedAt) <= Date.now(),
      ),
    );
  }

  private async withChatLock<T>(sessionId: string, chatId: string, action: () => Promise<T>): Promise<T> {
    const key = `${sessionId}\0${chatId}`;
    const previous = this.chatLocks.get(key) ?? Promise.resolve();
    let release!: () => void;
    const current = new Promise<void>(resolve => {
      release = resolve;
    });
    this.chatLocks.set(key, current);
    await previous;
    try {
      return await action();
    } finally {
      release();
      if (this.chatLocks.get(key) === current) this.chatLocks.delete(key);
    }
  }
}
