// Fade Transition Effect - Reveals masked version of photo

export const fadeTransitionVertexShader = `
  varying vec2 vUv;
  
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const fadeTransitionFragmentShader = `
  uniform sampler2D uPhotoTexture;      // Original photo
  uniform sampler2D uMaskTexture;       // Photo WITH mask overlaid (composited)
  uniform float uFadeProgress;
  
  varying vec2 vUv;
  
  void main() {
    vec4 originalPhoto = texture2D(uPhotoTexture, vUv);
    vec4 maskedPhoto = texture2D(uMaskTexture, vUv);
    
    // Blend from original photo to masked version based on progress
    vec4 blended = mix(originalPhoto, maskedPhoto, uFadeProgress);
    
    gl_FragColor = blended;
  }
`;
