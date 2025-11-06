// Zoom Reveal Effect - Scale from center

export const zoomRevealVertexShader = `
  varying vec2 vUv;
  
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const zoomRevealFragmentShader = `
  uniform sampler2D uPhotoTexture;
  uniform sampler2D uMaskTexture;
  uniform float uZoomProgress;
  uniform vec2 uZoomCenter;
  
  varying vec2 vUv;
  
  void main() {
    vec4 maskColor = texture2D(uMaskTexture, vUv);
    
    // Calculate zoomed UV coordinates
    vec2 centered = vUv - uZoomCenter;
    float scale = mix(0.1, 1.0, uZoomProgress);
    vec2 zoomedUv = uZoomCenter + (centered / scale);
    
    // Check if zoomed UV is within bounds
    if (zoomedUv.x < 0.0 || zoomedUv.x > 1.0 || zoomedUv.y < 0.0 || zoomedUv.y > 1.0) {
      gl_FragColor = maskColor;
      return;
    }
    
    vec4 photoColor = texture2D(uPhotoTexture, zoomedUv);
    
    // Apply mask with zoom effect
    float maskOpacity = maskColor.a * uZoomProgress;
    vec3 blended = mix(photoColor.rgb, maskColor.rgb, maskOpacity);
    
    gl_FragColor = vec4(blended, 1.0);
  }
`;
