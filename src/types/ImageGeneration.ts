export interface ImageGenerationRequest {
  prompt: string;
  model: string;
  size: string;
  guidance_scale: number;
  seed: number;
}

export interface ImageGenerationData {
  b64_json: string;
  type: string;
}

export interface ImageGenerationResponse {
  data: ImageGenerationData[];
  created: number;
}