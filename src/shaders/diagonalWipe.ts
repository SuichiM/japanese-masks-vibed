// Diagonal Wipe Effect - Corner-to-corner reveal

export const diagonalWipeVertexShader = `
  varying vec2 vUv;
  
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const diagonalWipeFragmentShader = `
  uniform sampler2D uPhotoTexture;
  uniform sampler2D uMaskTexture;
  uniform float uWipeProgress;
  
  varying vec2 vUv;
  
  void main() {
    vec4 photoColor = texture2D(uPhotoTexture, vUv);
    vec4 maskColor = texture2D(uMaskTexture, vUv);
    
    // Diagonal wipe from top-left to bottom-right
    float diagonal = (vUv.x + vUv.y) * 0.5;
    float edge = smoothstep(uWipeProgress - 0.05, uWipeProgress + 0.05, diagonal);
    float maskOpacity = maskColor.a * edge;
    vec3 blended = mix(photoColor.rgb, maskColor.rgb, maskOpacity);
    
    gl_FragColor = vec4(blended, 1.0);
  }
`;
