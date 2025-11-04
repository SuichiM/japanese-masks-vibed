// Fade Transition Effect - Simple cross-fade

export const fadeTransitionVertexShader = `
  varying vec2 vUv;
  
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const fadeTransitionFragmentShader = `
  uniform sampler2D uPhotoTexture;
  uniform sampler2D uMaskTexture;
  uniform float uFadeProgress;
  
  varying vec2 vUv;
  
  void main() {
    vec4 photoColor = texture2D(uPhotoTexture, vUv);
    vec4 maskColor = texture2D(uMaskTexture, vUv);
    
    // Simple linear interpolation between mask and photo
    vec4 finalColor = mix(maskColor, photoColor, uFadeProgress);
    
    gl_FragColor = finalColor;
  }
`;
