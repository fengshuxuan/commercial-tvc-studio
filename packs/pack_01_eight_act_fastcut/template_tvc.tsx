import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export const PACK01_FPS = 50;
export const PACK01_WIDTH = 1080;
export const PACK01_HEIGHT = 1920;
export const PACK01_TOTAL_FRAMES = 1100; // 22.0s @ 50fps (120 BPM = 11 bars)

export type FontStyleId = 'luxury_serif' | 'bold_sans' | 'tall_condensed_sans' | 'slim_serif';

export interface FontStylePreset {
  id: FontStyleId;
  label: string;
  titleFamily: string;
  titleWeight: number;
  titleSpacing: string;
  titleScaleX: number;
  subFamily: string;
  subWeight: number;
}

export const FONT_STYLE_PRESETS: Record<FontStyleId, FontStylePreset> = {
  luxury_serif: {
    id: 'luxury_serif',
    label: '风格 1 · 高奢粗衬线（杂志大片感）',
    titleFamily: '"TvcSerifVF", "Noto Serif SC", serif',
    titleWeight: 700,
    titleSpacing: '0.06em',
    titleScaleX: 0.95,
    subFamily: '"TvcSansVF", "TvcMiSans", sans-serif',
    subWeight: 400,
  },
  bold_sans: {
    id: 'bold_sans',
    label: '风格 2 · 4A 潮牌重磅黑体（高冲击快剪）',
    titleFamily: '"TvcSansVF", "Noto Sans SC", sans-serif',
    titleWeight: 800,
    titleSpacing: '0.03em',
    titleScaleX: 0.96,
    subFamily: '"TvcSansVF", sans-serif',
    subWeight: 500,
  },
  tall_condensed_sans: {
    id: 'tall_condensed_sans',
    label: '风格 3 · 高瘦修长定制黑体（极简品牌味）',
    titleFamily: '"TvcSansVF", "Noto Sans SC", sans-serif',
    titleWeight: 700,
    titleSpacing: '0.06em',
    titleScaleX: 0.80,
    subFamily: '"TvcMiSans", "TvcSansVF", sans-serif',
    subWeight: 400,
  },
  slim_serif: {
    id: 'slim_serif',
    label: '风格 4 · 纤骨宋体（清冷轻奢文艺）',
    titleFamily: '"TvcSerifVF", "Noto Serif SC", serif',
    titleWeight: 500,
    titleSpacing: '0.10em',
    titleScaleX: 0.88,
    subFamily: '"TvcMiSans", "TvcSansVF", sans-serif',
    subWeight: 400,
  },
};

export interface BrandTvcConfig {
  brandNameCn: string;
  brandNameEn: string;
  brandWhisperEn: string;
  fontStyle: FontStyleId;
  fontsBasePath: string; // e.g. '<project-slug>/fonts'
  palette: {
    primary: string;        // Main vibrant hero accent (S2 frame, S7 right split, accent bars)
    primaryLight: string;   // Lighter gradient stop of primary
    primaryDark: string;    // Deeper gradient stop of primary
    accent: string;         // Secondary contrast accent (subtitles, badges)
    surface: string;        // Clean warm neutral canvas (NOT sterile white if pairing white food)
    surfaceDeep: string;    // Outer radial stop of canvas
    secondaryTag: string;   // SKU 2 accent hue
    ink: string;            // Deep obsidian/charcoal text color
    mutedInk: string;       // Secondary caption gray-brown
  };
  sku1: {
    name: string;
    enLabel: string;
    tagline: string;
    badge: string;
    watermarkEn: string;
    cutoutPath: string;
  };
  sku2: {
    name: string;
    enLabel: string;
    tagline: string;
    cutoutPath: string;
  };
  assets: {
    tableTopdownPath: string;
    splitHeroCutoutPath: string;
    s3VideoPath: string;
    s4VideoPath: string;
    s5VideoPath: string;
    s6aVideoPath: string;
    s6bVideoPath: string;
    masterAudioPath: string;
  };
  scenes: {
    s3: {cnTitle: string; enSubtitle: string; theme: 'darkInk' | 'lightInk'; scrim: 'light' | 'dark' | 'none'; accentColor?: string};
    s4: {cnTitle: string; enSubtitle: string; theme: 'darkInk' | 'lightInk'; scrim: 'light' | 'dark' | 'none'; accentColor?: string};
    s5: {cnTitle: string; enSubtitle: string; theme: 'darkInk' | 'lightInk'; scrim: 'light' | 'dark' | 'none'; accentColor?: string};
    s7: {
      flashWords: [string, string, string];
      climaxPill: string;
      bottomLeftTag: string;
      bottomRightTag: string;
      splitRightLeftOffsetPx?: number;
    };
    s8: {
      headline: string;
      footerIngredients: string;
    };
  };
}

