import * as THREE from 'three';

export function createDitherOverlayMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uResolution: { value: new THREE.Vector2(1, 1) },
      uIntensity: { value: 0.03 },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec2 uResolution;
      uniform float uIntensity;
      uniform float uTime;
      varying vec2 vUv;

      // Bayer 4x4 matrix for ordered dithering
      float bayerDither(vec2 position) {
        int x = int(mod(position.x, 4.0));
        int y = int(mod(position.y, 4.0));
        int index = x + y * 4;

        float matrix[16];
        matrix[0]  = 0.0 / 16.0;   matrix[1]  = 8.0 / 16.0;
        matrix[2]  = 2.0 / 16.0;   matrix[3]  = 10.0 / 16.0;
        matrix[4]  = 12.0 / 16.0;  matrix[5]  = 4.0 / 16.0;
        matrix[6]  = 14.0 / 16.0;  matrix[7]  = 6.0 / 16.0;
        matrix[8]  = 3.0 / 16.0;   matrix[9]  = 11.0 / 16.0;
        matrix[10] = 1.0 / 16.0;   matrix[11] = 9.0 / 16.0;
        matrix[12] = 15.0 / 16.0;  matrix[13] = 7.0 / 16.0;
        matrix[14] = 13.0 / 16.0;  matrix[15] = 5.0 / 16.0;

        for (int i = 0; i < 16; i++) {
          if (i == index) return matrix[i];
        }
        return 0.0;
      }

      void main() {
        vec2 pixelCoord = vUv * uResolution;
        float dither = bayerDither(pixelCoord);
        float noise = fract(sin(dot(vUv + uTime * 0.001, vec2(12.9898, 78.233))) * 43758.5453);

        float alpha = (dither * 0.9 + noise * 0.9) * uIntensity;
        gl_FragColor = vec4(vec3(1.0), alpha);
      }
    `,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
}
