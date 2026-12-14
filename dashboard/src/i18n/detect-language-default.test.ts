// With no saved choice or usable browser preference, first visit starts in Brazilian Portuguese.
import '../test-helpers/register-hooks.ts';
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import type { installJsdomGlobals as installJsdomGlobalsFn } from '../test-helpers/jsdom.ts';

type I18nModule = typeof import('./index.ts');
let i18n: I18nModule['default'];
let resolveSupportedLanguage: I18nModule['resolveSupportedLanguage'];

before(async () => {
  const { installJsdomGlobals } = (await import('../test-helpers/jsdom.ts')) as {
    installJsdomGlobals: typeof installJsdomGlobalsFn;
  };
  await installJsdomGlobals();
  Object.defineProperty(navigator, 'languages', { value: [], configurable: true });
  Object.defineProperty(navigator, 'language', { value: '', configurable: true });
  const module = (await import('./index.ts')) as I18nModule;
  i18n = module.default;
  resolveSupportedLanguage = module.resolveSupportedLanguage;
  await module.i18nReady;
});

test('an unconfigured first visit defaults to Brazilian Portuguese', () => {
  assert.equal(resolveSupportedLanguage(), 'pt-BR');
  assert.equal(i18n.resolvedLanguage, 'pt-BR');
  assert.equal(localStorage.getItem('openwa_language'), 'pt-BR');
  assert.equal(document.documentElement.lang, 'pt-BR');
});
