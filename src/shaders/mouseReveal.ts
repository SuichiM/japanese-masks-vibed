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
    
    // Show photo, apply mask where mouse is (if revealing)
    float maskOpacity = maskColor.a * (uIsRevealing ? revealFactor : 0.0);
    vec3 blended = mix(photoColor.rgb, maskColor.rgb, maskOpacity);
    
    gl_FragColor = vec4(blended, 1.0);
  }
`;
