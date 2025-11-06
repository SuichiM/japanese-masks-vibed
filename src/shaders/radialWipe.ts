// Radial Wipe Effect - Clock-hand sweep reveal

export const radialWipeVertexShader = `
  varying vec2 vUv;
  
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const radialWipeFragmentShader = `
  uniform sampler2D uPhotoTexture;
  uniform sampler2D uMaskTexture;
  uniform float uSweepAngle;
  
  varying vec2 vUv;
  
  #define PI 3.14159265359
  
  void main() {
    vec4 photoColor = texture2D(uPhotoTexture, vUv);
    vec4 maskColor = texture2D(uMaskTexture, vUv);
    
    // Calculate angle from center
    vec2 centered = vUv - vec2(0.5, 0.5);
    float angle = atan(centered.y, centered.x) + PI; // 0 to 2PI
    
    // Smooth transition at sweep edge
    float edgeSmooth = smoothstep(uSweepAngle - 0.1, uSweepAngle + 0.1, angle);
    float maskOpacity = maskColor.a * edgeSmooth;
    vec3 blended = mix(photoColor.rgb, maskColor.rgb, maskOpacity);
    
    gl_FragColor = vec4(blended, 1.0);
  }
`;
