param(
    [Parameter(Mandatory=$true)][string]$VideoPath,
    [Parameter(Mandatory=$true)][string]$OutputPng,
    [string]$Title = "12-Frame QA Strip",
    [string]$FfmpegPath = "",
    [double]$DurationSec = 5.0
)

if (-not $FfmpegPath) {
    $cmd = Get-Command ffmpeg -ErrorAction SilentlyContinue
    if ($cmd) {
        $FfmpegPath = $cmd.Source
    } else {
        $localRemotionFf = Join-Path (Get-Location) "node_modules\@remotion\compositor-win32-x64-msvc\ffmpeg.exe"
        if (Test-Path $localRemotionFf) { $FfmpegPath = $localRemotionFf }
    }
}
if (-not $FfmpegPath -or -not (Test-Path $FfmpegPath)) {
    throw "ffmpeg.exe not found. Pass -FfmpegPath explicitly or run from a Remotion workspace."
}

$tmpDir = Join-Path $env:TEMP ("tvc_strip_" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Force -Path $tmpDir | Out-Null

# Evenly sample 12 timestamps across [0.1s .. DurationSec - 0.3s]
$span = [Math]::Max(1.2, $DurationSec - 0.4)
$times = @()
$frameFiles = @()
for ($i = 0; $i -lt 12; $i++) {
    $t = [Math]::Round(0.1 + ($span * $i / 11.0), 2)
    $times += $t
    $outJpg = Join-Path $tmpDir ("f_{0:D2}.jpg" -f $i)
    & $FfmpegPath -y -ss $t -i $VideoPath -frames:v 1 -q:v 3 $outJpg -loglevel error
    $frameFiles += $outJpg
}

$code = @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;

public class TvcStripMaker {
    public static void Build(string[] files, double[] times, string title, string outPng) {
        using (Bitmap first = new Bitmap(files[0])) {
            int cols = 6, rows = 2;
            int cellW = 260;
            int cellH = (int)Math.Round(cellW * (double)first.Height / first.Width);
            int pad = 8;
            int headerH = 42;
            int totalW = cols * cellW + (cols + 1) * pad;
            int totalH = headerH + rows * cellH + (rows + 1) * pad;

            using (Bitmap canvas = new Bitmap(totalW, totalH, PixelFormat.Format32bppArgb))
            using (Graphics g = Graphics.FromImage(canvas)) {
                g.Clear(Color.FromArgb(18, 20, 24));
                g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                using (Font titleFont = new Font("Microsoft YaHei", 15, FontStyle.Bold))
                using (Font badgeFont = new Font("Consolas", 12, FontStyle.Bold))
                using (Brush white = new SolidBrush(Color.White))
                using (Brush gold = new SolidBrush(Color.FromArgb(245, 183, 0)))
                using (Brush badgeBg = new SolidBrush(Color.FromArgb(190, 0, 0, 0))) {
                    g.DrawString(title, titleFont, gold, 14, 10);
                    for (int i = 0; i < files.Length; i++) {
                        int c = i % cols;
                        int r = i / cols;
                        int x = pad + c * (cellW + pad);
                        int y = headerH + pad + r * (cellH + pad);
                        using (Bitmap img = new Bitmap(files[i])) {
                            g.DrawImage(img, x, y, cellW, cellH);
                        }
                        string lbl = string.Format("#{0:D2}  {1:0.0}s", i + 1, times[i]);
                        g.FillRectangle(badgeBg, x + 6, y + 6, 112, 24);
                        g.DrawString(lbl, badgeFont, white, x + 10, y + 9);
                    }
                }
                canvas.Save(outPng, ImageFormat.Png);
            }
        }
    }
}
"@

Add-Type -TypeDefinition $code -ReferencedAssemblies System.Drawing
[TvcStripMaker]::Build($frameFiles, $times, $Title, $OutputPng)
Remove-Item -Recurse -Force $tmpDir
Write-Output "SAVED: $OutputPng"
