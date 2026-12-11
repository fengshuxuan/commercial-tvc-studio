import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {BrandTvcConfig, FONT_STYLE_PRESETS, FontStyleId, buildFontFacesCss} from './template_tvc';

const ORDERED_STYLES: FontStyleId[] = ['luxury_serif', 'bold_sans', 'tall_condensed_sans', 'slim_serif'];

/**
 * Brand-Neutral Real-Scene 4-Style Variable Font Comparison Board (Gate 1 QA)
 * Overlays all 4 high-impact commercial font presets onto the target brand's actual
 * hero cutout, accent colors, dark high-contrast fluid band, and KV header.
 */
export const Pack01FontInSceneBoard: React.FC<{config: BrandTvcConfig}> = ({config}) => {
  const {palette} = config;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#111317',
        padding: '34px 40px',
        fontFamily: '"TvcSansVF", "Microsoft YaHei", sans-serif',
        color: '#F5F2EB',
      }}
    >
      <style>{buildFontFacesCss(config.fontsBasePath)}</style>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          borderBottom: '1px solid #2A2E37',
          paddingBottom: 14,
          marginBottom: 24,
        }}
      >
        <div>
          <div style={{fontSize: 14, letterSpacing: '0.26em', color: palette.primary, fontWeight: 700}}>
            GATE 1 · REAL-SCENE TYPOGRAPHY COMPARISON
          </div>
          <div style={{fontSize: 32, fontWeight: 700, marginTop: 4}}>
            {config.brandNameCn}「{config.sku1.name} × {config.sku2.name}」4 套 4A 实景字体对比
          </div>
        </div>
        <div style={{fontSize: 15, color: '#9CA3AF'}}>回复 1 / 2 / 3 / 4 拍板字体，确认后启动视频拍摄</div>
      </div>

      <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, flex: 1}}>
        {ORDERED_STYLES.map((styleId, idx) => {
          const s = FONT_STYLE_PRESETS[styleId];
          return (
            <div
              key={styleId}
              style={{
                backgroundColor: '#181B22',
                borderRadius: 16,
                border: idx === 0 || idx === 2 ? `2px solid ${palette.primary}` : '1px solid #2E333E',
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div style={{fontSize: 15, fontWeight: 700, color: '#FFFDF8'}}>{s.label}</div>

              {/* S2 Light Canvas + Hero Product Cutout */}
              <div
                style={{
                  flex: 1,
                  borderRadius: 12,
                  backgroundColor: palette.surface,
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  paddingTop: 22,
                }}
              >
                <div style={{fontSize: 10, letterSpacing: '0.35em', color: palette.accent, fontWeight: 700}}>
                  {config.brandNameEn} · SIGNATURE
                </div>
                <div
                  style={{
                    fontFamily: s.titleFamily,
                    fontWeight: s.titleWeight,
                    letterSpacing: s.titleSpacing,
                    transform: `scaleX(${s.titleScaleX})`,
                    fontSize: 40,
                    color: palette.ink,
                    marginTop: 4,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {config.sku1.name}
                </div>
                <div style={{fontFamily: s.subFamily, fontWeight: s.subWeight, fontSize: 14, letterSpacing: '0.22em', color: palette.mutedInk, marginTop: 6}}>
                  {config.sku1.tagline}
                </div>
                <div
                  style={{
                    position: 'absolute',
                    bottom: -24,
                    left: 28,
                    right: 28,
                    height: 155,
                    borderRadius: 20,
                    background: `linear-gradient(160deg, ${palette.primaryLight} 0%, ${palette.primary} 100%)`,
                  }}
                />
                <Img
                  src={staticFile(config.sku1.cutoutPath)}
                  style={{position: 'absolute', bottom: -44, height: 230, objectFit: 'contain'}}
                />
              </div>

              {/* S5 High-Contrast Dark Band */}
              <div
                style={{
                  height: 170,
                  borderRadius: 12,
                  background: 'linear-gradient(180deg, #5E432A 0%, #9E744B 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div style={{fontSize: 10, letterSpacing: '0.32em', color: 'rgba(255,253,248,0.82)', fontWeight: 500}}>
                  {config.scenes.s5.enSubtitle}
                </div>
                <div
                  style={{
                    fontFamily: s.titleFamily,
                    fontWeight: s.titleWeight,
                    letterSpacing: s.titleSpacing,
                    transform: `scaleX(${s.titleScaleX})`,
                    fontSize: 36,
                    color: '#FFFDF8',
                    marginTop: 8,
                    textShadow: '0 4px 18px rgba(0,0,0,0.28)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {config.scenes.s5.cnTitle}
                </div>
                <div style={{width: 44, height: 3, backgroundColor: '#FFF3CC', marginTop: 12, borderRadius: 2}} />
              </div>

              {/* S8 KV Headline */}
              <div
                style={{
                  height: 180,
                  borderRadius: 12,
                  background: `radial-gradient(circle at 50% 80%, #FFFDF6 0%, ${palette.surfaceDeep} 100%)`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 12px',
                }}
              >
                <div style={{fontSize: 11, letterSpacing: '0.38em', color: palette.ink, fontWeight: 700}}>
                  {config.brandNameEn} · {config.brandNameCn}
                </div>
                <div style={{width: 30, height: 2, backgroundColor: palette.primary, margin: '10px 0'}} />
                <div
                  style={{
                    fontFamily: s.titleFamily,
                    fontWeight: s.titleWeight,
                    letterSpacing: s.titleSpacing,
                    transform: `scaleX(${s.titleScaleX})`,
                    fontSize: 34,
                    color: palette.ink,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {config.scenes.s8.headline}
                </div>
                <div style={{fontFamily: s.subFamily, fontWeight: 500, fontSize: 13, letterSpacing: '0.16em', color: palette.accent, marginTop: 8}}>
                  {config.sku1.name} × {config.sku2.name}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
