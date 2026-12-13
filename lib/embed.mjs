import { AutoProcessor, CLIPVisionModelWithProjection, RawImage } from '@xenova/transformers';
const MODEL = 'Xenova/clip-vit-base-patch32';
let proc, model;
export async function embed(image) {
  proc ??= await AutoProcessor.from_pretrained(MODEL);
  model ??= await CLIPVisionModelWithProjection.from_pretrained(MODEL);
  const { image_embeds } = await model(await proc(image));
  return Array.from(image_embeds.normalize().data);
}
export const embedBuffer = buf => RawImage.fromBlob(new Blob([buf])).then(embed);
