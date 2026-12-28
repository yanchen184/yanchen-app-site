// 壓縮 GLB：貼圖轉 WebP、頂點用 meshopt。用法：node pack.mjs <輸入.glb> <輸出.glb>
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { meshopt, prune, resample, textureCompress } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';

const [src, out] = process.argv.slice(2);
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(src);
await doc.transform(resample(), prune(), textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 82 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(out, doc);
