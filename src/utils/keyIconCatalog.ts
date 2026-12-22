export type KeyIconCategoryTab = 'static' | 'animated';

export interface StaticKeyIconItem {
  id: string;
  label: string;
  category: 'Core' | 'Edit' | 'Nav' | 'Panels' | 'System' | 'Utility' | 'FX';
  keywords: string[];
  roles?: string[];
}

export interface KeyIconAnimationPreset {
  id: string;
  label: string;
  className: string;
  desc: string;
}

export interface LottieKeyIconPreset {
  id: string;
  label: string;
  effect: string;
  keywords: string[];
  roles?: string[];
  json: string;
}

export interface KeyIconContext {
  role?: string;
  tapAction?: string;
  longPressAction?: string;
  label?: string;
  functionKeyId?: string;
}

export const KEY_ICON_COLOR_SWATCHES: Array<{ label: string; value: string }> = [
  { label: 'Default', value: '' },
  { label: 'White', value: '#FFFFFF' },
  { label: 'Slate', value: '#0F172A' },
  { label: 'Sky', value: '#0EA5E9' },
  { label: 'Cyan', value: '#06B6D4' },
  { label: 'Teal', value: '#14B8A6' },
  { label: 'Emerald', value: '#10B981' },
  { label: 'Amber', value: '#F59E0B' },
  { label: 'Orange', value: '#F97316' },
  { label: 'Rose', value: '#F43F5E' },
  { label: 'Pink', value: '#EC4899' },
  { label: 'Violet', value: '#8B5CF6' },
  { label: 'Indigo', value: '#6366F1' },
];

export const KEY_ICON_ANIMATION_PRESETS: KeyIconAnimationPreset[] = [
  { id: 'none', label: 'None', className: '', desc: 'No animation' },
  { id: 'pulse', label: 'Pulse', className: 'animate-talgol-ki-pulse', desc: 'Soft fade pulse' },
  { id: 'bounce', label: 'Bounce', className: 'animate-talgol-ki-bounce', desc: 'Playful bounce' },
  { id: 'float', label: 'Float', className: 'animate-talgol-ki-float', desc: 'Gentle float' },
  { id: 'spin', label: 'Spin', className: 'animate-talgol-ki-spin', desc: 'Smooth rotation' },
  { id: 'wiggle', label: 'Wiggle', className: 'animate-talgol-ki-wiggle', desc: 'Side tilt wiggle' },
  { id: 'heartbeat', label: 'Heartbeat', className: 'animate-talgol-ki-heartbeat', desc: 'Double beat pop' },
  { id: 'ping', label: 'Pop Scale', className: 'animate-talgol-ki-ping', desc: 'Rhythmic zoom' },
  { id: 'swing', label: 'Swing', className: 'animate-talgol-ki-swing', desc: 'Pendulum swing' },
  { id: 'jello', label: 'Jello', className: 'animate-talgol-ki-jello', desc: 'Elastic squish' },
  { id: 'breathe', label: 'Breathe', className: 'animate-talgol-ki-breathe', desc: 'Calm breathe' },
  { id: 'glow', label: 'Glow', className: 'animate-talgol-ki-glow', desc: 'Radiant glow' },
];

export function resolveKeyIconCategoryTab(iconFormat?: string): KeyIconCategoryTab {
  if (iconFormat === 'animated_svg' || iconFormat === 'lottie_json') {
    return 'animated';
  }
  return 'static';
}

export function getKeyIconAnimationClass(animId?: string): string {
  if (!animId || animId === 'none') return '';
  return KEY_ICON_ANIMATION_PRESETS.find((p) => p.id === animId)?.className ?? '';
}

