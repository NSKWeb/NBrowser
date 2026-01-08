import { spawn } from 'node:child_process';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

export async function recordVideoFromScreenshots(
  screenshotsBase64: Array<{ index: number; pngBase64: string }>,
  outputPath: string,
  options: { fps?: number } = {}
): Promise<{ videoPath: string; duration: number; size: number }> {
  const fps = options.fps ?? 1;
  const tempDir = path.join(os.tmpdir(), `nika-video-${Date.now()}`);
  await mkdir(tempDir, { recursive: true });

  const sorted = [...screenshotsBase64].sort((a, b) => a.index - b.index);
  let frame = 1;

  for (const shot of sorted) {
    const fileName = `frame_${String(frame).padStart(4, '0')}.png`;
    const filePath = path.join(tempDir, fileName);
    await writeFile(filePath, Buffer.from(shot.pngBase64, 'base64'));
    frame += 1;
  }

  await mkdir(path.dirname(outputPath), { recursive: true });

  const args = [
    '-y',
    '-r',
    String(fps),
    '-i',
    path.join(tempDir, 'frame_%04d.png'),
    '-vf',
    'scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2',
    '-pix_fmt',
    'yuv420p',
    outputPath,
  ];

  await new Promise<void>((resolve, reject) => {
    const proc = spawn('ffmpeg', args, { stdio: 'ignore' });
    proc.on('error', reject);
    proc.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}`));
    });
  });

  const outputStat = await stat(outputPath);

  return {
    videoPath: outputPath,
    duration: Math.round((sorted.length / fps) * 1000),
    size: outputStat.size,
  };
}
