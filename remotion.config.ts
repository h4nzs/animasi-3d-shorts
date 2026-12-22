import { Config } from '@remotion/cli/config';

// 2 tab Chromium agar render lebih cepat; turunkan ke 1 bila RAM terasa penuh
Config.setConcurrency(2);

// JPEG jauh lebih cepat & hemat I/O disk dibanding PNG
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(80);

// H.264 cepat di-encode dan cocok untuk Reels / TikTok / Shorts
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setCrf(23); // 23 = seimbang tajam & ringan; gunakan 28 untuk draft

// Software WebGL stabil di Linux tanpa GPU diskrit
Config.setChromiumOpenGlRenderer('swangle');

// Selalu timpa file output lama tanpa konfirmasi
Config.setOverwriteOutput(true);
