package com.rmyndharis.openwa.model;

import java.util.List;

/** Authorization for one exact session/chat scope; wildcard chat ids are not accepted. */
public record SetChatArchiveConsentRequest(
        String chatId, List<ParticipantArchiveConsentRequest> participants, Integer retentionDays) {}
