/**
 * Tokens de cor por vertical e modo.
 *
 * Fonte: Figma do design system (fileKey QQ7ABbmrYlqts64yJkxoSg):
 * - marcas: página "🌈 Cores" → "2 · Marca por vertical (atual)" (node 2527:82);
 * - neutros e cores do botão: página "-- Buttons" (frames "Light: Button With Text"
 *   2342:16883 e "Dark: Button With Text & Icon" 19:253).
 *
 * O Figma documenta 4 verticais (R1, ORTOP, OFT, ANEST). A `vascreview` existe
 * no membros com as mesmas cores da ortop, então aqui ela espelha a ORTOP.
 */
export type ThemeMode = 'dark' | 'light'
export type Vertical = 'r1' | 'anestreview' | 'oftreview' | 'vascreview' | 'ortopreview'

export const verticals: readonly Vertical[] = [
  'r1',
  'anestreview',
  'oftreview',
  'vascreview',
  'ortopreview',
]
export const modes: readonly ThemeMode[] = ['dark', 'light']

export const defaultVertical: Vertical = 'r1'
export const defaultMode: ThemeMode = 'dark'

/** Cores da marca ("Verticais/<modo>/…" no Figma). */
export interface BrandPalette {
  primary: string
  /** "Accent Primary": base da cor Vibrant. */
  accent: string
  lightPrimary: string
  lightPrimary2: string
  /** "Dark Primary" no escuro, "Primary Dark" no claro. */
  darkPrimary: string
  darkPrimary2: string
  /** Base dos tokens "Primary-Opacity-*" (no Figma nem sempre é igual à primary). */
  primaryAlphaBase: string
}

function brand(primary: string, accent: string, lightPrimary: string, lightPrimary2: string, darkPrimary: string, darkPrimary2: string, primaryAlphaBase: string): BrandPalette {
  return {
    primary,
    accent,
    lightPrimary,
    lightPrimary2,
    darkPrimary,
    darkPrimary2,
    primaryAlphaBase,
  }
}

const ortop: Record<ThemeMode, BrandPalette> = {
  dark: brand('#C48461', '#D6713A', '#DFC0A8', '#CE9D7B', '#643D2C', '#231D16', '#D6713A'),
  light: brand('#802FE9', '#FF8891', '#ECE0FA', '#B686F4', '#482273', '#280F49', '#FF8745'),
}

export const brands: Record<Vertical, Record<ThemeMode, BrandPalette>> = {
  r1: {
    dark: brand('#D6713A', '#D6713A', '#DFC0A8', '#CE9D7B', '#643D2C', '#231D16', '#D6713A'),
    light: brand('#802FE9', '#802FE9', '#ECE0FA', '#B686F4', '#512E7E', '#231830', '#8730EA'),
  },
  anestreview: {
    dark: brand('#00B6F1', '#80B4FF', '#D9F4FD', '#80DBF8', '#086380', '#0D2831', '#00B6F1'),
    light: brand('#00B6F1', '#086380', '#D9F4FD', '#80DBF8', '#0C3A49', '#0D2831', '#00B6F1'),
  },
  oftreview: {
    dark: brand('#F6DE7B', '#FFBC30', '#FCF6DD', '#F6DE7B', '#A66F00', '#39300A', '#FFBC30'),
    light: brand('#A66F00', '#FFBC30', '#FCF6DD', '#F6DE7B', '#A66F00', '#39300A', '#FFBC30'),
  },
  vascreview: ortop,
  ortopreview: ortop,
}

/**
 * Gradiente da marca (fundo do botão "Entrar" do login, menu etc.).
 *
 * Não existe no Figma: os valores vêm do `menuGradient` do membros
 * (`assets/themes/palette.ts`). Ficam fora de `brands` porque a `vascreview`
 * tem gradiente próprio, diferente da ortop. Se o design definir outro, troca aqui.
 */
