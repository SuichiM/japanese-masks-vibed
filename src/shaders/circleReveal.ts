// Circle Reveal Effect - Click-triggered expanding circle

export const circleRevealVertexShader = `
  varying vec2 vUv;
  
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const circleRevealFragmentShader = `
  uniform sampler2D uPhotoTexture;
  uniform sampler2D uMaskTexture;
  uniform vec2 uClickPosition;
  uniform float uRevealProgress;
  uniform bool uIsRevealing;
  
  varying vec2 vUv;
  
  void main() {
    vec4 photoColor = texture2D(uPhotoTexture, vUv);
    vec4 maskColor = texture2D(uMaskTexture, vUv);
    
    float dist = distance(vUv, uClickPosition);
    float revealFactor = smoothstep(uRevealProgress + 0.05, uRevealProgress, dist);
    
    // Show mask by default, reveal photo from click point
    vec4 finalColor = mix(photoColor, maskColor, uIsRevealing ? revealFactor : 1.0);
    
    gl_FragColor = finalColor;
  }
`;
