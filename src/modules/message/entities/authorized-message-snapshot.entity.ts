import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { dateColumnType, jsonColumnType } from '../../../common/utils/column-types';
import { DateTransformer } from '../../../common/transformers/date.transformer';

export type AuthorizedSnapshotKind = 'edit' | 'revoke';

/** Private, session/chat scoped history kept only while an exact chat consent record is active. */
@Entity('authorized_message_snapshots')
@Index('IDX_authorized_message_snapshots_scope', ['sessionId', 'chatId', 'waMessageId', 'version'])
@Index('IDX_authorized_message_snapshots_expiry', ['expiresAt'])
@Index('UQ_authorized_message_snapshots_version', ['sessionId', 'chatId', 'waMessageId', 'version'], { unique: true })
export class AuthorizedMessageSnapshot {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  sessionId!: string;

  @Column()
  chatId!: string;

  @Column()
  waMessageId!: string;

  @Column()
  version!: number;

  @Column({ type: 'varchar' })
  kind!: AuthorizedSnapshotKind;

  @Column({ type: 'text', nullable: true })
  body!: string | null;

  @Column()
  messageType!: string;

  /** Only an already archived media file is referenced; inline bytes are never copied into this journal. */
  @Column({ type: 'varchar', nullable: true })
  mediaPath!: string | null;

  @Column({ type: 'varchar', nullable: true })
  mediaMimetype!: string | null;

  @Column({ type: jsonColumnType(), nullable: true })
  metadata!: Record<string, unknown> | null;

  @CreateDateColumn()
  archivedAt!: Date;

  @Column({ type: dateColumnType(), transformer: DateTransformer })
  expiresAt!: Date;
}
