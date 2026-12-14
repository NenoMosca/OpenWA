package com.rmyndharis.openwa.model;

import java.util.List;

/** Stored operator attestation for an exact session/chat archive scope. */
public record ChatArchiveConsentRecord(
        String id, String sessionId, String chatId, List<ParticipantArchiveConsentRequest> participants,
        int retentionDays, String recordedByKeyId, String revokedAt, String createdAt, String updatedAt) {}