export const brandGradients: Record<Vertical, Record<ThemeMode, string>> = {
  r1: {
    dark: 'linear-gradient(90deg, #643E2D 0%, #E58D56 33.43%, #9F6A49 62.69%, #602700 96.6%)',
    light: 'linear-gradient(90deg, #7807F7 0%, #DC50FF 100%)',
  },
  anestreview: {
    dark: 'linear-gradient(90deg, #00D1FF 0%, #0698EA 100%)',
    light: 'linear-gradient(90deg, #00B6F1 0%, #7DEFFF 100%)',
  },
  oftreview: {
    dark: 'linear-gradient(82deg, #B27E1A 0%, #E5CA00 100%)',
    light: 'linear-gradient(90deg, #FFBD43 0%, #FFF67D 100%)',
  },
  vascreview: {
    dark: 'linear-gradient(90deg, #BA411A 0%, #7A1630 14.1%, #252957 78.5%, #0D2E62 96.6%)',
    light: 'linear-gradient(90deg, #BA411A 0%, #7A1630 14.1%, #252957 78.5%, #0D2E62 96.6%)',
  },
  ortopreview: {
    dark: 'linear-gradient(90deg, #54260B 0%, #DFA026 100%)',
    light: 'linear-gradient(90deg, #643314 5%, #F4AF28 61%, #F0D167 100%)',
  },
}

/**
 * Texto sobre o gradiente da marca (MButton `kind="gradient"`). Também não está no
 * Figma. No escuro é branco, como o botão "Entrar" do membros. No claro, os
 * gradientes claros (Anest ciano e Oft amarelo) usam texto escuro.
 */
export const brandGradientText: Record<Vertical, Record<ThemeMode, string>> = {
  r1: { dark: '#FFFFFF', light: '#FFFFFF' },
  anestreview: { dark: '#FFFFFF', light: '#111213' },
  oftreview: { dark: '#FFFFFF', light: '#191C1F' },
  vascreview: { dark: '#FFFFFF', light: '#FFFFFF' },
  ortopreview: { dark: '#FFFFFF', light: '#FFFFFF' },
}

/** Neutros por modo (iguais em todas as verticais). Nomes do Figma nos comentários. */
export interface NeutralPalette {
  background: string
  text: string
  /** Colors/Text/text-Onprimary-default */
  textOnPrimary: string
  /** Texto do botão primary pressionado (escuro: text-secondary-default). */
  textOnPrimaryPressed: string
  disabledBg: string
  disabledText: string
  disabledBorder: string
  neutralBg: string
  neutralBorder: string
  neutralText: string
  neutralHoverBg: string
  neutralHoverText: string
  neutralPressedBg: string
  neutralOutlineBorder: string
  neutralOutlineText: string
  neutralOutlineHoverBg: string
  neutralOutlineHoverText: string
  neutralOutlinePressedBg: string
  neutralGhostBg: string
  neutralGhostBorder: string
  neutralGhostShadow: string
  neutralGhostText: string
  neutralGhostHoverBg: string
  neutralGhostHoverText: string
  neutralGhostHoverShadow: string
  neutralGhostPressedBg: string
  neutralGhostPressedShadow: string
  inverseBg: string
  inverseHoverBg: string
  inverseText: string
  // Campos de formulário (páginas "-- TextField" e "-- Checkbox").
  /** colors/textarea/bg-surface e backgrounds/surface/bg-surface-default */
  surface: string
  /** colors/text/text-secondary-default (label do campo, texto do checkbox) */
  textSecondary: string
  /** colors/text/text-tertiary-default (texto de ajuda) */
  textTertiary: string
  /** colors/textarea/text-placeholder-default (também a cor do ícone) */
  placeholder: string
  /** colors/border/secondary/border-input */
  inputBorder: string
  /** colors/border/secondary/border-check */
  checkBorder: string
  /** colors/border/context/error */
  errorBorder: string
  /** colors/text/text-error */
  errorText: string
  /** colors/border/context/succes */
  successBorder: string
  /** colors/text/text-success */
  successText: string
  /** backgrounds/surface/bg-surface-hover (item ativo da lista do select) */
  surfaceHover: string
  /** Ícone dos itens da lista do select (página "-- Dropdown") */
  menuItemIcon: string
  /** Shadows/Cards (página "-- Cards"): só no claro. */
  cardShadow: string
}

