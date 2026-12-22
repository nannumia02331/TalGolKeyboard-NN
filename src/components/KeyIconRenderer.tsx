import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpToLine,
  ArrowDownToLine,
  Bell,
  Bookmark,
  Calculator,
  Camera,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ChevronsLeft,
  ChevronsRight,
  Clipboard,
  Code2,
  Command,
  Copy,
  CornerDownLeft,
  Crown,
  Delete,
  Download,
  Eraser,
  EyeOff,
  FileText,
  Globe,
  Hash,
  Heart,
  Highlighter,
  Home,
  Keyboard,
  Languages,
  Layers,
  LayoutGrid,
  Link2,
  Lock,
  Mail,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Minus,
  Moon,
  MoveHorizontal,
  Music,
  Palette,
  PenLine,
  Phone,
  Pin,
  Plus,
  Redo2,
  RefreshCw,
  Rocket,
  Scissors,
  Search,
  Send,
  Settings,
  Shield,
  SlidersHorizontal,
  Smile,
  Space,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import { KeyIconFormat, KeyImageScaleType } from '../types/keyboard';
import {
  getKeyIconAnimationClass,
  LOTTIE_KEY_ICON_PRESETS,
  STATIC_KEY_ICON_CATALOG,
} from '../utils/keyIconCatalog';
import { getKeyImageObjectStyle } from '../utils/keyImageScale';

export interface CuratedKeyIconOption {
  id: string;
  label: string;
  category: string;
}

export const CURATED_KEY_ICON_PRESETS: CuratedKeyIconOption[] = STATIC_KEY_ICON_CATALOG.map(
  (item) => ({ id: item.id, label: item.label, category: item.category })
);

export interface FormatIconStylePreset {
  id: string;
  label: string;
  from: string;
  to: string;
  textColor?: string;
  border?: string;
  effect?: string;
}

export const SVG_ICON_STYLE_PRESETS: FormatIconStylePreset[] = [
  { id: 'svg_minimal', label: 'Minimal Line', from: 'transparent', to: 'transparent', textColor: 'currentColor' },
  { id: 'svg_liquid_glass', label: 'Liquid Glass', from: 'rgba(255,255,255,0.48)', to: 'rgba(186,230,253,0.34)', textColor: '#0f172a', border: 'rgba(255,255,255,0.85)' },
  { id: 'svg_neon_duotone', label: 'Neon Duotone', from: '#0f172a', to: '#164e63', textColor: '#22d3ee', border: '#22d3ee' },
  { id: 'svg_jewel_orb', label: 'Jewel Blue Orb', from: '#3b82f6', to: '#1d4ed8', textColor: '#ffffff', border: 'rgba(255,255,255,0.75)' },
  { id: 'svg_emerald_3d', label: 'Emerald Gloss', from: '#10b981', to: '#047857', textColor: '#ffffff', border: 'rgba(167,243,208,0.8)' },
  { id: 'svg_sunset_candy', label: 'Sunset Candy', from: '#f97316', to: '#ec4899', textColor: '#ffffff', border: 'rgba(255,255,255,0.7)' },
  { id: 'svg_cyber_frame', label: 'Cyber Prism', from: '#312e81', to: '#581c87', textColor: '#e879f9', border: '#a855f7' },
  { id: 'svg_amber_gold', label: 'Amber Gold 3D', from: '#fbbf24', to: '#d97706', textColor: '#1e1b4b', border: '#fef3c7' },
  { id: 'svg_crimson_ruby', label: 'Ruby Shine', from: '#ef4444', to: '#be123c', textColor: '#ffffff', border: '#fecdd3' },
  { id: 'svg_frosted_ink', label: 'Frosted Slate', from: 'rgba(241,245,249,0.85)', to: 'rgba(203,213,225,0.75)', textColor: '#0f172a', border: '#94a3b8' },
];

