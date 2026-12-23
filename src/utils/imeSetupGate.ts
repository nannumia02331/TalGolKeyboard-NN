export interface NativeImeStatusSnapshot {
  enabled: boolean;
  selected: boolean;
}

/**
 * Show the IME Setup Wizard on app open until "Enable TalGol in Android Setting" is enabled.
 * On Android, the live OS status always takes priority over saved flags (and over "Skip to Studio").
 */
export function shouldShowImeSetupWizard(params: {
  nativeStatus: NativeImeStatusSnapshot | null;
  savedImeEnabled: boolean;
}): boolean {
  if (params.nativeStatus !== null) {
    return !(params.nativeStatus.enabled || params.nativeStatus.selected);
  }
  return !params.savedImeEnabled;
}
