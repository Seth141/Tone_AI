import * as THREE from 'three';

/**
 * Outer glass shell.
 * Visible on cream backgrounds via a cool blue-grey tint that contrasts with
 * the warm cream background, plus a pronounced dark Fresnel rim.
 */
export function createGlassMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime:         { value: 0 },
      uBaseColor:    { value: new THREE.Color(0.72, 0.76, 0.82) },  // cool blue-grey body
      uRimColor:     { value: new THREE.Color(0.18, 0.20, 0.25) },  // dark ink rim
      uSpecColor:    { value: new THREE.Color(1.00, 0.98, 0.96) },  // cream specular
      uFresnelPower: { value: 2.8 },
      uBaseOpacity:  { value: 0.18 },
      uRimOpacity:   { value: 0.70 },
      uGlowColor:    { value: new THREE.Color(0.90, 0.82, 0.60) },  // warm amber glow
      uGlowStrength: { value: 0.0 },  // updated each frame from luminosity
    },
    vertexShader: /* glsl */`
      varying vec3 vNormal;
      varying vec3 vViewDir;

      void main() {
        vec4 mvPos  = modelViewMatrix * vec4(position, 1.0);
        vNormal     = normalize(normalMatrix * normal);
        vViewDir    = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */`
      uniform float uTime;
      uniform vec3  uBaseColor;
      uniform vec3  uRimColor;
      uniform vec3  uSpecColor;
      uniform float uFresnelPower;
      uniform float uBaseOpacity;
      uniform float uRimOpacity;
      uniform vec3  uGlowColor;
      uniform float uGlowStrength;

      varying vec3 vNormal;
      varying vec3 vViewDir;

      void main() {
        // Fresnel — bright at grazing angles (rim), transparent at center
        float NdotV  = clamp(dot(normalize(vViewDir), normalize(vNormal)), 0.0, 1.0);
        float fresnel = pow(1.0 - NdotV, uFresnelPower);

        // Key light specular
        vec3  lightDir = normalize(vec3(0.5, 0.8, 0.6));
        float spec     = pow(max(dot(reflect(-lightDir, vNormal), vViewDir), 0.0), 48.0);

        // Slow glow pulse
        float pulse = sin(uTime * 0.35) * 0.5 + 0.5;

        vec3  col   = mix(uBaseColor, uRimColor, fresnel);
              col  += uSpecColor * spec * 0.3;
              col  += uGlowColor * uGlowStrength * pulse * (1.0 - fresnel * 0.5);
        float alpha = mix(uBaseOpacity, uRimOpacity, fresnel);

        gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
      }
    `,
    transparent: true,
    side:        THREE.FrontSide,
    depthWrite:  false,
  });
}

/**
 * Inner volumetric glow — BackSide sphere slightly smaller than the shell.
 * FIX: uses dot(normal, viewDir) instead of length(position).
 * On a BackSide sphere all vertices are at radius 1.0 so length() is always 1.0 → zero glow.
 * The correct approach is to use the view-alignment to give centre-bright, edge-dark glow.
 */
export function createInnerGlowMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime:      { value: 0 },
      uColor:     { value: new THREE.Color(0.95, 0.85, 0.60) },  // warm amber/ivory
      uIntensity: { value: 0.55 },
    },
    vertexShader: /* glsl */`
      varying vec3 vNormal;
      varying vec3 vViewDir;

      void main() {
        vec4 mvPos  = modelViewMatrix * vec4(position, 1.0);
        // BackSide: Three.js already flips normals, so this stays as-is
        vNormal     = normalize(normalMatrix * normal);
        vViewDir    = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */`
      uniform float uTime;
      uniform vec3  uColor;
      uniform float uIntensity;

      varying vec3 vNormal;
      varying vec3 vViewDir;

      float hash(vec3 p) {
        return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
      }

      void main() {
        // For a BackSide sphere viewed from outside:
        // vNormal (already flipped by Three.js) points inward.
        // dot(vNormal, vViewDir) > 0 when normal roughly faces camera = sphere centre region.
        // This gives a bright centre glow that fades toward the rim.
        float alignment = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);

        // Smooth centre falloff
        float glow = pow(alignment, 0.6) * uIntensity;

        // Animated noise wisps
        float n = hash(vNormal * 4.0 + uTime * 0.08);
        glow   *= 0.6 + n * 0.4;

        // Slow breathe
        float pulse = sin(uTime * 0.5) * 0.12 + 0.88;
        glow       *= pulse;

        gl_FragColor = vec4(uColor, clamp(glow, 0.0, 0.85));
      }
    `,
    transparent: true,
    side:        THREE.BackSide,
    depthWrite:  false,
  });
}
