param(
    [Parameter(Mandatory=$true)][string]$FramesDir,
    [Parameter(Mandatory=$true)][string]$OutputPng,
    [string]$Title = "Commercial TVC · 9 宫格全片终审预览",
    [string[]]$Labels = @(
        "01 · S1 悬念钩子 (0.9s)",
        "02 · S2 破框展示 (3.0s)",
        "03 · S3 原料轰炸 1 (4.9s)",
        "04 · S4 原料轰炸 2 (7.1s)",
        "05 · S5 原料轰炸 3 (9.1s)",
        "06 · S6A 换杯舞台 A (11.0s)",
        "07 · S6B 换杯舞台 B (13.0s)",
        "08 · S7 半杯拼合高潮 (16.0s)",
        "09 · S8 定版 KV 收尾 (19.2s)"
    )
)

$files = @()
for ($i = 1; $i -le 9; $i++) {
    $files += (Join-Path $FramesDir ("f_{0:D2}.png" -f $i))
}

$code = @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;

public class TvcGrid9Maker {
    public static void Build(string[] files, string[] labels, string title, string outPng) {
        int cols = 3, rows = 3;
        int cellW = 360;
        int cellH = 640;
        int pad = 16;
        int headerH = 64;
        int totalW = cols * cellW + (cols + 1) * pad;
        int totalH = headerH + rows * cellH + (rows + 1) * pad;

        using (Bitmap canvas = new Bitmap(totalW, totalH, PixelFormat.Format32bppArgb))
        using (Graphics g = Graphics.FromImage(canvas)) {
            g.Clear(Color.FromArgb(16, 18, 22));
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            using (Font titleFont = new Font("Microsoft YaHei", 20, FontStyle.Bold))
            using (Font subFont = new Font("Microsoft YaHei", 12, FontStyle.Regular))
            using (Font badgeFont = new Font("Microsoft YaHei", 12, FontStyle.Bold))
            using (Brush gold = new SolidBrush(Color.FromArgb(245, 183, 0)))
            using (Brush gray = new SolidBrush(Color.FromArgb(170, 176, 186)))
            using (Brush white = new SolidBrush(Color.White))
            using (Brush badgeBg = new SolidBrush(Color.FromArgb(205, 16, 18, 22))) {
                g.DrawString(title, titleFont, gold, 18, 12);
                g.DrawString("检查项：不遮字 · 对比度达标 · 零白边 · 双品等高 · 拼合中线精准 · 零旧品牌残留", subFont, gray, 18, 42);
                for (int i = 0; i < files.Length; i++) {
                    int c = i % cols;
                    int r = i / cols;
                    int x = pad + c * (cellW + pad);
                    int y = headerH + pad + r * (cellH + pad);
                    using (Bitmap img = new Bitmap(files[i])) {
                        g.DrawImage(img, x, y, cellW, cellH);
                    }
                    g.FillRectangle(badgeBg, x, y + cellH - 34, cellW, 34);
                    string lbl = i < labels.Length ? labels[i] : ("#" + (i + 1));
                    g.DrawString(lbl, badgeFont, white, x + 10, y + cellH - 27);
                }
            }
            canvas.Save(outPng, ImageFormat.Png);
        }
    }
}
"@

Add-Type -TypeDefinition $code -ReferencedAssemblies System.Drawing
[TvcGrid9Maker]::Build($files, $Labels, $Title, $OutputPng)
Write-Output "GRID9 SAVED: $OutputPng"