export const PNG_ICON_STYLE_PRESETS: FormatIconStylePreset[] = [
  { id: 'png_sky_glass', label: 'Sky Glass', from: '#38bdf8', to: '#2563eb' },
  { id: 'png_emerald_orb', label: 'Emerald Orb', from: '#34d399', to: '#059669' },
  { id: 'png_sunset_gem', label: 'Sunset Gem', from: '#fb923c', to: '#db2777' },
  { id: 'png_obsidian_gold', label: 'Obsidian Gold', from: '#1e293b', to: '#0f172a', border: '#fbbf24' },
  { id: 'png_rose_candy', label: 'Rose Candy', from: '#f472b6', to: '#9333ea' },
  { id: 'png_cyber_aqua', label: 'Cyber Aqua', from: '#06b6d4', to: '#4f46e5' },
  { id: 'png_royal_indigo', label: 'Royal Indigo', from: '#6366f1', to: '#312e81' },
  { id: 'png_frost_crystal', label: 'Frost Crystal', from: '#e0f2fe', to: '#93c5fd', textColor: '#0f172a' },
  { id: 'png_amber_3d', label: 'Amber 3D', from: '#fbbf24', to: '#ea580c' },
  { id: 'png_mint_pearl', label: 'Mint Pearl', from: '#5eead4', to: '#0d9488' },
];

export const WEBP_ICON_STYLE_PRESETS: FormatIconStylePreset[] = [
  { id: 'webp_aqua_3d', label: 'Aqua 3D', from: '#22d3ee', to: '#0284c7' },
  { id: 'webp_prism_pill', label: 'Prism Pill', from: '#c084fc', to: '#ec4899' },
  { id: 'webp_velvet_ruby', label: 'Velvet Ruby', from: '#f43f5e', to: '#9f1239' },
  { id: 'webp_neon_lime', label: 'Neon Lime', from: '#a3e635', to: '#15803d', textColor: '#052e16' },
  { id: 'webp_holo_silver', label: 'Holo Silver', from: '#f8fafc', to: '#cbd5e1', textColor: '#0f172a' },
  { id: 'webp_gold_badge', label: 'Gold Badge', from: '#fde047', to: '#ca8a04', textColor: '#422006' },
  { id: 'webp_deep_cobalt', label: 'Deep Cobalt', from: '#3b82f6', to: '#1e1b4b' },
  { id: 'webp_peach_glass', label: 'Peach Glass', from: '#fda4af', to: '#fb7185' },
  { id: 'webp_cyber_violet', label: 'Cyber Violet', from: '#8b5cf6', to: '#4c1d95' },
  { id: 'webp_aurora_teal', label: 'Aurora Teal', from: '#2dd4bf', to: '#0369a1' },
];

export const ANIMATED_SVG_STYLE_PRESETS: FormatIconStylePreset[] = [
  { id: 'anim_pulse_halo', label: 'Pulse Halo', from: '#22d3ee', to: '#0284c7', effect: 'animate-talgol-ki-pulse' },
  { id: 'anim_float_levitate', label: 'Float Levitate', from: '#a78bfa', to: '#6366f1', effect: 'animate-talgol-ki-float' },
  { id: 'anim_neon_breathe', label: 'Neon Breathe', from: '#14b8a6', to: '#0f766e', effect: 'animate-talgol-ki-breathe' },
  { id: 'anim_spin_shimmer', label: 'Shimmer Spin', from: '#f59e0b', to: '#ea580c', effect: 'animate-talgol-ki-spin' },
  { id: 'anim_bounce_tactile', label: 'Tactile Pop', from: '#ec4899', to: '#be185d', effect: 'animate-talgol-ki-bounce' },
  { id: 'anim_liquid_shine', label: 'Liquid Shine', from: '#38bdf8', to: '#818cf8', effect: 'animate-talgol-ki-glow' },
  { id: 'anim_cyber_glitch', label: 'Cyber Flicker', from: '#0f172a', to: '#312e81', textColor: '#22d3ee', effect: 'animate-talgol-ki-wiggle' },
  { id: 'anim_orbit_ring', label: 'Orbit Halo', from: '#34d399', to: '#059669', effect: 'animate-talgol-ki-swing' },
  { id: 'anim_rainbow_prism', label: 'Rainbow Prism', from: '#f43f5e', to: '#8b5cf6', effect: 'animate-talgol-ki-jello' },
  { id: 'anim_heartbeat_pop', label: 'Heartbeat Glow', from: '#ef4444', to: '#dc2626', effect: 'animate-talgol-ki-heartbeat' },
];

export const BUILTIN_LOTTIE_ICON_PRESETS = LOTTIE_KEY_ICON_PRESETS.map((lt) => ({
  id: lt.id,
  label: lt.label,
  json: lt.json,
}));

