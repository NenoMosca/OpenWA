package com.rmyndharis.openwa.model;

/** Exact chat scope whose retained archive must be revoked and erased. */
public record RevokeChatArchiveConsentRequest(String chatId) {}
