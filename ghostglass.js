// ghostglass.js: the faint glass that the digestive, kidney and reproductive simulators use for everything around a focused
// structure (focus mode "ghost": "Surroundings faint"). It used to be a flat pink-gray tint at 7 to 10 percent: where bowel
// loops, liver and stomach lay behind each other the tints stacked into gray slabs with hard edges, and the vessel views of
// the digestive simulator showed a gray block over the pelvis. This glass is clear where a surface faces the camera and
// visible only along its rim (Fresnel), so each organ reads as a thin shell: loops of bowel become rings, the liver an outline,
// and nothing stacks into a slab. real3d.js leaves a ShaderMaterial alone, so the look is the same with and without it.
//   ghostMaterial(THREE, {color, opacity, clippingPlanes}) -> a material to swap in for a part's own (keep the part's material
//   in userData, as the simulators do, and compare by identity: `mesh.material === GHOST` still tells a ghosted part).
export function ghostMaterial(THREE, {color = 0xd8c4bc, opacity = 0.1, clippingPlanes = null} = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: {col: {value: new THREE.Color(color)}, op: {value: opacity}},
    vertexShader: 'varying vec3 vN, vV;\n#include <clipping_planes_pars_vertex>\n' +
      'void main() { vN = normalize(normalMatrix * normal); vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); vV = -mvPosition.xyz; gl_Position = projectionMatrix * mvPosition;\n#include <clipping_planes_vertex>\n}',
    fragmentShader: 'uniform vec3 col; uniform float op; varying vec3 vN, vV;\n#include <clipping_planes_pars_fragment>\n' +
      'void main() {\n#include <clipping_planes_fragment>\n' +
      '  float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));\n' +          // 0 facing the camera, 1 at the rim
      '  float a = op * (0.22 + 2.2 * pow(f, 2.6));\n' +                        // a tenth of the tint in the middle, the rim about 2.4 times as strong
      '  gl_FragColor = vec4(col * (0.8 + 0.4 * f), clamp(a, 0.0, 1.0));\n}',
    transparent: true, depthWrite: false, side: THREE.FrontSide, clipping: !!clippingPlanes, clippingPlanes: clippingPlanes || null});
  m.name = 'ghost glass'; m.userData.ghostGlass = true;
  // the simulators read and set these as on a standard material
  Object.defineProperty(m, 'color', {get() { return this.uniforms.col.value; }, enumerable: true});
  Object.defineProperty(m, 'opacity', {get() { return this.uniforms.op.value; }, set(v) { if (this.uniforms) this.uniforms.op.value = v; }, enumerable: true, configurable: true});
  return m;
}