export const STATIC_KEY_ICON_CATALOG: StaticKeyIconItem[] = [
  // Core
  { id: 'enter', label: 'Enter', category: 'Core', keywords: ['enter', 'return', 'newline', 'submit', 'ok', '↵'], roles: ['enter'] },
  { id: 'send', label: 'Send', category: 'Core', keywords: ['enter', 'send', 'submit', 'message'], roles: ['enter'] },
  { id: 'backspace', label: 'Backspace', category: 'Core', keywords: ['backspace', 'delete', 'erase', 'back', 'del', '⌫'], roles: ['backspace'] },
  { id: 'forward_delete', label: 'Fwd Delete', category: 'Core', keywords: ['forward delete', 'del', 'erase', 'backspace', '⌦'], roles: ['backspace'] },
  { id: 'shift', label: 'Shift', category: 'Core', keywords: ['shift', 'caps', 'upper', 'arrow up', '⇧'], roles: ['shift'] },
  { id: 'capslock', label: 'Caps Lock', category: 'Core', keywords: ['shift', 'caps', 'lock', 'upper'], roles: ['shift'] },
  { id: 'space', label: 'Space', category: 'Core', keywords: ['space', 'spacebar', 'blank', '␣'], roles: ['space'] },
  { id: 'tab', label: 'Tab', category: 'Core', keywords: ['tab', 'indent', 'next', '⇥'] },
  { id: 'show_num_row', label: 'Num Row', category: 'Core', keywords: ['num', 'number', '123', 'row', 'hash', 'show num row'] },
  { id: 'show_edit_row', label: 'Edit Row', category: 'Core', keywords: ['edit', 'row', 'tool', 'pen', 'show edit row'] },
  // Edit
  { id: 'undo', label: 'Undo', category: 'Edit', keywords: ['undo', 'revert', 'back', '↶'] },
  { id: 'redo', label: 'Redo', category: 'Edit', keywords: ['redo', 'repeat', 'forward', '↷'] },
  { id: 'cut', label: 'Cut', category: 'Edit', keywords: ['cut', 'scissors', '✂'] },
  { id: 'copy', label: 'Copy', category: 'Edit', keywords: ['copy', 'duplicate', 'clone'] },
  { id: 'copy_all', label: 'Copy All', category: 'Edit', keywords: ['copy', 'copy all', 'all'] },
  { id: 'paste', label: 'Paste', category: 'Edit', keywords: ['paste', 'clip', 'clipboard'] },
  { id: 'select_all', label: 'Select All', category: 'Edit', keywords: ['select', 'select all', 'all', 'check'] },
  { id: 'toggle_sel', label: 'Select', category: 'Edit', keywords: ['select', 'highlight', 'toggle selection'] },
  { id: 'clear', label: 'Clear', category: 'Edit', keywords: ['clear', 'eraser', 'wipe', 'delete'] },
  { id: 'delete_all', label: 'Delete All', category: 'Edit', keywords: ['delete', 'trash', 'all', 'bin', 'clear'] },
  { id: 'delete_line', label: 'Del Line', category: 'Edit', keywords: ['delete', 'line', 'remove'] },
  { id: 'delete_para', label: 'Del Para', category: 'Edit', keywords: ['delete', 'paragraph', 'para'] },
  // Nav
  { id: 'left', label: 'Left', category: 'Nav', keywords: ['left', 'cursor left', 'prev', '◀'] },
  { id: 'right', label: 'Right', category: 'Nav', keywords: ['right', 'cursor right', 'next', '▶'] },
  { id: 'up', label: 'Up', category: 'Nav', keywords: ['up', 'cursor up', '▲'] },
  { id: 'down', label: 'Down', category: 'Nav', keywords: ['down', 'cursor down', '▼'] },
  { id: 'word_left', label: 'Word Left', category: 'Nav', keywords: ['word', 'left', 'jump', '↞'] },
  { id: 'word_right', label: 'Word Right', category: 'Nav', keywords: ['word', 'right', 'jump', '↠'] },
  { id: 'home', label: 'Home', category: 'Nav', keywords: ['home', 'start', 'begin', 'line start', '⇤'] },
  { id: 'end', label: 'End', category: 'Nav', keywords: ['end', 'finish', 'line end', '⇥'] },
  { id: 'page_up', label: 'Page Up', category: 'Nav', keywords: ['page', 'up', 'scroll', 'pgup'] },
  { id: 'page_down', label: 'Page Down', category: 'Nav', keywords: ['page', 'down', 'scroll', 'pgdn'] },
  { id: 'doc_start', label: 'Doc Start', category: 'Nav', keywords: ['doc', 'top', 'document', 'start'] },
  { id: 'doc_end', label: 'Doc End', category: 'Nav', keywords: ['doc', 'bottom', 'document', 'end'] },
  // Panels
  { id: 'emoji', label: 'Emoji', category: 'Panels', keywords: ['emoji', 'smile', 'face', 'sticker', '😊'] },
  { id: 'voice', label: 'Voice Mic', category: 'Panels', keywords: ['voice', 'mic', 'speech', 'audio', '🎙'] },
  { id: 'mic_off', label: 'Mic Mute', category: 'Panels', keywords: ['voice', 'mic', 'mute', 'off'] },
  { id: 'clipboard', label: 'Clipboard', category: 'Panels', keywords: ['clipboard', 'clip', 'history', 'paste', '📋'] },
  { id: 'edit_pad', label: 'Edit Pad', category: 'Panels', keywords: ['edit', 'pad', 'pen', 'cursor', 'write'] },
  { id: 'calculator', label: 'Calculator', category: 'Panels', keywords: ['calc', 'calculator', 'math', 'number'] },
  { id: 'phone', label: 'Phone Pad', category: 'Panels', keywords: ['phone', 'dial', 'call'] },
  { id: 'numpad', label: 'Numpad', category: 'Panels', keywords: ['numpad', '123', 'number', 'digits'], roles: ['numpad'] },
  { id: 'symbol', label: 'Symbol', category: 'Panels', keywords: ['symbol', 'sym', '?123', 'punctuation'], roles: ['symbol'] },
  { id: 'theme', label: 'Theme', category: 'Panels', keywords: ['theme', 'palette', 'color', 'paint'] },
  { id: 'layout_picker', label: 'Layouts', category: 'Panels', keywords: ['layout', 'picker', 'grid', '⊞'] },
  { id: 'layout_switcher', label: 'Switcher', category: 'Panels', keywords: ['layout', 'switch', 'layers', '⇄'] },
  { id: 'shortcuts', label: 'Shortcuts', category: 'Panels', keywords: ['shortcut', 'macro', 'snippet', 'text', '⚡'] },
  // System
  { id: 'globe', label: 'Lang Globe', category: 'System', keywords: ['lang', 'language', 'globe', 'bn', 'en', '🌐'], roles: ['lang'] },
  { id: 'next_lang', label: 'Next Lang', category: 'System', keywords: ['lang', 'translate', 'switch', 'language'], roles: ['lang'] },
  { id: 'hide_kb', label: 'Hide KB', category: 'System', keywords: ['hide', 'close', 'collapse', 'minimize', 'down', '⌄'] },
  { id: 'ime_picker', label: 'IME Picker', category: 'System', keywords: ['ime', 'keyboard', 'picker', '⌨'] },
  { id: 'floating', label: 'Floating', category: 'System', keywords: ['float', 'floating', 'window'] },
  { id: 'one_handed', label: 'One-Hand', category: 'System', keywords: ['one', 'hand', 'handed', 'compact'] },
  { id: 'resize', label: 'Resize', category: 'System', keywords: ['resize', 'scale', 'size', 'expand'] },
  { id: 'settings', label: 'Settings', category: 'System', keywords: ['settings', 'gear', 'config', 'preferences', '⚙'] },
  // Utility
  { id: 'search', label: 'Search', category: 'Utility', keywords: ['search', 'find', 'magnify', 'enter'] },
  { id: 'check', label: 'Check', category: 'Utility', keywords: ['check', 'done', 'ok', 'confirm', 'enter'] },
  { id: 'close', label: 'Close', category: 'Utility', keywords: ['close', 'cancel', 'x', 'clear'] },
  { id: 'plus', label: 'Plus', category: 'Utility', keywords: ['plus', 'add', 'math', '+'] },
  { id: 'minus', label: 'Minus', category: 'Utility', keywords: ['minus', 'sub', 'math', '-'] },
  { id: 'lock', label: 'Lock', category: 'Utility', keywords: ['lock', 'secure', 'shift', 'caps'] },
  { id: 'unlock', label: 'Unlock', category: 'Utility', keywords: ['unlock', 'open'] },
  { id: 'refresh', label: 'Refresh', category: 'Utility', keywords: ['refresh', 'reload', 'sync', 'switch'] },
  { id: 'eye_off', label: 'Hide Text', category: 'Utility', keywords: ['hide', 'eye', 'mask', 'private'] },
  { id: 'bell', label: 'Sound', category: 'Utility', keywords: ['bell', 'sound', 'alert', 'audio'] },
  { id: 'moon', label: 'Dark Mode', category: 'Utility', keywords: ['moon', 'dark', 'night', 'theme'] },
  { id: 'sun', label: 'Light Mode', category: 'Utility', keywords: ['sun', 'light', 'day', 'theme'] },
  { id: 'sliders', label: 'Sliders', category: 'Utility', keywords: ['sliders', 'tune', 'settings', 'fx'] },
  { id: 'download', label: 'Export', category: 'Utility', keywords: ['download', 'save', 'export'] },
  { id: 'upload', label: 'Import', category: 'Utility', keywords: ['upload', 'load', 'import'] },
  { id: 'link', label: 'Link', category: 'Utility', keywords: ['link', 'url', 'web', '.com'] },
  { id: 'mail', label: 'Email', category: 'Utility', keywords: ['mail', 'email', '@'] },
  { id: 'music', label: 'Music', category: 'Utility', keywords: ['music', 'audio', 'note'] },
  { id: 'command', label: 'Command', category: 'Utility', keywords: ['command', 'cmd', 'macro', 'key'] },
  { id: 'type', label: 'Font', category: 'Utility', keywords: ['font', 'text', 'type', 'a'] },
  { id: 'pin', label: 'Pin', category: 'Utility', keywords: ['pin', 'sticky', 'location'] },
  { id: 'bookmark', label: 'Bookmark', category: 'Utility', keywords: ['bookmark', 'save', 'favorite'] },
  { id: 'shield', label: 'Shield', category: 'Utility', keywords: ['shield', 'safe', 'guard'] },
  { id: 'camera', label: 'Camera', category: 'Utility', keywords: ['camera', 'photo', 'image'] },
  { id: 'file_text', label: 'Document', category: 'Utility', keywords: ['file', 'doc', 'text', 'note'] },
  { id: 'code', label: 'Code', category: 'Utility', keywords: ['code', 'dev', 'bracket', 'symbol'] },
  // FX
  { id: 'sparkle', label: 'Sparkle', category: 'FX', keywords: ['sparkle', 'ai', 'magic', 'star', '✦'] },
  { id: 'star', label: 'Star', category: 'FX', keywords: ['star', 'favorite', 'rank', '★'] },
  { id: 'heart', label: 'Heart', category: 'FX', keywords: ['heart', 'love', 'like', '❤'] },
  { id: 'crown', label: 'Crown', category: 'FX', keywords: ['crown', 'pro', 'king', 'royal'] },
  { id: 'rocket', label: 'Rocket', category: 'FX', keywords: ['rocket', 'fast', 'boost', 'enter', 'send'] },
  { id: 'zap', label: 'Zap Bolt', category: 'FX', keywords: ['bolt', 'zap', 'flash', 'fast', 'shortcut', 'macro'] },
];