const GLYPH_MAP: Record<string, string> = {
  enter: '↵',
  send: '➤',
  backspace: '⌫',
  forward_delete: '⌦',
  shift: '⇧',
  capslock: '⇪',
  space: '␣',
  tab: '⇥',
  show_num_row: '123',
  show_edit_row: '✎',
  globe: '🌐',
  next_lang: 'অA',
  hide_kb: '⌄',
  undo: '↶',
  redo: '↷',
  cut: '✂',
  copy: '❐',
  copy_all: '⧉',
  paste: '📋',
  select_all: '▣',
  toggle_sel: '◈',
  clear: '⌫',
  delete_all: '🗑',
  left: '◀',
  right: '▶',
  up: '▲',
  down: '▼',
  home: '⇤',
  end: '⇥',
  word_left: '↞',
  word_right: '↠',
  emoji: '☺',
  voice: '🎙',
  clipboard: '📋',
  edit_pad: '✎',
  calculator: '🧮',
  theme: '🎨',
  layout_picker: '⊞',
  layout_switcher: '⇄',
  shortcuts: '⚡',
  floating: '❐',
  one_handed: '◧',
  resize: '⤢',
  ime_picker: '⌨',
  settings: '⚙',
  sparkle: '✦',
};

export function generateStylizedPngOrWebpDataUrl(
  iconName: string,
  format: 'png' | 'webp',
  accentOrStyleId = '#22d3ee'
): string {
  if (typeof document === 'undefined') return '';
  const presets = format === 'webp' ? WEBP_ICON_STYLE_PRESETS : PNG_ICON_STYLE_PRESETS;
  const preset = presets.find((p) => p.id === accentOrStyleId);
  const fromColor = preset?.from || accentOrStyleId || '#22d3ee';
  const toColor = preset?.to || '#6366f1';
  const textColor = preset?.textColor || '#ffffff';
  const borderColor = preset?.border || 'rgba(255,255,255,0.75)';

  const canvas = document.createElement('canvas');
  canvas.width = 72;
  canvas.height = 72;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const grad = ctx.createLinearGradient(0, 0, 72, 72);
  grad.addColorStop(0, fromColor);
  grad.addColorStop(1, toColor);

  ctx.clearRect(0, 0, 72, 72);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(6, 6, 60, 60, 18);
  ctx.fill();

  const shine = ctx.createLinearGradient(0, 6, 0, 36);
  shine.addColorStop(0, 'rgba(255,255,255,0.52)');
  shine.addColorStop(1, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = shine;
  ctx.beginPath();
  ctx.roundRect(10, 9, 52, 26, 13);
  ctx.fill();

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(6, 6, 60, 60, 18);
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(GLYPH_MAP[iconName] || '✦', 36, 38);
  return canvas.toDataURL(format === 'webp' ? 'image/webp' : 'image/png');
}

function renderCuratedLucideIcon(
  iconName: string,
  className: string,
  animated: boolean
): React.ReactNode {
  const animCls = animated ? 'drop-shadow-[0_0_5px_rgba(56,189,248,0.5)]' : '';
  const merged = `${className} ${animCls}`.trim();
  switch (iconName) {
    case 'enter':
      return <CornerDownLeft className={merged} />;
    case 'send':
      return <Send className={merged} />;
    case 'backspace':
      return <Delete className={merged} />;
    case 'forward_delete':
      return <Eraser className={merged} />;
    case 'shift':
      return <ArrowUp className={merged} />;
    case 'capslock':
    case 'lock':
      return <Lock className={merged} />;
    case 'unlock':
      return <Unlock className={merged} />;
    case 'space':
      return <Space className={merged} />;
    case 'tab':
      return <MoveHorizontal className={merged} />;
    case 'show_num_row':
    case 'numpad':
      return <Hash className={merged} />;
    case 'show_edit_row':
    case 'edit_pad':
      return <PenLine className={merged} />;
    case 'symbol':
      return <Code2 className={merged} />;
    case 'globe':
      return <Globe className={merged} />;
    case 'next_lang':
      return <Languages className={merged} />;
    case 'hide_kb':
      return <Minimize2 className={merged} />;
    case 'ime_picker':
      return <Keyboard className={merged} />;
    case 'undo':
      return <Undo2 className={merged} />;
    case 'redo':
      return <Redo2 className={merged} />;
    case 'cut':
      return <Scissors className={merged} />;
    case 'copy':
    case 'copy_all':
      return <Copy className={merged} />;
    case 'paste':
    case 'clipboard':
      return <Clipboard className={merged} />;
    case 'select_all':
      return <CheckSquare className={merged} />;
    case 'toggle_sel':
      return <Highlighter className={merged} />;
    case 'clear':
    case 'delete_all':
    case 'delete_line':
    case 'delete_para':
      return <Trash2 className={merged} />;
    case 'left':
      return <ArrowLeft className={merged} />;
    case 'right':
      return <ArrowRight className={merged} />;
    case 'word_left':
      return <ChevronsLeft className={merged} />;
    case 'word_right':
      return <ChevronsRight className={merged} />;
    case 'up':
      return <ArrowUp className={merged} />;
    case 'down':
      return <ArrowDown className={merged} />;
    case 'page_up':
      return <ChevronUp className={merged} />;
    case 'page_down':
      return <ChevronDown className={merged} />;
    case 'doc_start':
      return <ArrowUpToLine className={merged} />;
    case 'doc_end':
      return <ArrowDownToLine className={merged} />;
    case 'home':
      return <Home className={merged} />;
    case 'end':
      return <ArrowRight className={merged} />;
    case 'emoji':
      return <Smile className={merged} />;
    case 'voice':
      return <Mic className={merged} />;
    case 'mic_off':
      return <MicOff className={merged} />;
    case 'calculator':
      return <Calculator className={merged} />;
    case 'phone':
      return <Phone className={merged} />;
    case 'theme':
      return <Palette className={merged} />;
    case 'layout_picker':
      return <LayoutGrid className={merged} />;
    case 'layout_switcher':
      return <Layers className={merged} />;
    case 'shortcuts':
    case 'zap':
    case 'floating':
      return <Zap className={merged} />;
    case 'one_handed':
      return <MoveHorizontal className={merged} />;
    case 'resize':
      return <Maximize2 className={merged} />;
    case 'settings':
      return <Settings className={merged} />;
    case 'search':
      return <Search className={merged} />;
    case 'check':
      return <Check className={merged} />;
    case 'close':
      return <X className={merged} />;
    case 'plus':
      return <Plus className={merged} />;
    case 'minus':
      return <Minus className={merged} />;
    case 'refresh':
      return <RefreshCw className={merged} />;
    case 'eye_off':
      return <EyeOff className={merged} />;
    case 'bell':
      return <Bell className={merged} />;
    case 'moon':
      return <Moon className={merged} />;
    case 'sun':
      return <Sun className={merged} />;
    case 'sliders':
      return <SlidersHorizontal className={merged} />;
    case 'download':
      return <Download className={merged} />;
    case 'upload':
      return <Upload className={merged} />;
    case 'link':
      return <Link2 className={merged} />;
    case 'mail':
      return <Mail className={merged} />;
    case 'music':
      return <Music className={merged} />;
    case 'command':
      return <Command className={merged} />;
    case 'type':
      return <Type className={merged} />;
    case 'pin':
      return <Pin className={merged} />;
    case 'bookmark':
      return <Bookmark className={merged} />;
    case 'shield':
      return <Shield className={merged} />;
    case 'camera':
      return <Camera className={merged} />;
    case 'file_text':
      return <FileText className={merged} />;
    case 'code':
      return <Code2 className={merged} />;
    case 'star':
      return <Star className={merged} />;
    case 'heart':
      return <Heart className={merged} />;
    case 'crown':
      return <Crown className={merged} />;
    case 'rocket':
      return <Rocket className={merged} />;
    case 'sparkle':
    default:
      return <Sparkles className={merged} />;
  }
}

function renderLottieJsonPreview(iconData: string, className: string): React.ReactNode {
  let effect = 'pulse_orb';
  let color1 = '#22d3ee';
  let color2 = '#6366f1';
  let title = '';
  try {
    const parsed = JSON.parse(iconData);
    if (parsed?.talgolEffect) effect = String(parsed.talgolEffect);
    if (parsed?.nm) title = String(parsed.nm);
    if (Array.isArray(parsed?.layers) && parsed.layers[0]) {
      if (parsed.layers[0].c) color1 = String(parsed.layers[0].c);
      if (parsed.layers[0].c2) color2 = String(parsed.layers[0].c2);
    }
  } catch {
    // fallback animated badge
  }

  switch (effect) {
    case 'enter_bounce':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Enter'}>
          <path d="M19 6v6a3 3 0 0 1-3 3H6.5" fill="none" stroke={color1} strokeWidth="2.4" strokeLinecap="round" />
          <path d="m10 11-4 4 4 4" fill="none" stroke={color2} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <animateTransform attributeName="transform" type="translate" values="0 0;-2 0;0 0" dur="0.9s" repeatCount="indefinite" />
          </path>
        </svg>
      );
    case 'backspace_sweep':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Backspace'}>
          <path d="M9.5 6H20a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 18H9.5L4 12l5.5-6Z" fill={color1} fillOpacity="0.22" stroke={color1} strokeWidth="1.9">
            <animateTransform attributeName="transform" type="translate" values="0 0;-1.8 0;0 0" dur="0.85s" repeatCount="indefinite" />
          </path>
          <path d="m12.5 9.5 5 5m0-5-5 5" stroke={color2} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'shift_rise':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Shift'}>
          <path d="M12 4 4.5 12.5H9V19h6v-6.5h4.5L12 4Z" fill={color1} fillOpacity="0.28" stroke={color2} strokeWidth="1.9" strokeLinejoin="round">
            <animateTransform attributeName="transform" type="translate" values="1 0;0 0;0 -2.2;0 0" dur="1.1s" repeatCount="indefinite" />
          </path>
        </svg>
      );
    case 'space_glow':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Space'}>
          <path d="M3 13v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3" fill="none" stroke={color1} strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="12" cy="11" r="2.2" fill={color2}>
            <animate attributeName="cx" values="6;18;6" dur="1.6s" repeatCount="indefinite" />
          </circle>
        </svg>
      );
    case 'globe_orbit':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Globe'}>
          <circle cx="12" cy="12" r="8.5" fill="none" stroke={color1} strokeWidth="1.8" />
          <ellipse cx="12" cy="12" rx="3.8" ry="8.5" fill="none" stroke={color2} strokeWidth="1.5">
            <animate attributeName="rx" values="3.8;7.5;1.2;3.8" dur="2.6s" repeatCount="indefinite" />
          </ellipse>
          <path d="M3.5 12h17" stroke={color1} strokeWidth="1.5" />
        </svg>
      );
    case 'wave_bars':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie EQ'}>
          <rect x="3" y="8" width="3" height="8" rx="1.5" fill={color1}>
            <animate attributeName="height" values="6;16;6" dur="0.9s" repeatCount="indefinite" />
            <animate attributeName="y" values="9;4;9" dur="0.9s" repeatCount="indefinite" />
          </rect>
          <rect x="10.5" y="5" width="3" height="14" rx="1.5" fill={color2}>
            <animate attributeName="height" values="14;6;14" dur="0.9s" repeatCount="indefinite" />
            <animate attributeName="y" values="5;9;5" dur="0.9s" repeatCount="indefinite" />
          </rect>
          <rect x="18" y="8" width="3" height="8" rx="1.5" fill={color1}>
            <animate attributeName="height" values="6;16;6" dur="0.9s" begin="0.3s" repeatCount="indefinite" />
            <animate attributeName="y" values="9;4;9" dur="0.9s" begin="0.3s" repeatCount="indefinite" />
          </rect>
        </svg>
      );
    case 'emoji_wink':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Emoji'}>
          <circle cx="12" cy="12" r="9" fill={color2} fillOpacity="0.45" stroke={color1} strokeWidth="1.8" />
          <circle cx="9" cy="10" r="1.4" fill={color1} />
          <line x1="13.8" y1="10" x2="16.4" y2="10" stroke={color1} strokeWidth="1.8" strokeLinecap="round">
            <animate attributeName="y1" values="10;9.2;10" dur="1.4s" repeatCount="indefinite" />
          </line>
          <path d="M8.5 14.5c1.5 2 5.5 2 7 0" fill="none" stroke={color1} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'clipboard_check':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Clipboard'}>
          <rect x="5.5" y="5" width="13" height="15.5" rx="2.4" fill={color1} fillOpacity="0.18" stroke={color1} strokeWidth="1.8" />
          <rect x="9" y="3" width="6" height="3.2" rx="1" fill={color2} />
          <path d="m9 13.5 2.2 2.2 4.3-4.6" fill="none" stroke={color2} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <animate attributeName="opacity" values="0.35;1;0.35" dur="1.4s" repeatCount="indefinite" />
          </path>
        </svg>
      );
    case 'undo_arc':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Undo'}>
          <g>
            <path d="M9 14 4.5 9.5 9 5" fill="none" stroke={color1} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4.5 9.5H15a4.8 4.8 0 1 1 0 9.6h-3" fill="none" stroke={color2} strokeWidth="2.2" strokeLinecap="round" />
            <animateTransform attributeName="transform" type="rotate" values="0 12 12;-14 12 12;0 12 12" dur="1.2s" repeatCount="indefinite" />
          </g>
        </svg>
      );
    case 'redo_arc':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Redo'}>
          <g>
            <path d="m15 14 4.5-4.5L15 5" fill="none" stroke={color1} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M19.5 9.5H9a4.8 4.8 0 1 0 0 9.6h3" fill="none" stroke={color2} strokeWidth="2.2" strokeLinecap="round" />
            <animateTransform attributeName="transform" type="rotate" values="0 12 12;14 12 12;0 12 12" dur="1.2s" repeatCount="indefinite" />
          </g>
        </svg>
      );
    case 'settings_gear':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Settings'}>
          <g>
            <circle cx="12" cy="12" r="3.4" fill="none" stroke={color1} strokeWidth="2" />
            <path d="M12 3.5v2.3M12 18.2v2.3M3.5 12h2.3M18.2 12h2.3M6 6l1.7 1.7M16.3 16.3 18 18M18 6l-1.7 1.7M7.7 16.3 6 18" stroke={color2} strokeWidth="2.1" strokeLinecap="round" />
            <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="4s" repeatCount="indefinite" />
          </g>
        </svg>
      );
    case 'search_scan':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Search'}>
          <g>
            <circle cx="11" cy="11" r="6" fill={color1} fillOpacity="0.15" stroke={color1} strokeWidth="2" />
            <path d="m15.6 15.6 4.4 4.4" stroke={color2} strokeWidth="2.4" strokeLinecap="round" />
            <animateTransform attributeName="transform" type="translate" values="-1 -1;1.2 0.8;-1 -1" dur="1.6s" repeatCount="indefinite" />
          </g>
        </svg>
      );
    case 'bolt_flash':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Bolt'}>
          <path d="M13.5 2.5 5 13.5h6l-1 8 8.5-11h-6l1-8Z" fill={color1} stroke={color2} strokeWidth="1.2" strokeLinejoin="round">
            <animate attributeName="opacity" values="1;0.4;1;0.75;1" dur="1.1s" repeatCount="indefinite" />
          </path>
        </svg>
      );
    case 'heart_beat':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Heart'}>
          <path d="M12 20.5s-7.5-4.6-7.5-10a4.2 4.2 0 0 1 7.5-2.5 4.2 4.2 0 0 1 7.5 2.5c0 5.4-7.5 10-7.5 10Z" fill={color1} stroke={color2} strokeWidth="1.2">
            <animateTransform attributeName="transform" type="scale" values="1;1.15;1;1.08;1" additive="sum" dur="1.2s" repeatCount="indefinite" />
          </path>
        </svg>
      );
    case 'sparkle_burst':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Sparkle'}>
          <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6Z" fill={color1}>
            <animateTransform attributeName="transform" type="rotate" values="0 12 12;90 12 12" dur="2.6s" repeatCount="indefinite" />
          </path>
          <circle cx="18.5" cy="6" r="1.8" fill={color2}>
            <animate attributeName="r" values="0.8;2.4;0.8" dur="1s" repeatCount="indefinite" />
          </circle>
        </svg>
      );
    case 'lock_pulse':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Lock'}>
          <path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" fill="none" stroke={color2} strokeWidth="2.1" strokeLinecap="round" />
          <rect x="6" y="11" width="12" height="9.5" rx="2.4" fill={color1} fillOpacity="0.28" stroke={color1} strokeWidth="1.8" />
          <circle cx="12" cy="15.8" r="1.6" fill={color2}>
            <animate attributeName="r" values="1.2;2.2;1.2" dur="1.2s" repeatCount="indefinite" />
          </circle>
        </svg>
      );
    case 'star_spin':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Star'}>
          <polygon
            points="12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6"
            fill={color1}
            stroke={color2}
            strokeWidth="1.2"
          >
            <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="4s" repeatCount="indefinite" />
          </polygon>
        </svg>
      );
    case 'orbit_ring':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Orbit'}>
          <circle cx="12" cy="12" r="8" fill="none" stroke={color1} strokeWidth="2" strokeDasharray="16 8">
            <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="2.4s" repeatCount="indefinite" />
          </circle>
          <circle cx="12" cy="12" r="3" fill={color2}>
            <animate attributeName="r" values="2.2;3.6;2.2" dur="1.2s" repeatCount="indefinite" />
          </circle>
        </svg>
      );
    case 'liquid_wave':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Wave'}>
          <path
            d="M3 13 C6 8, 10 18, 13 12 C16 7, 19 16, 21 11"
            fill="none"
            stroke={color1}
            strokeWidth="2.4"
            strokeLinecap="round"
          >
            <animate
              attributeName="d"
              values="M3 13 C6 8, 10 18, 13 12 C16 7, 19 16, 21 11;M3 11 C6 17, 10 7, 13 13 C16 18, 19 8, 21 13;M3 13 C6 8, 10 18, 13 12 C16 7, 19 16, 21 11"
              dur="1.8s"
              repeatCount="indefinite"
            />
          </path>
          <circle cx="12" cy="12" r="9" fill="none" stroke={color2} strokeWidth="1.2" opacity="0.45" />
        </svg>
      );
    case 'prism_diamond':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Diamond'}>
          <polygon points="12,3 21,12 12,21 3,12" fill={color1} fillOpacity="0.28" stroke={color2} strokeWidth="1.8">
            <animateTransform attributeName="transform" type="scale" values="1;0.84;1" additive="sum" dur="1.5s" repeatCount="indefinite" />
          </polygon>
          <circle cx="12" cy="12" r="2.8" fill={color1} />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className={className} aria-label={title || 'Lottie Icon'}>
          <circle cx="12" cy="12" r="7" fill={color1} opacity="0.28">
            <animate attributeName="r" values="5;10;5" dur="1.6s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.4;0.05;0.4" dur="1.6s" repeatCount="indefinite" />
          </circle>
          <circle cx="12" cy="12" r="4.5" fill={color2} />
        </svg>
      );
  }
}

