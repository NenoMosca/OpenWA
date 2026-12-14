import { MigrationInterface, QueryRunner } from 'typeorm';

/** Exact-chat participant consent and a private finite-retention snapshot journal. */
export class AddAuthorizedChatArchive1792600000000 implements MigrationInterface {
  name = 'AddAuthorizedChatArchive1792600000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const isPostgres = queryRunner.dataSource.options.type === 'postgres';
    const timestamp = isPostgres ? 'TIMESTAMP' : 'datetime';
    // The entities use dateColumnType(): TEXT on SQLite and TIMESTAMP on PostgreSQL.
    const date = isPostgres ? 'TIMESTAMP' : 'text';
    const now = isPostgres ? 'now()' : "(datetime('now'))";
    if (!(await queryRunner.hasTable('chat_archive_consents'))) {
      await queryRunner.query(
        `CREATE TABLE "chat_archive_consents" (` +
          `"id" varchar NOT NULL, "sessionId" varchar NOT NULL, "chatId" varchar NOT NULL, ` +
          `"participants" text NOT NULL, "retentionDays" integer NOT NULL DEFAULT 30, ` +
          `"recordedByKeyId" varchar, "revokedAt" ${date}, ` +
          `"createdAt" ${timestamp} NOT NULL DEFAULT ${now}, "updatedAt" ${timestamp} NOT NULL DEFAULT ${now}, ` +
          `CONSTRAINT "PK_chat_archive_consents" PRIMARY KEY ("id"))`,
      );
      await queryRunner.query(
        `CREATE UNIQUE INDEX "UQ_chat_archive_consents_session_chat" ON "chat_archive_consents" ("sessionId", "chatId")`,
      );
    }
    if (!(await queryRunner.hasTable('authorized_message_snapshots'))) {
      await queryRunner.query(
        `CREATE TABLE "authorized_message_snapshots" (` +
          `"id" varchar NOT NULL, "sessionId" varchar NOT NULL, "chatId" varchar NOT NULL, ` +
          `"waMessageId" varchar NOT NULL, "version" integer NOT NULL, "kind" varchar NOT NULL, ` +
          `"body" text, "messageType" varchar NOT NULL, "mediaPath" varchar, "mediaMimetype" varchar, "metadata" text, ` +
          `"archivedAt" ${timestamp} NOT NULL DEFAULT ${now}, "expiresAt" ${date} NOT NULL, ` +
          `CONSTRAINT "PK_authorized_message_snapshots" PRIMARY KEY ("id"))`,
      );
      await queryRunner.query(
        `CREATE UNIQUE INDEX "UQ_authorized_message_snapshots_version" ON "authorized_message_snapshots" ` +
          `("sessionId", "chatId", "waMessageId", "version")`,
      );
      await queryRunner.query(
        `CREATE INDEX "IDX_authorized_message_snapshots_scope" ON "authorized_message_snapshots" ` +
          `("sessionId", "chatId", "waMessageId", "version")`,
      );
      await queryRunner.query(
        `CREATE INDEX "IDX_authorized_message_snapshots_expiry" ON "authorized_message_snapshots" ("expiresAt")`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_authorized_message_snapshots_expiry"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_authorized_message_snapshots_scope"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "UQ_authorized_message_snapshots_version"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "authorized_message_snapshots"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "UQ_chat_archive_consents_session_chat"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "chat_archive_consents"`);
  }
}
