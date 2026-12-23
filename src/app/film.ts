/** Renders the replay to a video file, frame by frame and off the clock. */
import {
  AudioBufferSource, BufferTarget, CanvasSource, Mp4OutputFormat, Output, WebMOutputFormat,
  getFirstEncodableAudioCodec, getFirstEncodableVideoCodec, type AudioCodec, type VideoCodec,
} from 'mediabunny';
import type { Weather } from './art/maps';
import type { Show } from './show';
import { renderShow } from './sound';

const SIZE = 1080;
const FPS = 30;
const BITRATE = 6_000_000;

interface Plan {
  extension: 'mp4' | 'webm';
  video: VideoCodec;
  audio: AudioCodec;
}
async function plan(): Promise<Plan | null> {
  if (typeof VideoEncoder === 'undefined' || typeof AudioEncoder === 'undefined') return null;
  const picture = { width: SIZE, height: SIZE, bitrate: BITRATE };
  const sound = { numberOfChannels: 2, sampleRate: 48000, bitrate: 128_000 };
  const h264 = await getFirstEncodableVideoCodec(['avc'], picture);
  const aac = await getFirstEncodableAudioCodec(['aac'], sound);
  if (h264 && aac) return { extension: 'mp4', video: h264, audio: aac };
  const vp = await getFirstEncodableVideoCodec(['vp9', 'vp8'], picture);
  const opus = await getFirstEncodableAudioCodec(['opus'], sound);
  return vp && opus ? { extension: 'webm', video: vp, audio: opus } : null;
}

export async function renderFilm(
  show: Show,
  weather: Weather,
  progress: (fraction: number) => void,
  signal: AbortSignal,
): Promise<{ blob: Blob; extension: string } | null> {
  const format = await plan();
  if (!format) return null;
  const audio = await renderShow(show, weather, 48000);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const g = canvas.getContext('2d')!;
  const output = new Output({
    format: format.extension === 'mp4' ? new Mp4OutputFormat({ fastStart: 'in-memory' }) : new WebMOutputFormat(),
    target: new BufferTarget(),
  });
  const picture = new CanvasSource(canvas, { codec: format.video, bitrate: BITRATE, keyFrameInterval: 3 });
  const sound = new AudioBufferSource({ codec: format.audio, bitrate: 128_000 });
  output.addVideoTrack(picture, { frameRate: FPS });
  output.addAudioTrack(sound);
  try {
    await output.start();
    await sound.add(audio);
    sound.close();
    const frames = Math.floor(show.duration * FPS);
    for (let i = 0; i < frames; i++) {
      signal.throwIfAborted();
      show.draw(g, SIZE, i / FPS);
      await picture.add(i / FPS, 1 / FPS);
      if (i % 10 === 0) {
        progress(i / frames);
        await new Promise((resolve) => setTimeout(resolve));
      }
    }
    picture.close();
    await output.finalize();
  } catch (error) {
    if (output.state !== 'finalized') await output.cancel();
    throw error;
  }
  const { buffer } = output.target;
  return buffer ? { blob: new Blob([buffer], { type: `video/${format.extension}` }), extension: format.extension } : null;
}