export const neutrals: Record<ThemeMode, NeutralPalette> = {
  dark: {
    background: '#0F0F11', // Greys/Dark 0
    text: '#EFF1F4', // text-primary-default
    textOnPrimary: '#101111',
    textOnPrimaryPressed: '#D1D9E0',
    disabledBg: '#292E33',
    disabledText: '#556371',
    disabledBorder: '#556371', // Border/Primary/Disabled
    neutralBg: '#242930', // bg-onSurface-default
    neutralBorder: '#242930',
    neutralText: '#EFF1F4',
    neutralHoverBg: '#556371', // bg-onSurface-hover
    neutralHoverText: '#EFF1F4',
    neutralPressedBg: '#38444F', // sem pressed no Figma: bg-surface-hover
    neutralOutlineBorder: '#617188', // border-button-tertiary
    neutralOutlineText: '#EFF1F4',
    neutralOutlineHoverBg: '#38444F', // bg-surface-hover
    neutralOutlineHoverText: '#DFE4EA',
    neutralOutlinePressedBg: '#38444F',
    neutralGhostBg: 'transparent',
    neutralGhostBorder: 'transparent',
    neutralGhostShadow: 'none',
    neutralGhostText: '#D1D9E0', // text-secondary-default
    neutralGhostHoverBg: '#242930', // bg-secondary-hover
    neutralGhostHoverText: '#EFF1F4',
    neutralGhostHoverShadow: 'none',
    neutralGhostPressedBg: '#242930',
    neutralGhostPressedShadow: 'none',
    inverseBg: '#FFFFFF', // bg-inverse-default
    inverseHoverBg: '#8A98AC', // bg-inverse-hover
    inverseText: '#1A1F25', // text-inverse-default
    surface: '#1A1F25',
    textSecondary: '#D1D9E0',
    textTertiary: '#8A98AC',
    placeholder: '#8A98AC',
    inputBorder: '#617188',
    checkBorder: '#8A98AC',
    errorBorder: '#EC8DB0',
    errorText: '#EC8DB0',
    successBorder: '#7CE1A7',
    successText: '#7CE1A7',
    surfaceHover: '#38444F',
    menuItemIcon: '#EFF1F4',
    cardShadow: 'none',
  },
  light: {
    background: '#FFFFFF',
    text: '#242930',
    textOnPrimary: '#FFFFFF',
    textOnPrimaryPressed: '#FFFFFF',
    disabledBg: '#EFF1F4',
    disabledText: '#8A98AC',
    disabledBorder: '#D1D9E0', // Border/Primary/Default
    neutralBg: '#FFFFFF', // bg-surface-default
    neutralBorder: '#8A98AC', // border-button-tertiary
    neutralText: '#292E33',
    neutralHoverBg: '#EFF1F4', // Gray 10
    neutralHoverText: '#101111',
    neutralPressedBg: '#DFE4EA', // Gray 9
    neutralOutlineBorder: 'transparent',
    neutralOutlineText: '#38444F',
    neutralOutlineHoverBg: '#F6F6F7', // bg-secondary-default
    neutralOutlineHoverText: '#242930',
    neutralOutlinePressedBg: 'transparent',
    neutralGhostBg: '#FFFFFF',
    neutralGhostBorder: '#D1D9E0',
    neutralGhostShadow: '0 1px 1.7px 0 rgba(42,78,90,0.25)', // Shadows/Button/Button-default
    neutralGhostText: '#1A1F25',
    neutralGhostHoverBg: '#FFFFFF',
    neutralGhostHoverText: '#242930',
    neutralGhostHoverShadow: '0 4px 8.9px -1px rgba(47,47,96,0.1), 0 4px 4px -1px rgba(12,12,13,0.05)', // Button-selected
    neutralGhostPressedBg: '#EFF1F4',
    neutralGhostPressedShadow: 'inset 0 4px 4px 0 rgba(12,12,13,0.1)',
    // O Figma só desenha Vibrant × Tertiary no escuro; no claro invertemos para escuro.
    inverseBg: '#1A1F25',
    inverseHoverBg: '#38444F',
    inverseText: '#FFFFFF',
    surface: '#FFFFFF',
    textSecondary: '#38444F',
    textTertiary: '#556371',
    placeholder: '#556371',
    inputBorder: '#D1D9E0',
    checkBorder: '#556371',
    errorBorder: '#B52C63',
    errorText: '#741538',
    successBorder: '#30BB6B',
    successText: '#226341',
    surfaceHover: '#D1D9E0',
    menuItemIcon: '#1A1F25',
    cardShadow: '5px 4px 20px 0 rgba(46,20,84,0.1), 0 1px 4px 0 rgba(12,12,13,0.1), 0 1px 4px 0 rgba(12,12,13,0.05)',
  },
}