const makeLottie = (
  nm: string,
  talgolEffect: string,
  c: string,
  c2: string
): string =>
  JSON.stringify({
    v: '5.7.4',
    nm,
    fr: 30,
    op: 60,
    talgolEffect,
    layers: [{ ty: 4, nm: 'Primary', c, c2 }],
  });

export const LOTTIE_KEY_ICON_PRESETS: LottieKeyIconPreset[] = [
  {
    id: 'lottie_enter_bounce',
    label: 'Enter Pulse',
    effect: 'enter_bounce',
    keywords: ['enter', 'return', 'submit', 'ok', 'send'],
    roles: ['enter'],
    json: makeLottie('EnterBounce', 'enter_bounce', '#10B981', '#34D399'),
  },
  {
    id: 'lottie_backspace_sweep',
    label: 'Delete Sweep',
    effect: 'backspace_sweep',
    keywords: ['backspace', 'delete', 'clear', 'erase'],
    roles: ['backspace'],
    json: makeLottie('BackspaceSweep', 'backspace_sweep', '#F43F5E', '#FB7185'),
  },
  {
    id: 'lottie_shift_rise',
    label: 'Shift Glow',
    effect: 'shift_rise',
    keywords: ['shift', 'caps', 'up', 'upper'],
    roles: ['shift'],
    json: makeLottie('ShiftRise', 'shift_rise', '#6366F1', '#818CF8'),
  },
  {
    id: 'lottie_space_glow',
    label: 'Space Beam',
    effect: 'space_glow',
    keywords: ['space', 'spacebar', 'blank'],
    roles: ['space'],
    json: makeLottie('SpaceGlow', 'space_glow', '#0EA5E9', '#38BDF8'),
  },
  {
    id: 'lottie_globe_orbit',
    label: 'Lang Globe',
    effect: 'globe_orbit',
    keywords: ['lang', 'globe', 'language', 'translate', 'next lang'],
    roles: ['lang'],
    json: makeLottie('GlobeOrbit', 'globe_orbit', '#06B6D4', '#10B981'),
  },
  {
    id: 'lottie_voice_bars',
    label: 'Voice EQ',
    effect: 'wave_bars',
    keywords: ['voice', 'mic', 'audio', 'speech'],
    json: makeLottie('WaveEQ', 'wave_bars', '#34D399', '#14B8A6'),
  },
  {
    id: 'lottie_emoji_wink',
    label: 'Emoji Pop',
    effect: 'emoji_wink',
    keywords: ['emoji', 'smile', 'face', 'sticker'],
    json: makeLottie('EmojiWink', 'emoji_wink', '#F59E0B', '#FDE047'),
  },
  {
    id: 'lottie_clipboard_check',
    label: 'Clip Tick',
    effect: 'clipboard_check',
    keywords: ['clipboard', 'paste', 'copy', 'select'],
    json: makeLottie('ClipboardCheck', 'clipboard_check', '#6366F1', '#38BDF8'),
  },
  {
    id: 'lottie_undo_arc',
    label: 'Undo Spin',
    effect: 'undo_arc',
    keywords: ['undo', 'revert', 'back'],
    json: makeLottie('UndoArc', 'undo_arc', '#F59E0B', '#EA580C'),
  },
  {
    id: 'lottie_redo_arc',
    label: 'Redo Spin',
    effect: 'redo_arc',
    keywords: ['redo', 'repeat', 'forward'],
    json: makeLottie('RedoArc', 'redo_arc', '#FB923C', '#E11D48'),
  },
  {
    id: 'lottie_settings_gear',
    label: 'Spin Gear',
    effect: 'settings_gear',
    keywords: ['settings', 'gear', 'config', 'resize'],
    json: makeLottie('SettingsGear', 'settings_gear', '#0EA5E9', '#64748B'),
  },
  {
    id: 'lottie_search_scan',
    label: 'Search Scan',
    effect: 'search_scan',
    keywords: ['search', 'find', 'enter', 'ime'],
    json: makeLottie('SearchScan', 'search_scan', '#3B82F6', '#06B6D4'),
  },
  {
    id: 'lottie_bolt_flash',
    label: 'Flash Bolt',
    effect: 'bolt_flash',
    keywords: ['shortcut', 'macro', 'fast', 'bolt', 'zap'],
    json: makeLottie('BoltFlash', 'bolt_flash', '#FBBF24', '#F97316'),
  },
  {
    id: 'lottie_heart_beat',
    label: 'Heart Beat',
    effect: 'heart_beat',
    keywords: ['heart', 'love', 'emoji', 'like'],
    json: makeLottie('HeartBeat', 'heart_beat', '#EC4899', '#F43F5E'),
  },
  {
    id: 'lottie_sparkle_burst',
    label: 'AI Sparkle',
    effect: 'sparkle_burst',
    keywords: ['sparkle', 'ai', 'magic', 'star', 'symbol'],
    roles: ['symbol'],
    json: makeLottie('SparkleBurst', 'sparkle_burst', '#A855F7', '#22D3EE'),
  },
  {
    id: 'lottie_pulse_orb',
    label: 'Pulse Orb',
    effect: 'pulse_orb',
    keywords: ['pulse', 'orb', 'dot', 'numpad'],
    roles: ['numpad'],
    json: makeLottie('PulseOrb', 'pulse_orb', '#22D3EE', '#38BDF8'),
  },
  {
    id: 'lottie_spark_star',
    label: 'Starburst',
    effect: 'star_spin',
    keywords: ['star', 'spin', 'favorite'],
    json: makeLottie('NeonStar', 'star_spin', '#FBBF24', '#F43F5E'),
  },
  {
    id: 'lottie_orbit_ring',
    label: 'Orbit Ring',
    effect: 'orbit_ring',
    keywords: ['orbit', 'ring', 'load', 'switch', 'layout'],
    json: makeLottie('OrbitRing', 'orbit_ring', '#A78BFA', '#EC4899'),
  },
  {
    id: 'lottie_liquid_wave',
    label: 'Liquid Wave',
    effect: 'liquid_wave',
    keywords: ['wave', 'liquid', 'water', 'space'],
    roles: ['space'],
    json: makeLottie('LiquidWave', 'liquid_wave', '#06B6D4', '#3B82F6'),
  },
  {
    id: 'lottie_prism_diamond',
    label: 'Prism Gem',
    effect: 'prism_diamond',
    keywords: ['diamond', 'gem', 'prism', 'theme'],
    json: makeLottie('PrismDiamond', 'prism_diamond', '#F472B6', '#8B5CF6'),
  },
  {
    id: 'lottie_lock_pulse',
    label: 'Lock Shield',
    effect: 'lock_pulse',
    keywords: ['lock', 'caps', 'shield', 'secure'],
    roles: ['shift'],
    json: makeLottie('LockPulse', 'lock_pulse', '#14B8A6', '#0284C7'),
  },
];