interface KeyIconRendererProps {
  iconFormat?: KeyIconFormat;
  iconStyleId?: string;
  iconName?: string;
  iconData?: string;
  iconScale?: KeyImageScaleType;
  iconSizeScale?: number;
  iconOffsetX?: number;
  iconOffsetY?: number;
  iconAlpha?: number;
  iconColor?: string;
  iconGrayscale?: boolean;
  iconAnimation?: string;
  className?: string;
}

function getScaleWrapperStyle(iconScale?: KeyImageScaleType): React.CSSProperties {
  switch (iconScale) {
    case 'full_cover':
      return {};
    case 'fit_xy':
      return { transform: 'scale(1.24, 0.92)' };
    case 'center_crop':
      return { transform: 'scale(1.22)' };
    case 'center_inside':
      return { transform: 'scale(0.8)' };
    case 'fit_start':
      return { transform: 'translate(-2px, -2px) scale(0.92)' };
    case 'fit_end':
      return { transform: 'translate(2px, 2px) scale(0.92)' };
    case 'center':
      return { transform: 'scale(1)' };
    case 'fit_center':
    default:
      return {};
  }
}

export const KeyIconRenderer: React.FC<KeyIconRendererProps> = ({
  iconFormat = 'svg',
  iconStyleId,
  iconName,
  iconData,
  iconScale = 'fit_center',
  iconSizeScale = 1,
  iconOffsetX = 0,
  iconOffsetY = 0,
  iconAlpha = 1,
  iconColor,
  iconGrayscale = false,
  iconAnimation,
  className = 'w-4 h-4',
}) => {
  if (!iconName && !iconData && !iconStyleId) return null;

  const isFullCover = iconScale === 'full_cover';
  const effectiveClassName = isFullCover ? 'w-full h-full' : className;
  const clampedAlpha = Math.max(0.05, Math.min(1, iconAlpha ?? 1));
  const clampedSizeScale = Math.max(0.4, Math.min(2.5, iconSizeScale ?? 1));
  const sizeScaleTransform =
    Math.abs(clampedSizeScale - 1) > 0.001 ? `scale(${clampedSizeScale})` : undefined;
  const scaleWrap = getScaleWrapperStyle(iconScale);
  const offsetTransform =
    iconOffsetX || iconOffsetY
      ? `translate(${iconOffsetX}px, ${iconOffsetY}px)`
      : undefined;
  const combinedTransform = [offsetTransform, sizeScaleTransform, scaleWrap.transform]
    .filter(Boolean)
    .join(' ') || undefined;
  const fullCoverOrSkippedTransform = [offsetTransform, sizeScaleTransform]
    .filter(Boolean)
    .join(' ') || undefined;

  const animClass = getKeyIconAnimationClass(iconAnimation);
  const filterStyle = iconGrayscale ? 'grayscale(1)' : undefined;
  const colorStyle = iconColor && !iconGrayscale ? iconColor : undefined;

  const wrapWithPositionAndAlpha = (node: React.ReactNode, skipScale = false) => {
    const transform = skipScale || isFullCover ? fullCoverOrSkippedTransform : combinedTransform;
    if (
      !transform &&
      clampedAlpha === 1 &&
      !isFullCover &&
      !filterStyle &&
      !colorStyle &&
      !animClass
    ) {
      return node;
    }
    return (
      <span
        className={`${
          isFullCover
            ? 'w-full h-full flex items-center justify-center pointer-events-none select-none transition-transform'
            : 'inline-flex items-center justify-center shrink-0 pointer-events-none select-none transition-transform'
        } ${animClass}`.trim()}
        style={{
          opacity: clampedAlpha,
          transform,
          filter: filterStyle,
          color: colorStyle,
        }}
      >
        {node}
      </span>
    );
  };

  if ((iconFormat === 'png' || iconFormat === 'webp') && iconData) {
    return wrapWithPositionAndAlpha(
      <img
        src={iconData}
        alt={iconName || 'key icon'}
        className={`${effectiveClassName} pointer-events-none select-none`}
        style={getKeyImageObjectStyle(iconScale)}
      />,
      true
    );
  }

  if (iconFormat === 'lottie_json' && iconData) {
    return wrapWithPositionAndAlpha(renderLottieJsonPreview(iconData, effectiveClassName));
  }

  if (
    (iconFormat === 'svg' || iconFormat === 'animated_svg') &&
    iconData &&
    iconData.trim().startsWith('<svg')
  ) {
    const fallbackAnim = iconFormat === 'animated_svg' && !animClass ? 'animate-talgol-ki-pulse' : '';
    return wrapWithPositionAndAlpha(
      <span
        className={`inline-flex items-center justify-center ${fallbackAnim} ${
          isFullCover ? 'w-full h-full [&>svg]:w-full [&>svg]:h-full' : effectiveClassName
        }`}
        dangerouslySetInnerHTML={{
          __html: iconData.replace(/on\w+\s*=\s*["'][^"']*["']/gi, ''),
        }}
      />
    );
  }

  if (
    (iconFormat === 'svg' || iconFormat === 'animated_svg') &&
    iconData &&
    iconData.startsWith('data:image')
  ) {
    const fallbackAnim = iconFormat === 'animated_svg' && !animClass ? 'animate-talgol-ki-bounce' : '';
    return wrapWithPositionAndAlpha(
      <img
        src={iconData}
        alt={iconName || 'key icon'}
        className={`${effectiveClassName} pointer-events-none select-none ${fallbackAnim}`}
        style={getKeyImageObjectStyle(iconScale)}
      />,
      true
    );
  }

  const styledSvgPreset =
    iconFormat === 'animated_svg'
      ? ANIMATED_SVG_STYLE_PRESETS.find((p) => p.id === iconStyleId)
      : SVG_ICON_STYLE_PRESETS.find((p) => p.id === iconStyleId);

  const innerIcon = renderCuratedLucideIcon(
    iconName || 'sparkle',
    isFullCover ? 'w-full h-full p-1' : effectiveClassName,
    iconFormat === 'animated_svg' || Boolean(animClass)
  );

  if (styledSvgPreset && styledSvgPreset.id !== 'svg_minimal') {
    const presetAnim = !animClass ? styledSvgPreset.effect || '' : '';
    return wrapWithPositionAndAlpha(
      <span
        className={`inline-flex items-center justify-center ${
          isFullCover ? 'w-full h-full p-1' : 'rounded-lg p-1 shadow-sm'
        } ${presetAnim}`}
        style={{
          background: `linear-gradient(145deg, ${styledSvgPreset.from}, ${styledSvgPreset.to})`,
          color: colorStyle || styledSvgPreset.textColor || '#ffffff',
          border: styledSvgPreset.border ? `1px solid ${styledSvgPreset.border}` : undefined,
        }}
      >
        {innerIcon}
      </span>
    );
  }

  return wrapWithPositionAndAlpha(innerIcon);
};
