import { Group, LatheGeometry, Material, Mesh, Vector2 } from "three";

type Profile = [radius: number, depth: number][];
export type Finish = "graphite" | "bronze" | "polish" | "recess";

// Closed radial sections, in units of the outer radius. The optical axis is Z.
export function apertureModel(materials: Record<Finish, Material>) {
  const rotor = new Group();
  function turn(name: string, finish: Finish, section: Profile) {
    const points = section.map(([radius, depth]) => new Vector2(radius, depth));
    points.push(points[0]);
    const geometry = new LatheGeometry(points, 256);
    geometry.rotateX(Math.PI / 2);
    const ring = new Mesh(geometry, materials[finish]);
    ring.name = name;
    rotor.add(ring);
  }

  turn("Outer bezel", "graphite", [
    [.997, -.094], [1, -.084], [1, .083], [.999, .092], [.995, .098],
    [.989, .1], [.978, .101], [.911, .101], [.903, .1], [.898, .096],
    [.896, .09], [.896, -.09], [.901, -.097], [.988, -.097],
  ]);
  turn("Copper lining", "bronze", [
    [.896, -.093], [.896, .093], [.893, .097], [.889, .095],
    [.887, .09], [.886, .082], [.881, -.07], [.876, -.088], [.87, -.094],
    [.873, -.1], [.89, -.1],
  ]);
  turn("Inner retaining ring", "graphite", [
    [.88, -.15], [.88, -.103], [.876, -.097], [.871, -.095],
    [.864, -.095], [.801, -.095], [.795, -.096], [.79, -.101],
    [.788, -.108], [.788, -.154], [.794, -.16], [.875, -.16],
  ]);
  turn("Diamond cut edge", "polish", [
    [.884, -.102], [.881, -.092], [.877, -.09], [.873, -.09], [.87, -.099],
  ]);
  turn("Inner groove", "recess", [
    [.789, -.19], [.789, -.103], [.786, -.101], [.783, -.104],
    [.782, -.154], [.779, -.16], [.759, -.16], [.757, -.165], [.757, -.19],
  ]);
  turn("Fine copper inlay", "bronze", [
    [.78, -.166], [.779, -.158], [.776, -.156], [.773, -.158], [.772, -.166],
  ]);
  return rotor;
}
