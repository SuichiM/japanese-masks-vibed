// Wipe Reveal Effect - Horizontal curtain wipe

export const wipeRevealVertexShader = `
  varying vec2 vUv;
  
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const wipeRevealFragmentShader = `
  uniform sampler2D uPhotoTexture;
  uniform sampler2D uMaskTexture;
  uniform float uWipeProgress;
  
  varying vec2 vUv;
  
  void main() {
    vec4 photoColor = texture2D(uPhotoTexture, vUv);
    vec4 maskColor = texture2D(uMaskTexture, vUv);
    
    // Horizontal wipe with smooth edge
    float edge = smoothstep(uWipeProgress - 0.05, uWipeProgress + 0.05, vUv.x);
    vec4 finalColor = mix(photoColor, maskColor, edge);
    
    gl_FragColor = finalColor;
  }
`;
