import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsISO8601, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ParticipantArchiveConsentDto {
  @ApiProperty({ description: 'Exact WhatsApp participant ID (JID); wildcards are not accepted.' })
  @IsString()
  @MinLength(3)
  @MaxLength(128)
  participantId!: string;

  @ApiProperty({ description: 'Timestamp when the participant explicitly consented, in ISO 8601 format.' })
  @IsISO8601()
  consentedAt!: string;

  @ApiProperty({ description: 'Short description of the recorded consent evidence. Do not include message content.' })
  @IsString()
  @MinLength(8)
  @MaxLength(512)
  evidence!: string;
}

export class SetChatArchiveConsentDto {
  @ApiProperty({ description: 'Exact chat ID this authorization applies to.' })
  @IsString()
  @MinLength(3)
  @MaxLength(128)
  chatId!: string;

  @ApiProperty({ type: [ParticipantArchiveConsentDto], minItems: 2, maxItems: 1024 })
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(1024)
  @ValidateNested({ each: true })
  @Type(() => ParticipantArchiveConsentDto)
  participants!: ParticipantArchiveConsentDto[];

  @ApiProperty({ type: 'integer', required: false, minimum: 1, maximum: 365, default: 30, description: 'Finite local retention period in days.' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(365)
  retentionDays?: number;
}

export class RevokeChatArchiveConsentDto {
  @ApiProperty({ description: 'Exact chat ID whose retained anti-delete/edit archive will be revoked and erased.' })
  @IsString()
  @MinLength(3)
  @MaxLength(128)
  chatId!: string;
}
