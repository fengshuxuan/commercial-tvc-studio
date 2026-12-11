param(
    [Parameter(Mandatory=$true)][string]$InputPath,
    [Parameter(Mandatory=$true)][string]$OutputPath,
    [int]$BlueThreshold = 32,
    [int]$BgDistHard = 95,
    [int]$BgDistSoft = 165,
    [switch]$CleanInteriorBlue
)

$code = @"
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public class TvcBlueChromaKeyer {
    public static void KeyBlue(string inputPath, string outputPath, int blueThreshold, int bgDistHard, int bgDistSoft, bool cleanInteriorBlue) {
        using (Bitmap src = new Bitmap(inputPath)) {
            int w = src.Width;
            int h = src.Height;
            Bitmap bmp = new Bitmap(w, h, PixelFormat.Format32bppArgb);
            using (Graphics g = Graphics.FromImage(bmp)) {
                g.DrawImage(src, 0, 0, w, h);
            }

            Rectangle rect = new Rectangle(0, 0, w, h);
            BitmapData data = bmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
            int stride = data.Stride;
            byte[] buf = new byte[stride * h];
            Marshal.Copy(data.Scan0, buf, 0, buf.Length);

            // Sample 4 corners (16x16 each) for robust background RGB estimate
            long sumR = 0, sumG = 0, sumB = 0, cnt = 0;
            int patch = Math.Min(16, Math.Min(w, h) / 4);
            int[,] corners = new int[,] { {0,0}, {w-patch,0}, {0,h-patch}, {w-patch,h-patch} };
            for (int c = 0; c < 4; c++) {
                int sx = corners[c, 0], sy = corners[c, 1];
                for (int y = sy; y < sy + patch; y++) {
                    for (int x = sx; x < sx + patch; x++) {
                        int idx = y * stride + x * 4;
                        sumB += buf[idx];
                        sumG += buf[idx + 1];
                        sumR += buf[idx + 2];
                        cnt++;
                    }
                }
            }
            double bgR = (double)sumR / cnt;
            double bgG = (double)sumG / cnt;
            double bgB = (double)sumB / cnt;

            // Exterior BFS flood-fill prevents eating interior white/black details
            byte[] isBg = new byte[w * h];
            Queue<int> q = new Queue<int>();

            Func<int, int, bool> looksLikeBg = (x, y) => {
                int idx = y * stride + x * 4;
                int b = buf[idx], g = buf[idx + 1], r = buf[idx + 2];
                double dr = r - bgR, dg = g - bgG, db = b - bgB;
                double dist = Math.Sqrt(dr*dr + dg*dg + db*db);
                int blueEx = b - Math.Max(r, g);
                return (dist < bgDistHard && blueEx > blueThreshold - 8) || (dist < bgDistSoft && blueEx > blueThreshold + 15);
            };

            for (int x = 0; x < w; x++) {
                if (looksLikeBg(x, 0)) { isBg[x] = 1; q.Enqueue(x); }
                if (looksLikeBg(x, h - 1)) { isBg[(h - 1) * w + x] = 1; q.Enqueue((h - 1) * w + x); }
            }
            for (int y = 1; y < h - 1; y++) {
                if (looksLikeBg(0, y)) { isBg[y * w] = 1; q.Enqueue(y * w); }
                if (looksLikeBg(w - 1, y)) { isBg[y * w + (w - 1)] = 1; q.Enqueue(y * w + (w - 1)); }
            }

            int[] dx = new int[] { 1, -1, 0, 0 };
            int[] dy = new int[] { 0, 0, 1, -1 };
            while (q.Count > 0) {
                int p = q.Dequeue();
                int x = p % w, y = p / w;
                for (int k = 0; k < 4; k++) {
                    int nx = x + dx[k], ny = y + dy[k];
                    if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
                        int np = ny * w + nx;
                        if (isBg[np] == 0 && looksLikeBg(nx, ny)) {
                            isBg[np] = 1;
                            q.Enqueue(np);
                        }
                    }
                }
            }

            // Optional: remove enclosed interior chroma-blue pockets (for warm food/ingredient clusters with no blue logos)
            if (cleanInteriorBlue) {
                for (int y = 0; y < h; y++) {
                    for (int x = 0; x < w; x++) {
                        int p = y * w + x;
                        if (isBg[p] == 0 && looksLikeBg(x, y)) {
                            isBg[p] = 1;
                        }
                    }
                }
            }

            // 4px transition belt for soft alpha anti-aliasing + aggressive blue despill
            byte[] nearBg = new byte[w * h];
            for (int i = 0; i < w * h; i++) {
                if (isBg[i] == 1) nearBg[i] = 1;
            }
            for (int step = 1; step <= 4; step++) {
                byte[] nextNear = (byte[])nearBg.Clone();
                for (int y = 1; y < h - 1; y++) {
                    for (int x = 1; x < w - 1; x++) {
                        int p = y * w + x;
                        if (nearBg[p] == 0) {
                            if (nearBg[p - 1] == step || nearBg[p + 1] == step || nearBg[p - w] == step || nearBg[p + w] == step) {
                                nextNear[p] = (byte)(step + 1);
                            }
                        }
                    }
                }
                nearBg = nextNear;
            }

            int minX = w, minY = h, maxX = 0, maxY = 0;
            for (int y = 0; y < h; y++) {
                for (int x = 0; x < w; x++) {
                    int p = y * w + x;
                    int idx = y * stride + x * 4;
                    int b = buf[idx], g = buf[idx + 1], r = buf[idx + 2];

                    if (isBg[p] == 1) {
                        buf[idx + 3] = 0;
                        buf[idx] = 0; buf[idx + 1] = 0; buf[idx + 2] = 0;
                        continue;
                    }

                    int maxRG = Math.Max(r, g);
                    int blueEx = b - maxRG;
                    byte alpha = 255;

                    if (nearBg[p] >= 2) {
                        double dr = r - bgR, dg = g - bgG, db = b - bgB;
                        double dist = Math.Sqrt(dr*dr + dg*dg + db*db);
                        if (blueEx > 10) {
                            double t = Math.Min(1.0, Math.Max(0.0, (double)(blueEx - 10) / 75.0));
                            double dFactor = Math.Min(1.0, Math.Max(0.0, (bgDistSoft - dist) / (double)(bgDistSoft - bgDistHard + 1)));
                            double transparency = Math.Min(1.0, t * 0.85 + dFactor * 0.45);
                            if (nearBg[p] == 2 && blueEx > 18) transparency = Math.Max(transparency, 0.55);
                            alpha = (byte)Math.Round(255.0 * (1.0 - transparency));
                        }
                        if (b > maxRG) {
                            int neutral = (int)Math.Round(0.55 * maxRG + 0.45 * Math.Min(r, g));
                            b = Math.Min(b, neutral);
                        }
                        if (alpha < 230 && alpha > 0) {
                            double aNorm = alpha / 255.0;
                            r = Math.Min(255, Math.Max(0, (int)Math.Round(r * (0.85 + 0.15 * aNorm))));
                            g = Math.Min(255, Math.Max(0, (int)Math.Round(g * (0.85 + 0.15 * aNorm))));
                            b = Math.Min(255, Math.Max(0, (int)Math.Round(b * (0.82 + 0.18 * aNorm))));
                        }
                    } else if (blueEx > 14) {
                        b = maxRG + Math.Min(10, (blueEx - 14) / 3);
                    }

                    buf[idx] = (byte)b;
                    buf[idx + 1] = (byte)g;
                    buf[idx + 2] = (byte)r;
                    buf[idx + 3] = alpha;

                    if (alpha > 20) {
                        if (x < minX) minX = x;
                        if (y < minY) minY = y;
                        if (x > maxX) maxX = x;
                        if (y > maxY) maxY = y;
                    }
                }
            }

            Marshal.Copy(buf, 0, data.Scan0, buf.Length);
            bmp.UnlockBits(data);

            if (maxX > minX && maxY > minY) {
                int pad = 24;
                int cw = (maxX - minX + 1) + pad * 2;
                int ch = (maxY - minY + 1) + pad * 2;
                using (Bitmap cropped = new Bitmap(cw, ch, PixelFormat.Format32bppArgb)) {
                    using (Graphics g = Graphics.FromImage(cropped)) {
                        g.Clear(Color.Transparent);
                        g.DrawImage(bmp, new Rectangle(pad, pad, maxX - minX + 1, maxY - minY + 1),
                                         new Rectangle(minX, minY, maxX - minX + 1, maxY - minY + 1),
                                         GraphicsUnit.Pixel);
                    }
                    cropped.Save(outputPath, ImageFormat.Png);
                }
            } else {
                bmp.Save(outputPath, ImageFormat.Png);
            }
            bmp.Dispose();
            Console.WriteLine("OK: " + outputPath + " (bg RGB=" + Math.Round(bgR) + "," + Math.Round(bgG) + "," + Math.Round(bgB) + ")");
        }
    }
}
"@

Add-Type -TypeDefinition $code -ReferencedAssemblies System.Drawing
[TvcBlueChromaKeyer]::KeyBlue($InputPath, $OutputPath, $BlueThreshold, $BgDistHard, $BgDistSoft, [bool]$CleanInteriorBlue)
