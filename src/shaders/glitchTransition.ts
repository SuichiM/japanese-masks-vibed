// Glitch Transition Effect - Digital glitch aesthetic

export const glitchTransitionVertexShader = `
  varying vec2 vUv;
  
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const glitchTransitionFragmentShader = `
  uniform sampler2D uPhotoTexture;
  uniform sampler2D uMaskTexture;
  uniform float uGlitchIntensity;
  uniform float uTime;
  
  varying vec2 vUv;
  
  // Hash function for random values
  float hash(float n) {
    return fract(sin(n) * 43758.5453);
  }
  
  void main() {
    vec2 uv = vUv;
    
    // Horizontal glitch offset
    float glitchLine = floor(uv.y * 20.0 + uTime * 2.0);
    float glitchOffset = (hash(glitchLine) - 0.5) * uGlitchIntensity * 0.1;
    uv.x += glitchOffset;
    
    // RGB split effect
    float splitAmount = uGlitchIntensity * 0.02;
    vec4 photoR = texture2D(uPhotoTexture, uv + vec2(splitAmount, 0.0));
    vec4 photoG = texture2D(uPhotoTexture, uv);
    vec4 photoB = texture2D(uPhotoTexture, uv - vec2(splitAmount, 0.0));
    
    vec4 maskColor = texture2D(uMaskTexture, uv);
    
    // Combine RGB channels
    vec4 photoColor = vec4(photoR.r, photoG.g, photoB.b, photoG.a);
    
    // Apply mask with glitch intensity
    float mixFactor = smoothstep(0.0, 1.0, uGlitchIntensity);
    float maskOpacity = maskColor.a * mixFactor;
    vec3 blended = mix(photoColor.rgb, maskColor.rgb, maskOpacity);
    
    // Add scanlines
    float scanline = sin(uv.y * 800.0 + uTime * 10.0) * 0.04 * uGlitchIntensity;
    blended += scanline;
    
    gl_FragColor = vec4(blended, 1.0);
  }
`;