export function buildFontFacesCss(fontsBasePath: string): string {
  return `
@font-face {
  font-family: 'TvcSansVF';
  src: url('${staticFile(`${fontsBasePath}/NotoSansSC-VF.ttf`)}') format('truetype');
  font-weight: 100 900;
  font-style: normal;
}
@font-face {
  font-family: 'TvcSerifVF';
  src: url('${staticFile(`${fontsBasePath}/NotoSerifSC-VF.ttf`)}') format('truetype');
  font-weight: 200 900;
  font-style: normal;
}
@font-face {
  font-family: 'TvcMiSans';
  src: url('${staticFile(`${fontsBasePath}/MiSans-Regular.otf`)}') format('opentype');
  font-weight: 400;
  font-style: normal;
}
`;
}

const FONT_EN = '"Helvetica Neue", "Segoe UI", Arial, sans-serif';

const TopEditorialCaption: React.FC<{
  cnTitle: string;
  enSubtitle: string;
  font: FontStylePreset;
  inkColor: string;
  theme: 'darkInk' | 'lightInk';
  accentColor: string;
  scrim: 'light' | 'dark' | 'none';
}> = ({cnTitle, enSubtitle, font, inkColor, theme, accentColor, scrim}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 18, stiffness: 190, mass: 0.7}});
  const y = interpolate(enter, [0, 1], [28, 0]);
  const opacity = interpolate(frame, [0, 10], [0, 1], {extrapolateRight: 'clamp'});
  const lineW = interpolate(enter, [0, 1], [0, 72]);

  const titleColor = theme === 'darkInk' ? inkColor : '#FFFDF8';
  const subColor = theme === 'darkInk' ? 'rgba(26,25,24,0.68)' : 'rgba(255,253,248,0.86)';

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 440,
        background:
          scrim === 'light'
            ? 'linear-gradient(180deg, rgba(250,246,238,0.84) 0%, rgba(250,246,238,0.42) 60%, rgba(250,246,238,0) 100%)'
            : scrim === 'dark'
              ? 'linear-gradient(180deg, rgba(20,14,8,0.64) 0%, rgba(20,14,8,0.24) 62%, rgba(20,14,8,0) 100%)'
              : 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: 128,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${y}px)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <div style={{fontFamily: FONT_EN, fontSize: 22, letterSpacing: '0.32em', color: subColor, fontWeight: 500, marginBottom: 18}}>
          {enSubtitle}
        </div>
        <div
          style={{
            fontFamily: font.titleFamily,
            fontSize: 82,
            fontWeight: font.titleWeight,
            letterSpacing: font.titleSpacing,
            transform: `scaleX(${font.titleScaleX})`,
            color: titleColor,
            lineHeight: 1.15,
            textShadow: theme === 'lightInk' ? '0 4px 24px rgba(0,0,0,0.30)' : 'none',
          }}
        >
          {cnTitle}
        </div>
        <div style={{width: lineW, height: 4, borderRadius: 2, backgroundColor: accentColor, marginTop: 22}} />
      </div>
    </div>
  );
};

