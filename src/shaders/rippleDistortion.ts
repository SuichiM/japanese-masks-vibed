// Ripple Distortion Effect - Water ripple reveal

export const rippleDistortionVertexShader = `
  varying vec2 vUv;
  
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const rippleDistortionFragmentShader = `
  uniform sampler2D uPhotoTexture;
  uniform sampler2D uMaskTexture;
  uniform vec2 uRippleCenter;
  uniform float uRippleTime;
  uniform float uRippleIntensity;
  
  varying vec2 vUv;
  
  void main() {
    vec4 maskColor = texture2D(uMaskTexture, vUv);
    
    // Calculate distance from ripple center
    float dist = distance(vUv, uRippleCenter);
    
    // Create ripple wave
    float wave = sin((dist - uRippleTime * 0.5) * 30.0) * uRippleIntensity * (1.0 - dist);
    
    // Distort UV coordinates
    vec2 distortedUv = vUv + normalize(vUv - uRippleCenter) * wave * 0.02;
    
    vec4 photoColor = texture2D(uPhotoTexture, distortedUv);
    
    // Apply mask in ripple area
    float revealRadius = uRippleTime * 0.3;
    float revealFactor = smoothstep(revealRadius - 0.1, revealRadius, dist);
    
    float maskOpacity = maskColor.a * revealFactor;
    vec3 blended = mix(photoColor.rgb, maskColor.rgb, maskOpacity);
    
    gl_FragColor = vec4(blended, 1.0);
  }
`;
