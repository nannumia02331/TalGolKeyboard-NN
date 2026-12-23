import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { shouldShowImeSetupWizard } from './imeSetupGate';

describe('shouldShowImeSetupWizard', () => {
  it('shows wizard on Android when IME is disabled even if saved flag was true', () => {
    assert.equal(
      shouldShowImeSetupWizard({
        nativeStatus: { enabled: false, selected: false },
        savedImeEnabled: true,
      }),
      true
    );
  });

  it('hides wizard on Android once IME is enabled or selected', () => {
    assert.equal(
      shouldShowImeSetupWizard({
        nativeStatus: { enabled: true, selected: false },
        savedImeEnabled: false,
      }),
      false
    );
    assert.equal(
      shouldShowImeSetupWizard({
        nativeStatus: { enabled: false, selected: true },
        savedImeEnabled: false,
      }),
      false
    );
  });

  it('shows wizard on web until Enable TalGol step is completed', () => {
    assert.equal(
      shouldShowImeSetupWizard({
        nativeStatus: null,
        savedImeEnabled: false,
      }),
      true
    );
    assert.equal(
      shouldShowImeSetupWizard({
        nativeStatus: null,
        savedImeEnabled: true,
      }),
      false
    );
  });
});
