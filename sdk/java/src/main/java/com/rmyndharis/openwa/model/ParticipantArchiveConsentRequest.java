package com.rmyndharis.openwa.model;

/** One participant's operator-recorded consent attestation. */
public record ParticipantArchiveConsentRequest(String participantId, String consentedAt, String evidence) {}
