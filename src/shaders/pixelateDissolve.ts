// Pixelate Dissolve Effect - Blocky pixel transition

export const pixelateDissolveVertexShader = `
  varying vec2 vUv;
  
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const pixelateDissolveFragmentShader = `
  uniform sampler2D uPhotoTexture;
  uniform sampler2D uMaskTexture;
  uniform float uPixelSize;
  uniform float uDissolveProgress;
  
  varying vec2 vUv;
  
  // Simple hash function for pseudo-random values
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  
  void main() {
    // Pixelate the UV coordinates
    vec2 pixelatedUv = floor(vUv / uPixelSize) * uPixelSize;
    
    vec4 photoColor = texture2D(uPhotoTexture, pixelatedUv);
    vec4 maskColor = texture2D(uMaskTexture, pixelatedUv);
    
    // Random dissolve based on pixel position
    float randomValue = hash(pixelatedUv);
    float dissolveFactor = step(randomValue, uDissolveProgress);
    
    float maskOpacity = maskColor.a * dissolveFactor;
    vec3 blended = mix(photoColor.rgb, maskColor.rgb, maskOpacity);
    
    gl_FragColor = vec4(blended, 1.0);
  }
`;
