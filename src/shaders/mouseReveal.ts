// Mouse Reveal Effect - Interactive cursor-based reveal

export const mouseRevealVertexShader = `
  varying vec2 vUv;
  
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const mouseRevealFragmentShader = `
  uniform sampler2D uPhotoTexture;
  uniform sampler2D uMaskTexture;
  uniform vec2 uMousePosition;
  uniform float uRevealRadius;
  uniform bool uIsRevealing;
  
  varying vec2 vUv;
  
  void main() {
    vec4 photoColor = texture2D(uPhotoTexture, vUv);
    vec4 maskColor = texture2D(uMaskTexture, vUv);
    
    float dist = distance(vUv, uMousePosition);
    float revealFactor = smoothstep(uRevealRadius, uRevealRadius - 0.05, dist);
    
    // Show mask by default, reveal photo on mouse proximity
    vec4 finalColor = mix(maskColor, photoColor, uIsRevealing ? revealFactor : 0.0);
    
    gl_FragColor = finalColor;
  }
`;