export const Pack01CommercialTvc: React.FC<{config: BrandTvcConfig}> = ({config}) => {
  const font = FONT_STYLE_PRESETS[config.fontStyle];
  const {palette} = config;
  const sku1Src = staticFile(config.sku1.cutoutPath);
  const sku2Src = staticFile(config.sku2.cutoutPath);
  const tableSrc = staticFile(config.assets.tableTopdownPath);
  const splitSrc = staticFile(config.assets.splitHeroCutoutPath);

  return (
    <AbsoluteFill style={{backgroundColor: palette.surface}}>
      <style>{buildFontFacesCss(config.fontsBasePath)}</style>
      <Audio src={staticFile(config.assets.masterAudioPath)} />

      {/* S1: 悬念钩子 (0-100f) */}
      <Sequence from={0} durationInFrames={100}>
        <S1Hook config={config} sku1Src={sku1Src} sku2Src={sku2Src} />
      </Sequence>

      {/* S2: 破框展示 (100-200f) */}
      <Sequence from={100} durationInFrames={100}>
        <S2Breakout config={config} font={font} sku1Src={sku1Src} />
      </Sequence>

      {/* S3-S5: 9:16 原料高速轰炸 */}
      <Sequence from={200} durationInFrames={100}>
        <FullscreenClip
          videoSrc={staticFile(config.assets.s3VideoPath)}
          font={font}
          inkColor={palette.ink}
          accentColor={config.scenes.s3.accentColor || palette.primary}
          {...config.scenes.s3}
        />
      </Sequence>
      <Sequence from={300} durationInFrames={100}>
        <FullscreenClip
          videoSrc={staticFile(config.assets.s4VideoPath)}
          font={font}
          inkColor={palette.ink}
          accentColor={config.scenes.s4.accentColor || palette.accent}
          {...config.scenes.s4}
        />
      </Sequence>
      <Sequence from={400} durationInFrames={100}>
        <FullscreenClip
          videoSrc={staticFile(config.assets.s5VideoPath)}
          font={font}
          inkColor={palette.ink}
          accentColor={config.scenes.s5.accentColor || '#FFF3CC'}
          {...config.scenes.s5}
        />
      </Sequence>

      {/* S6A + S6B: 90°俯拍舞台 + 电梯换杯 */}
      <Sequence from={500} durationInFrames={200}>
        <S6SwapStage config={config} font={font} sku1Src={sku1Src} sku2Src={sku2Src} tableSrc={tableSrc} />
      </Sequence>

      {/* S7: 三栏反向滚动 + 半品拼合 + 甩屏 */}
      <Sequence from={700} durationInFrames={150}>
        <S7Climax config={config} font={font} sku1Src={sku1Src} sku2Src={sku2Src} tableSrc={tableSrc} splitSrc={splitSrc} />
      </Sequence>

      {/* S8: 定版 KV (5秒收尾) */}
      <Sequence from={850} durationInFrames={250}>
        <S8HeroKv config={config} font={font} sku1Src={sku1Src} sku2Src={sku2Src} />
      </Sequence>
    </AbsoluteFill>
  );
};

