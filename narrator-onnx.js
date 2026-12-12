import { Tensor as RuntimeTensor } from "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/esm/ort.wasm.min.js";
export * from "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/esm/ort.wasm.min.js";

export class Tensor extends RuntimeTensor {
  constructor(type, data, dimensions) {
    // The phonemizer has a larger alphabet than Riccardo's 130-symbol model.
    // Use Riccardo's padding token for unsupported symbols and keep the input length.
    const phonemes = type === "int64" && dimensions?.length === 2;
    if (phonemes) data = Array.from(data, id => id >= 0 && id < 130 ? id : 0);
    super(type, data, dimensions);
  }
}
