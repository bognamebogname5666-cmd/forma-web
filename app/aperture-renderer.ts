import {
  CircleGeometry, Group, Mesh, OrthographicCamera, Scene, ShaderMaterial, WebGLRenderer,
} from "three";
import { apertureModel } from "./aperture-model";
import { glass, metal, vertex } from "./aperture-shaders";

export function createAperture(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) throw new Error("WebGL2 unavailable");
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const camera = new OrthographicCamera(0, 1, 1, 0, .1, 20000);
  camera.position.z = 10000;
  const scene = new Scene();
  const pivot = new Group();
  const rotation = { value: 0 };
  function finish(value: number) {
    return new ShaderMaterial({
      vertexShader: vertex, fragmentShader: metal,
      uniforms: { rotation, finish: { value } },
    });
  }
  const materials = { graphite: finish(0), bronze: finish(1), polish: finish(2), recess: finish(3) };
  const rotor = apertureModel(materials);
  const lens = new Mesh(new CircleGeometry(.76, 192), new ShaderMaterial({
    vertexShader: vertex, fragmentShader: glass, uniforms: { rotation },
  }));
  lens.position.z = -.18;
  pivot.add(rotor, lens);
  scene.add(pivot);

  return {
    resize(width: number, height: number, pixelRatio: number) {
      camera.right = width;
      camera.top = height;
      camera.updateProjectionMatrix();
      renderer.setSize(Math.round(width * pixelRatio), Math.round(height * pixelRatio), false);
    },
    render(x: number, y: number, diameter: number, angle: number) {
      pivot.position.set(x, camera.top - y, 0);
      pivot.scale.setScalar(diameter / 2);
      pivot.rotation.set(-.84 + .064 * Math.sin(angle), 0, .68 + .09 * Math.sin(angle * 2), "ZXY");
      rotor.rotation.z = rotation.value = -angle;
      renderer.render(scene, camera);
    },
    dispose() {
      for (const child of rotor.children) {
        if (child instanceof Mesh) child.geometry.dispose();
      }
      for (const material of Object.values(materials)) material.dispose();
      lens.geometry.dispose();
      lens.material.dispose();
      renderer.dispose();
    },
  };
}
