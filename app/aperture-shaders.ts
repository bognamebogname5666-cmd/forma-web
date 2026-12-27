export const vertex = `
  varying vec3 localPoint;
  varying vec3 surface;
  void main() {
    localPoint = position;
    surface = normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;

// Studio strip lights reflected in turned metal. Broad reflections follow the
// viewing angle, fine circular tool marks stay attached to the spinning part.
export const metal = `
  varying vec3 localPoint;
  varying vec3 surface;
  uniform float rotation;
  uniform float finish;

  float grain(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z) - .5;
  }

  float strip(float a, float center, float width) {
    float gap = 1. - cos(a - center);
    return exp(-gap / (width * width));
  }

  void main() {
    float r = length(localPoint.xy);
    float a = atan(localPoint.y, localPoint.x);
    vec3 n = normalize(surface);
    float edge = dot(n.xy, localPoint.xy / r);
    float face = abs(n.z);
    float inner = step(.75, r) * (1. - step(.887, r));
    float t = a + rotation + .16 * sin(rotation * 2. + r * 6.) + edge * .22;
    float track = r + localPoint.z * .68;
    float lines = grain(vec2(floor(track * 790.), floor(a * 10.)));
    float brush = grain(floor(vec2(track * 1680., a * 53.)));
    float speckle = grain(floor(localPoint.xy * 700.));
    float streak = sin(51. * a + r * 12.) * .026 + sin(19. * a) * .035;
    float textureGain = 1. + .14 * lines + .09 * brush + .06 * speckle + streak;

    vec3 amber = vec3(1., .64, .34);
    vec3 silver = vec3(.87, .90, 1.);
    float hot = strip(t, .46, .23) + .86 * strip(t, 2.66, .21);
    float soft = strip(t, .37, .53) + strip(t, 2.8, .44);
    float cool = strip(t, 1.67, .27) + .72 * strip(t, -1.19, .38);
    float key = strip(t, .11, .078) + .58 * strip(t, -1.92, .091);
    float moving = strip(a, -.35, .15) + .7 * strip(a, 2.04, .17);

    vec3 color = vec3(.036, .034, .037);
    color += silver * (.13 * cool + .10 * moving);
    color += amber * (.047 * soft + .56 * key + .08 * hot);
    color += inner * amber * (.57 * strip(t, 2.11, .13) + .41 * strip(t, -2.61, .12));
    color *= .43 + .57 * face;
    if (finish == 1.) {
      float depth = smoothstep(-.106, .11, localPoint.z);
      color = amber * (.058 + .14 * soft + hot * (.45 + .38 * depth) + .09 * moving);
      color += vec3(1., .84, .56) * hot * hot * (.28 + .2 * sin(28. * localPoint.z));
      color *= .65 + .35 * sin(depth * 3.14);
    }
    if (finish == 2.) {
      color = amber * (.1 + .47 * soft + hot) + .44 * hot;
    }
    if (finish == 3.) color *= .24;

    float chamfer = 4. * face * (1. - face);
    color += chamfer * (silver * (.055 + .24 * cool) + amber * (.57 * hot + .37 * key));
    color *= textureGain;
    gl_FragColor = vec4(color, 1.);
  }
`;

export const glass = `
  varying vec3 localPoint;
  uniform float rotation;
  void main() {
    vec2 p = localPoint.xy;
    float d = length(p);
    float axis = p.y + p.x * (.175 + .07 * sin(rotation)) - .16;
    float beam = 1. - smoothstep(.058, .078, abs(axis));
    float falloff = smoothstep(-.65, .62, p.x);
    float glow = exp(-abs(axis) * 4.) * falloff;
    float rim = smoothstep(.6, .765, d);
    vec3 color = vec3(.065, .046, .03) + vec3(.08, .053, .034) * (1. - rim);
    color += vec3(1., .59, .29) * (.34 * glow + .19 * beam * falloff);
    color *= 1. - .32 * rim;
    gl_FragColor = vec4(color, 1.);
  }
`;
