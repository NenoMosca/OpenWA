import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { dateColumnType, jsonColumnType } from '../../../common/utils/column-types';
import { DateTransformer } from '../../../common/transformers/date.transformer';

export interface ParticipantArchiveConsent {
  participantId: string;
  consentedAt: string;
  evidence: string;
}

/** Exact session/chat authorization record. There is deliberately no wildcard scope. */
@Entity('chat_archive_consents')
@Index('UQ_chat_archive_consents_session_chat', ['sessionId', 'chatId'], { unique: true })
export class ChatArchiveConsent {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  sessionId!: string;

  @Column()
  chatId!: string;

  /** Individually documented participant approvals; an absent or empty list never authorizes archiving. */
  @Column({ type: jsonColumnType() })
  participants!: ParticipantArchiveConsent[];

  @Column({ default: 30 })
  retentionDays!: number;

  /** API key that recorded the owner's attestation; null for environment-key authentication. */
  @Column({ type: 'varchar', nullable: true })
  recordedByKeyId!: string | null;

  @Column({ type: dateColumnType(), nullable: true, transformer: DateTransformer })
  revokedAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