/** Aplica opacidade (0–1) a um hex #RRGGBB, gerando #RRGGBBAA. */
export function withAlpha(hex: string, alpha: number): string {
  const aa = Math.round(alpha * 255).toString(16).padStart(2, '0').toUpperCase()
  return `${hex}${aa}`
}

/**
 * Variáveis CSS resolvidas para uma vertical/modo. Os nomes `--color-*` seguem o
 * padrão do membros; os `--btn-*`, `--input-*`, `--select-*`, `--checkbox-*` e
 * `--link-*` são os tokens semânticos do MButton, MInput, MSelect, MCheckbox e MLink.
 */
export function themeVars(vertical: Vertical, mode: ThemeMode): Record<string, string> {
  const b = brands[vertical][mode]
  const n = neutrals[mode]
  const dark = mode === 'dark'
  const soft10 = withAlpha(b.primaryAlphaBase, 0.1)
  const soft25 = withAlpha(b.primaryAlphaBase, 0.25)

  return {
    '--color-background': n.background,
    '--color-text': n.text,
    '--color-primary': b.primary,
    '--color-brand-gradient': brandGradients[vertical][mode],

    // Kind=Primary (preenchido)
    '--btn-primary-bg': b.primary,
    '--btn-primary-hover-bg': dark
      ? withAlpha(b.primaryAlphaBase, 0.5)
      : b.lightPrimary2,
    '--btn-primary-pressed-bg': b.darkPrimary,
    '--btn-on-primary': n.textOnPrimary,
    '--btn-on-primary-pressed': n.textOnPrimaryPressed,
    '--btn-accent-bg': dark ? b.accent : b.primary,
    '--btn-accent-hover-bg': dark ? b.accent : b.lightPrimary2,
    '--btn-accent-hover-overlay': dark ? 'rgba(255,255,255,0.2)' : 'transparent',

    // Kind=gradient (fora do Figma): gradiente da marca, com véu claro no hover
    // e escuro no pressed por cima do gradiente.
    '--btn-gradient-bg': brandGradients[vertical][mode],
    '--btn-gradient-text': brandGradientText[vertical][mode],
    '--btn-gradient-hover-overlay': 'rgba(255,255,255,0.2)',
    '--btn-gradient-pressed-overlay': 'rgba(0,0,0,0.2)',

    // Kind=Secondary (contorno) e Kind=Tertiary (texto) na cor da marca
    '--btn-highlight': b.primary,
    '--btn-soft-bg': soft10,
    '--btn-outline-pressed-bg': dark ? soft10 : soft25,
    '--btn-outline-pressed-border': dark ? b.primary : b.darkPrimary,
    '--btn-outline-pressed-text': dark ? b.primary : b.darkPrimary,
    '--btn-text-hover-bg': dark ? b.darkPrimary2 : soft10,
    '--btn-vibrant-outline-border': dark ? b.lightPrimary2 : b.primary,
    '--btn-vibrant-outline-hover-bg': dark ? b.darkPrimary2 : b.lightPrimary,
    '--btn-vibrant-outline-hover-border': dark ? b.accent : b.primary,
    '--btn-vibrant-outline-hover-text': dark ? b.accent : b.primary,

    // Color=Tertiary (neutro)
    '--btn-neutral-bg': n.neutralBg,
    '--btn-neutral-border': n.neutralBorder,
    '--btn-neutral-text': n.neutralText,
    '--btn-neutral-hover-bg': n.neutralHoverBg,
    '--btn-neutral-hover-text': n.neutralHoverText,
    '--btn-neutral-pressed-bg': n.neutralPressedBg,
    '--btn-neutral-outline-border': n.neutralOutlineBorder,
    '--btn-neutral-outline-text': n.neutralOutlineText,
    '--btn-neutral-outline-hover-bg': n.neutralOutlineHoverBg,
    '--btn-neutral-outline-hover-text': n.neutralOutlineHoverText,
    '--btn-neutral-outline-pressed-bg': n.neutralOutlinePressedBg,
    '--btn-neutral-outline-pressed-text': dark ? n.neutralOutlineHoverText : b.darkPrimary2,
    '--btn-neutral-ghost-bg': n.neutralGhostBg,
    '--btn-neutral-ghost-border': n.neutralGhostBorder,
    '--btn-neutral-ghost-shadow': n.neutralGhostShadow,
    '--btn-neutral-ghost-text': n.neutralGhostText,
    '--btn-neutral-ghost-hover-bg': n.neutralGhostHoverBg,
    '--btn-neutral-ghost-hover-text': n.neutralGhostHoverText,
    '--btn-neutral-ghost-hover-shadow': n.neutralGhostHoverShadow,
    '--btn-neutral-ghost-pressed-bg': n.neutralGhostPressedBg,
    '--btn-neutral-ghost-pressed-shadow': n.neutralGhostPressedShadow,
    '--btn-inverse-bg': n.inverseBg,
    '--btn-inverse-hover-bg': n.inverseHoverBg,
    '--btn-inverse-text': n.inverseText,

    // State=Disabled
    '--btn-disabled-bg': n.disabledBg,
    '--btn-disabled-text': n.disabledText,
    '--btn-disabled-border': n.disabledBorder,

    // MInput (página "-- TextField"). Hover = primária a 50% ("border/primary/focused"),
    // Selected (foco) = primária. Erro/sucesso mantêm a cor em hover e foco.
    '--input-bg': n.surface,
    '--input-border': n.inputBorder,
    '--input-hover-border': withAlpha(b.primaryAlphaBase, 0.5),
    '--input-focus-border': b.primary,
    '--input-text': n.text,
    '--input-placeholder': n.placeholder,
    '--input-icon': n.placeholder,
    '--input-label': n.textSecondary,
    '--input-helper': n.textTertiary,
    '--input-error': n.errorBorder,
    '--input-error-text': n.errorText,
    '--input-success': n.successBorder,
    '--input-success-text': n.successText,
    // Botão "Mostrar/Esconder" da senha (formato texto, fora do Figma): cor da marca.
    '--input-toggle-text': b.primary,
    '--input-disabled-bg': n.disabledBg,
    '--input-disabled-border': n.disabledBorder,
    '--input-disabled-text': n.disabledText,

    // MSelect (página "-- Dropdown"): a caixa reaproveita os `--input-*`. Sombra
    // "Shadows/Hard Shadow"; o chevron é text-primary no escuro e text-secondary
    // no claro; o ícone da caixa é text-primary no escuro e placeholder no claro.
    '--select-icon': dark ? n.text : n.placeholder,
    '--select-chevron': dark ? n.text : n.textSecondary,
    '--select-menu-bg': n.surface,
    '--select-menu-border': n.inputBorder,
    '--select-menu-shadow': `0 4px 20px 0 rgba(100,61,44,0.1), 0 4px 4px 0 ${withAlpha(b.primaryAlphaBase, 0.05)}`,
    '--select-item-text': n.textSecondary,
    '--select-item-icon': n.menuItemIcon,
    '--select-item-active-bg': n.surfaceHover,
    '--select-item-active-text': n.text,
    '--select-item-disabled-text': n.disabledText,

    // MCheckbox (página "-- Checkbox"). Anel de foco: primária a 50% no escuro,
    // "interactive-focus" (light-primary) no claro. O ✓ tem a cor da superfície.
    '--checkbox-bg': n.surface,
    '--checkbox-border': n.checkBorder,
    '--checkbox-active': b.primary,
    '--checkbox-mark': n.surface,
    '--checkbox-focus-ring': dark
      ? withAlpha(b.primaryAlphaBase, 0.5)
      : b.lightPrimary,
    '--checkbox-label': n.textSecondary,
    '--checkbox-checked-label': n.text,
    '--checkbox-disabled-bg': n.disabledBg,
    '--checkbox-disabled-border': n.disabledBorder,
    '--checkbox-disabled-mark': n.disabledText,
    '--checkbox-disabled-text': n.disabledText,

    // MLink (fora do Figma, que não tem link de texto): cor "text-highlight" da
    // marca, a mesma do item selecionado da página "-- Anchor".
    '--link-text': b.primary,

    // MCard (página "-- Cards", nó 2026:6): bg-surface-default; sombra
    // "Shadows/Cards" só no claro.
    '--card-bg': n.surface,
    '--card-shadow': n.cardShadow,
  }
}

export function normalizeVertical(vertical: string): Vertical {
  return (verticals as readonly string[]).includes(vertical)
    ? (vertical as Vertical)
    : defaultVertical
}