const S1Hook: React.FC<{config: BrandTvcConfig; sku1Src: string; sku2Src: string}> = ({config, sku1Src, sku2Src}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const intro = spring({frame, fps, config: {damping: 20, stiffness: 95, mass: 1.0}});
  const float1 = Math.sin(frame * 0.08) * 14;
  const float2 = Math.sin(frame * 0.08 + 1.4) * 14;
  const zoomOut = interpolate(frame, [0, 88], [0.94, 1.02], {extrapolateRight: 'clamp'});
  const exitPush = interpolate(frame, [88, 100], [1, 1.18], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  const sweepX = interpolate(frame, [10, 85], [-400, 1400], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, #FFFDF8 0%, ${config.palette.surface} 58%, ${config.palette.surfaceDeep} 100%)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -200, background: 'linear-gradient(125deg, rgba(255,255,255,0) 40%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0) 60%)', transform: `translateX(${sweepX}px)`}} />
      <div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', fontFamily: FONT_EN, fontSize: 22, letterSpacing: '0.45em', color: 'rgba(26,25,24,0.42)', opacity: interpolate(frame, [6, 26], [0, 1], {extrapolateRight: 'clamp'})}}>
        {config.brandWhisperEn}
      </div>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${zoomOut * exitPush})`}}>
        <div style={{position: 'absolute', bottom: 430, width: 680, height: 64, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(60,40,18,0.22) 0%, rgba(60,40,18,0) 70%)', filter: 'blur(14px)'}} />
        <Img src={sku2Src} style={{position: 'absolute', height: 890, objectFit: 'contain', transform: `translate(${interpolate(intro, [0, 1], [320, 175])}px, ${-20 + float2}px) rotate(${interpolate(intro, [0, 1], [10, 4.5])}deg)`, filter: 'drop-shadow(0 28px 40px rgba(40,28,12,0.22))'}} />
        <Img src={sku1Src} style={{position: 'absolute', height: 920, objectFit: 'contain', transform: `translate(${interpolate(intro, [0, 1], [-320, -165])}px, ${25 + float1}px) rotate(${interpolate(intro, [0, 1], [-10, -4])}deg)`, filter: 'drop-shadow(0 36px 48px rgba(40,28,12,0.28))'}} />
      </div>
      <div style={{position: 'absolute', inset: 0, backgroundColor: config.palette.primary, transform: `translateY(${interpolate(frame, [90, 100], [1920, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)})}px)`}} />
    </AbsoluteFill>
  );
};

const S2Breakout: React.FC<{config: BrandTvcConfig; font: FontStylePreset; sku1Src: string}> = ({config, font, sku1Src}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 15, stiffness: 170, mass: 0.85}});
  const exitY = interpolate(frame, [90, 100], [0, -1920], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});

  return (
    <AbsoluteFill style={{backgroundColor: config.palette.surface, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateY(${exitY}px)`}}>
        <div style={{position: 'absolute', top: 120, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: interpolate(frame, [4, 16], [0, 1], {extrapolateRight: 'clamp'}), transform: `translateY(${interpolate(pop, [0, 1], [36, 0])}px)`}}>
          <div style={{fontFamily: FONT_EN, fontSize: 22, letterSpacing: '0.38em', color: config.palette.accent, fontWeight: 600}}>
            {config.brandNameEn} · SIGNATURE
          </div>
          <div style={{fontFamily: font.titleFamily, fontSize: 96, fontWeight: font.titleWeight, letterSpacing: font.titleSpacing, transform: `scaleX(${font.titleScaleX})`, color: config.palette.ink, marginTop: 14}}>
            {config.sku1.name}
          </div>
          <div style={{fontFamily: font.subFamily, fontWeight: font.subWeight, fontSize: 30, letterSpacing: '0.24em', color: config.palette.mutedInk, marginTop: 18}}>
            {config.sku1.tagline}
          </div>
        </div>

        <div style={{position: 'absolute', left: 110, right: 110, top: 660, height: 980, borderRadius: 48, background: `linear-gradient(160deg, ${config.palette.primaryLight} 0%, ${config.palette.primary} 58%, ${config.palette.primaryDark} 100%)`, transform: `scale(${interpolate(pop, [0, 1], [0.82, 1.0])})`, boxShadow: '0 32px 80px rgba(0,0,0,0.18)', overflow: 'hidden'}}>
          <div style={{position: 'absolute', bottom: -24, left: -16, fontFamily: FONT_EN, fontSize: 210, fontWeight: 800, letterSpacing: '-0.04em', color: 'rgba(255,255,255,0.22)', lineHeight: 0.9}}>
            {config.sku1.watermarkEn}
          </div>
          <div style={{position: 'absolute', top: 42, right: 46, padding: '10px 22px', borderRadius: 999, backgroundColor: config.palette.accent, color: '#FFFDF8', fontFamily: FONT_EN, fontSize: 20, fontWeight: 700, letterSpacing: '0.18em'}}>
            {config.sku1.badge}
          </div>
        </div>

        <div style={{position: 'absolute', left: 0, right: 0, top: 480, display: 'flex', justifyContent: 'center', transform: `translateY(${interpolate(pop, [0, 1], [340, 0]) + interpolate(frame, [0, 100], [0, -24])}px)`}}>
          <Img src={sku1Src} style={{height: 1120, objectFit: 'contain', filter: 'drop-shadow(0 40px 56px rgba(40,26,8,0.34))'}} />
        </div>

        <div style={{position: 'absolute', bottom: 118, left: 110, right: 110, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: FONT_EN, fontSize: 20, letterSpacing: '0.24em', color: config.palette.mutedInk, borderTop: '1px solid rgba(26,25,24,0.16)', paddingTop: 22}}>
          <span>{config.sku1.enLabel}</span>
          <span style={{color: config.palette.ink, fontWeight: 700}}>{config.brandNameEn}</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const FullscreenClip: React.FC<{
  videoSrc: string;
  cnTitle: string;
  enSubtitle: string;
  font: FontStylePreset;
  inkColor: string;
  theme: 'darkInk' | 'lightInk';
  accentColor: string;
  scrim: 'light' | 'dark' | 'none';
}> = ({videoSrc, cnTitle, enSubtitle, font, inkColor, theme, accentColor, scrim}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: '#1A140F', overflow: 'hidden'}}>
      <OffthreadVideo src={videoSrc} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${interpolate(frame, [0, 100], [1.02, 1.07])})`}} />
      <TopEditorialCaption cnTitle={cnTitle} enSubtitle={enSubtitle} font={font} inkColor={inkColor} theme={theme} accentColor={accentColor} scrim={scrim} />
    </AbsoluteFill>
  );
};

const S6SwapStage: React.FC<{config: BrandTvcConfig; font: FontStylePreset; sku1Src: string; sku2Src: string; tableSrc: string}> = ({config, font, sku1Src, sku2Src, tableSrc}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tableScale = interpolate(frame, [0, 200], [1.02, 1.08]);
  const enterA = spring({frame, fps, config: {damping: 16, stiffness: 180, mass: 0.8}});
  const swapProgress = spring({frame: Math.max(0, frame - 96), fps, config: {damping: 15, stiffness: 210, mass: 0.75}});
  const wipeX = interpolate(swapProgress, [0, 1], [1080, 0]);
  const cupAY = interpolate(enterA, [0, 1], [220, 0]) + interpolate(swapProgress, [0, 1], [0, -1350]);
  const cupAOpacity = interpolate(swapProgress, [0.45, 0.85], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cupBY = interpolate(swapProgress, [0, 1], [1250, 0]);
  const cupBOpacity = interpolate(swapProgress, [0.05, 0.35], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const isB = frame >= 100;
  const titleIn = spring({frame: isB ? frame - 100 : frame, fps, config: {damping: 18, stiffness: 200, mass: 0.7}});

  return (
    <AbsoluteFill style={{backgroundColor: '#1F1914', overflow: 'hidden'}}>
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 1000, overflow: 'hidden'}}>
        <Sequence from={0} durationInFrames={118}>
          <OffthreadVideo src={staticFile(config.assets.s6aVideoPath)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </Sequence>
        <Sequence from={96} durationInFrames={104}>
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${wipeX}px)`, boxShadow: '-16px 0 40px rgba(0,0,0,0.35)'}}>
            <OffthreadVideo src={staticFile(config.assets.s6bVideoPath)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </div>
        </Sequence>
        <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 430, background: 'linear-gradient(180deg, rgba(18,12,6,0.78) 0%, rgba(18,12,6,0.36) 64%, rgba(18,12,6,0) 100%)'}} />
        <div style={{position: 'absolute', top: 112, left: 0, right: 0, textAlign: 'center', transform: `translateY(${interpolate(titleIn, [0, 1], [26, 0])}px)`, opacity: interpolate(titleIn, [0, 0.6], [0, 1], {extrapolateRight: 'clamp'})}}>
          <div style={{fontFamily: FONT_EN, fontSize: 22, letterSpacing: '0.36em', color: isB ? '#E2F5D6' : '#FFE082', fontWeight: 600}}>
            {isB ? `02 · ${config.sku2.enLabel}` : `01 · ${config.sku1.enLabel}`}
          </div>
          <div style={{fontFamily: font.titleFamily, fontSize: 88, fontWeight: font.titleWeight, letterSpacing: font.titleSpacing, transform: `scaleX(${font.titleScaleX})`, color: '#FFFDF8', marginTop: 12, textShadow: '0 6px 26px rgba(0,0,0,0.40)'}}>
            {isB ? config.sku2.name : config.sku1.name}
          </div>
          <div style={{fontFamily: font.subFamily, fontWeight: font.subWeight, fontSize: 28, letterSpacing: '0.22em', color: 'rgba(255,253,248,0.96)', marginTop: 14, textShadow: '0 3px 16px rgba(0,0,0,0.52)'}}>
            {isB ? config.sku2.tagline : config.sku1.tagline}
          </div>
        </div>
      </div>

      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 920, overflow: 'hidden', borderTop: '3px solid rgba(255,253,248,0.45)'}}>
        <Img src={tableSrc} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${tableScale})`}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(24,16,8,0.16) 0%, rgba(24,16,8,0) 20%, rgba(24,16,8,0.18) 100%)'}} />
      </div>

      <div style={{position: 'absolute', left: '50%', bottom: 196, width: 440, height: 76, transform: 'translateX(-50%)', borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(44,24,4,0.52) 0%, rgba(44,24,4,0) 72%)', filter: 'blur(12px)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 224, display: 'flex', justifyContent: 'center', transform: `translateY(${cupAY}px)`, opacity: cupAOpacity}}>
        <Img src={sku1Src} style={{height: 1020, objectFit: 'contain', filter: 'drop-shadow(0 28px 36px rgba(48,26,6,0.38))'}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 224, display: 'flex', justifyContent: 'center', transform: `translateY(${cupBY}px)`, opacity: cupBOpacity}}>
        <Img src={sku2Src} style={{height: 1020, objectFit: 'contain', filter: 'drop-shadow(0 28px 36px rgba(48,26,6,0.38))'}} />
      </div>
    </AbsoluteFill>
  );
};

const S7Climax: React.FC<{config: BrandTvcConfig; font: FontStylePreset; sku1Src: string; sku2Src: string; tableSrc: string; splitSrc: string}> = ({config, font, sku1Src, sku2Src, tableSrc, splitSrc}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const isSplit = frame >= 75;
  const col1Y = interpolate(frame, [0, 75], [-680, 120], {extrapolateRight: 'clamp'});
  const col2Y = interpolate(frame, [0, 75], [140, -680], {extrapolateRight: 'clamp'});
  const col3Y = interpolate(frame, [0, 75], [-520, 260], {extrapolateRight: 'clamp'});
  const words = config.scenes.s7.flashWords;
  const flashWord = frame < 25 ? words[0] : frame < 50 ? words[1] : words[2];
  const wordScale = interpolate(frame % 25, [0, 5, 24], [1.22, 1.0, 0.96], {extrapolateRight: 'clamp'});
  const lockSpring = spring({frame: Math.max(0, frame - 75), fps, config: {damping: 15, stiffness: 220, mass: 0.7}});
  const whipX = interpolate(frame, [136, 150], [0, -1350], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  const whipBlur = interpolate(frame, [136, 148], [0, 18], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{backgroundColor: config.palette.surface, overflow: 'hidden', transform: `translateX(${whipX}px)`, filter: whipBlur > 0.5 ? `blur(${whipBlur}px)` : 'none'}}>
      {!isSplit ? (
        <AbsoluteFill style={{display: 'flex', flexDirection: 'row', gap: 10, backgroundColor: config.palette.ink}}>
          <div style={{flex: 1, overflow: 'hidden', backgroundColor: config.palette.primary}}>
            <div style={{transform: `translateY(${col1Y}px)`, display: 'flex', flexDirection: 'column', gap: 18}}>
              <Img src={tableSrc} style={{width: '100%', height: 680, objectFit: 'cover'}} />
              <div style={{height: 680, backgroundColor: config.palette.primaryLight, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20}}>
                <Img src={splitSrc} style={{width: '92%', objectFit: 'contain'}} />
              </div>
              <Img src={tableSrc} style={{width: '100%', height: 680, objectFit: 'cover'}} />
              <div style={{height: 680, backgroundColor: config.palette.accent, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Img src={sku1Src} style={{height: 540, objectFit: 'contain'}} />
              </div>
            </div>
          </div>
          <div style={{flex: 1, overflow: 'hidden', backgroundColor: config.palette.surface}}>
            <div style={{transform: `translateY(${col2Y}px)`, display: 'flex', flexDirection: 'column', gap: 18}}>
              <div style={{height: 700, backgroundColor: config.palette.surface, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Img src={sku1Src} style={{height: 580, objectFit: 'contain'}} /></div>
              <div style={{height: 700, backgroundColor: config.palette.surfaceDeep, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Img src={sku2Src} style={{height: 580, objectFit: 'contain'}} /></div>
              <div style={{height: 700, backgroundColor: config.palette.surface, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Img src={sku1Src} style={{height: 580, objectFit: 'contain'}} /></div>
              <div style={{height: 700, backgroundColor: config.palette.surfaceDeep, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Img src={sku2Src} style={{height: 580, objectFit: 'contain'}} /></div>
            </div>
          </div>
          <div style={{flex: 1, overflow: 'hidden', backgroundColor: config.palette.secondaryTag}}>
            <div style={{transform: `translateY(${col3Y}px)`, display: 'flex', flexDirection: 'column', gap: 18}}>
              <div style={{height: 680, backgroundColor: config.palette.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18}}><Img src={splitSrc} style={{width: '92%', objectFit: 'contain'}} /></div>
              <Img src={tableSrc} style={{width: '100%', height: 680, objectFit: 'cover'}} />
              <div style={{height: 680, backgroundColor: config.palette.secondaryTag, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Img src={sku2Src} style={{height: 540, objectFit: 'contain'}} /></div>
              <Img src={tableSrc} style={{width: '100%', height: 680, objectFit: 'cover'}} />
            </div>
          </div>
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none'}}>
            <div style={{backgroundColor: 'rgba(26,25,24,0.88)', color: '#FFFDF8', padding: '32px 74px', borderRadius: 24, fontFamily: font.titleFamily, fontSize: 108, fontWeight: font.titleWeight, letterSpacing: '0.14em', transform: `scale(${wordScale}) scaleX(${font.titleScaleX})`, border: `3px solid ${config.palette.primary}`, boxShadow: '0 24px 60px rgba(0,0,0,0.45)'}}>
              {flashWord}
            </div>
          </div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{background: `linear-gradient(90deg, ${config.palette.surface} 0%, ${config.palette.surface} 50%, ${config.palette.primary} 50%, ${config.palette.primary} 100%)`}}>
          <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', transform: `scale(${interpolate(lockSpring, [0, 1], [1.14, 1])})`}}>
            <div style={{display: 'inline-block', backgroundColor: config.palette.ink, color: '#FFFDF8', padding: '18px 58px', borderRadius: 999, fontFamily: font.titleFamily, fontWeight: font.titleWeight, fontSize: 66, letterSpacing: '0.12em', transform: `scaleX(${font.titleScaleX})`}}>
              {config.scenes.s7.climaxPill}
            </div>
          </div>
          <div style={{position: 'absolute', top: 460, left: 0, width: 540, height: 1080, overflow: 'hidden', transform: `translateX(${interpolate(lockSpring, [0, 1], [-420, 0])}px)`}}>
            <Img src={sku1Src} style={{position: 'absolute', right: -330, top: 40, height: 980, width: 660, objectFit: 'contain', filter: 'drop-shadow(-14px 28px 34px rgba(26,25,24,0.22))'}} />
          </div>
          <div style={{position: 'absolute', top: 460, left: 540, width: 540, height: 1080, overflow: 'hidden', transform: `translateX(${interpolate(lockSpring, [0, 1], [420, 0])}px)`}}>
            <Img src={splitSrc} style={{position: 'absolute', left: config.scenes.s7.splitRightLeftOffsetPx ?? -460, top: 100, height: 870, width: 960, objectFit: 'contain', filter: 'drop-shadow(18px 28px 34px rgba(80,40,0,0.28))'}} />
          </div>
          <div style={{position: 'absolute', top: 420, bottom: 260, left: 539, width: 2, backgroundColor: 'rgba(26,25,24,0.22)'}} />
          <div style={{position: 'absolute', bottom: 180, left: 0, right: 0, display: 'flex', justifyContent: 'space-around', fontFamily: font.titleFamily, fontWeight: font.titleWeight, fontSize: 32, letterSpacing: '0.14em', color: config.palette.ink}}>
            <span>{config.scenes.s7.bottomLeftTag}</span>
            <span>{config.scenes.s7.bottomRightTag}</span>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const S8HeroKv: React.FC<{config: BrandTvcConfig; font: FontStylePreset; sku1Src: string; sku2Src: string}> = ({config, font, sku1Src, sku2Src}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const land = spring({frame, fps, config: {damping: 18, stiffness: 130, mass: 0.9}});
  const whipInX = interpolate(frame, [0, 12], [900, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 62%, #FFFDF6 0%, ${config.palette.surface} 54%, ${config.palette.surfaceDeep} 100%)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', top: 156, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', opacity: interpolate(frame, [10, 28], [0, 1], {extrapolateRight: 'clamp'}), transform: `translateY(${interpolate(land, [0, 1], [34, 0])}px)`}}>
        <div style={{fontFamily: FONT_EN, fontSize: 24, letterSpacing: '0.42em', color: config.palette.ink, fontWeight: 600}}>
          {config.brandNameEn} · {config.brandNameCn}
        </div>
        <div style={{width: 48, height: 2, backgroundColor: config.palette.primary, margin: '24px 0 28px'}} />
        <div style={{fontFamily: font.titleFamily, fontSize: 88, fontWeight: font.titleWeight, letterSpacing: font.titleSpacing, transform: `scaleX(${font.titleScaleX})`, color: config.palette.ink, lineHeight: 1.15}}>
          {config.scenes.s8.headline}
        </div>
        <div style={{fontFamily: font.subFamily, fontWeight: 500, fontSize: 32, letterSpacing: '0.18em', color: config.palette.accent, marginTop: 22}}>
          {config.sku1.name}  ×  {config.sku2.name}
        </div>
      </div>

      <div style={{position: 'absolute', left: 0, right: 0, bottom: 345, height: 980, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', transform: `translateX(${whipInX}px) scale(${interpolate(frame, [0, 250], [1.0, 1.03])})`}}>
        <div style={{position: 'absolute', bottom: -18, width: 780, height: 70, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(60,38,12,0.28) 0%, rgba(60,38,12,0) 70%)', filter: 'blur(14px)'}} />
        <Img src={sku2Src} style={{position: 'absolute', bottom: 16, height: 910, objectFit: 'contain', transform: `translateX(${interpolate(land, [0, 1], [240, 178])}px)`, filter: 'drop-shadow(0 24px 34px rgba(52,32,12,0.22))'}} />
        <Img src={sku1Src} style={{position: 'absolute', bottom: 0, height: 940, objectFit: 'contain', transform: `translateX(${interpolate(land, [0, 1], [-240, -168])}px)`, filter: 'drop-shadow(0 30px 42px rgba(52,32,12,0.28))'}} />
      </div>

      <div style={{position: 'absolute', bottom: 245, left: 110, right: 110, display: 'flex', justifyContent: 'space-around', opacity: interpolate(frame, [24, 42], [0, 1], {extrapolateRight: 'clamp'})}}>
        <div style={{textAlign: 'center'}}>
          <div style={{fontFamily: font.titleFamily, fontWeight: font.titleWeight, fontSize: 32, color: config.palette.ink, letterSpacing: '0.08em'}}>{config.sku1.name}</div>
          <div style={{fontFamily: font.subFamily, fontWeight: font.subWeight, fontSize: 20, color: config.palette.mutedInk, marginTop: 6, letterSpacing: '0.14em'}}>{config.sku1.tagline}</div>
        </div>
        <div style={{textAlign: 'center'}}>
          <div style={{fontFamily: font.titleFamily, fontWeight: font.titleWeight, fontSize: 32, color: config.palette.ink, letterSpacing: '0.08em'}}>{config.sku2.name}</div>
          <div style={{fontFamily: font.subFamily, fontWeight: font.subWeight, fontSize: 20, color: config.palette.secondaryTag, marginTop: 6, letterSpacing: '0.14em'}}>{config.sku2.tagline}</div>
        </div>
      </div>

      <div style={{position: 'absolute', bottom: 118, left: 96, right: 96, textAlign: 'center', borderTop: '1px solid rgba(26,25,24,0.14)', paddingTop: 26, fontFamily: font.subFamily, fontWeight: font.subWeight, fontSize: 22, letterSpacing: '0.20em', color: config.palette.mutedInk, opacity: interpolate(frame, [32, 52], [0, 1], {extrapolateRight: 'clamp'})}}>
        {config.scenes.s8.footerIngredients}
      </div>
    </AbsoluteFill>
  );
};