function scoreIconMatch(
  item: { id: string; keywords: string[]; roles?: string[] },
  ctx: KeyIconContext
): number {
  let score = 0;
  const role = (ctx.role || '').toLowerCase();
  const tap = (ctx.tapAction || '').toLowerCase();
  const lp = (ctx.longPressAction || '').toLowerCase();
  const label = (ctx.label || '').toLowerCase();
  const fnId = (ctx.functionKeyId || '').toLowerCase();

  if (role && role !== 'char' && item.roles?.includes(role)) {
    score += 10;
  }
  if (fnId && (item.id === fnId || fnId.includes(item.id) || item.id.includes(fnId))) {
    score += 8;
  }
  for (const kw of item.keywords) {
    const k = kw.toLowerCase();
    if (!k) continue;
    if (tap && tap !== 'none' && (tap === k || tap.includes(k))) score += 6;
    if (label && (label === k || (k.length >= 2 && label.includes(k)))) score += 4;
    if (lp && lp !== 'none' && (lp === k || lp.includes(k))) score += 2;
  }
  return score;
}

export function getRecommendedStaticIconsForKey(
  ctx: KeyIconContext
): Array<StaticKeyIconItem & { recommended: boolean }> {
  const scored = STATIC_KEY_ICON_CATALOG.map((item, idx) => ({
    item,
    idx,
    score: scoreIconMatch(item, ctx),
  }));
  scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.idx - b.idx));
  return scored.map((entry) => ({
    ...entry.item,
    recommended: entry.score > 0,
  }));
}

export function getRecommendedLottieIconsForKey(
  ctx: KeyIconContext
): Array<LottieKeyIconPreset & { recommended: boolean }> {
  const scored = LOTTIE_KEY_ICON_PRESETS.map((item, idx) => ({
    item,
    idx,
    score: scoreIconMatch(item, ctx),
  }));
  scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.idx - b.idx));
  return scored.map((entry) => ({
    ...entry.item,
    recommended: entry.score > 0,
  }));
}
