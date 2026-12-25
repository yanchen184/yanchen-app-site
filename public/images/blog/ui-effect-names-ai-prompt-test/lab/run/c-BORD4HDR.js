import{a as Aa,b as Oa}from"./c-K5K75P3W.js";import{b as on}from"./c-427Z5ASM.js";var Re=on(Oa(),1),G=on(Aa(),1);function nn(e){let t=e.replace("#","");(t.length===3||t.length===4)&&(t=t.split("").map(a=>a+a).join(""));let n=t.length>=8?parseInt(t.slice(6,8),16)/255:1;return[parseInt(t.slice(0,2),16)/255,parseInt(t.slice(2,4),16)/255,parseInt(t.slice(4,6),16)/255,n]}function Hn(e,t,n){e/=255,t/=255,n/=255;let a=Math.max(e,t,n),o=Math.min(e,t,n),i=a-o,r=0,l=a===0?0:i/a;return i!==0&&(a===e?r=((t-n)/i+6)%6:a===t?r=(n-e)/i+2:r=(e-t)/i+4,r/=6),[r,l,a]}function Xn(e,t,n){let a=Math.floor(e*6),o=e*6-a,i=n*(1-t),r=n*(1-o*t),l=n*(1-(1-o)*t),s=0,c=0,u=0;switch(a%6){case 0:s=n,c=l,u=i;break;case 1:s=r,c=n,u=i;break;case 2:s=i,c=n,u=l;break;case 3:s=i,c=r,u=n;break;case 4:s=l,c=i,u=n;break;case 5:s=n,c=i,u=r;break}return[Math.round(s*255),Math.round(c*255),Math.round(u*255)]}var Ba=66,Ia=66,Fa=1500,La=1,an=16,Pa=96,Ua=2,Na=0;var za=1;var xt={colorBack:"#00000000",speed:1,repetition:1.5,softness:.05,shiftRed:.3,shiftBlue:.3,distortion:.1,contour:.4,angle:90,shape:Na,scale:1,rotation:0,offsetX:0,offsetY:0,originX:.5,originY:.5,worldWidth:0,worldHeight:0,fit:za},Da={name:"chromatic",modes:{dark:{...xt,colorTint:"#88ccff2e",shiftRed:.75,shiftBlue:.75,repetition:2,softness:.09,shaderOpacity:1},light:{...xt,colorTint:"#66b0ff99",shiftRed:.6,shiftBlue:.6,shaderOpacity:1}}},$a={name:"silver",modes:{dark:{...xt,colorTint:"#ffffff66",shaderOpacity:.88},light:{...xt,colorTint:"#ffffff40",shaderOpacity:1}}},Va={name:"gold",modes:{dark:{...xt,colorTint:"#ffcc55cc",speed:.85,shaderOpacity:.92},light:{...xt,colorTint:"#f7d488aa",shaderOpacity:1}}},Yn={chromatic:Da,silver:$a,gold:Va},Ga=`
#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846
`,Wa=`
vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}
`,Ha=`
  color += 1. / 256. * (fract(sin(dot(.014 * gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453123) - .5);
`,Xa=`
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
    -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1;
  i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
    + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy),
      dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
`,Ya=`#version 300 es
precision mediump float;

uniform sampler2D u_image;
uniform float u_imageAspectRatio;

uniform vec2 u_resolution;
uniform float u_time;

uniform vec4 u_colorBack;
uniform vec4 u_colorTint;

uniform float u_softness;
uniform float u_repetition;
uniform float u_shiftRed;
uniform float u_shiftBlue;
uniform float u_distortion;
uniform float u_contour;
uniform float u_angle;

uniform float u_shape;
uniform bool u_isImage;

in vec2 v_objectUV;
in vec2 v_responsiveUV;
in vec2 v_responsiveBoxGivenSize;
in vec2 v_imageUV;

out vec4 fragColor;

${Ga}
${Wa}
${Xa}

float getColorChanges(float c1, float c2, float stripe_p, vec3 w, float blur, float bump, float tint) {

  float ch = mix(c2, c1, smoothstep(.0, 2. * blur, stripe_p));

  float border = w[0];
  ch = mix(ch, c2, smoothstep(border, border + 2. * blur, stripe_p));

  if (u_isImage == true) {
    bump = smoothstep(.2, .8, bump);
  }
  border = w[0] + .4 * (1. - bump) * w[1];
  ch = mix(ch, c1, smoothstep(border, border + 2. * blur, stripe_p));

  border = w[0] + .5 * (1. - bump) * w[1];
  ch = mix(ch, c2, smoothstep(border, border + 2. * blur, stripe_p));

  border = w[0] + w[1];
  ch = mix(ch, c1, smoothstep(border, border + 2. * blur, stripe_p));

  float gradient_t = (stripe_p - w[0] - w[1]) / w[2];
  float gradient = mix(c1, c2, smoothstep(0., 1., gradient_t));
  ch = mix(ch, gradient, smoothstep(border, border + .5 * blur, stripe_p));

  // Tint color is applied with color burn blending
  ch = mix(ch, 1. - min(1., (1. - ch) / max(tint, 0.0001)), u_colorTint.a);
  return ch;
}

float getImgFrame(vec2 uv, float th) {
  float frame = 1.;
  frame *= smoothstep(0., th, uv.y);
  frame *= 1.0 - smoothstep(1. - th, 1., uv.y);
  frame *= smoothstep(0., th, uv.x);
  frame *= 1.0 - smoothstep(1. - th, 1., uv.x);
  return frame;
}

float blurEdge3x3(sampler2D tex, vec2 uv, vec2 dudx, vec2 dudy, float radius, float centerSample) {
  vec2 texel = 1.0 / vec2(textureSize(tex, 0));
  vec2 r = radius * texel;

  float w1 = 1.0, w2 = 2.0, w4 = 4.0;
  float norm = 16.0;
  float sum = w4 * centerSample;

  sum += w2 * textureGrad(tex, uv + vec2(0.0, -r.y), dudx, dudy).r;
  sum += w2 * textureGrad(tex, uv + vec2(0.0, r.y), dudx, dudy).r;
  sum += w2 * textureGrad(tex, uv + vec2(-r.x, 0.0), dudx, dudy).r;
  sum += w2 * textureGrad(tex, uv + vec2(r.x, 0.0), dudx, dudy).r;

  sum += w1 * textureGrad(tex, uv + vec2(-r.x, -r.y), dudx, dudy).r;
  sum += w1 * textureGrad(tex, uv + vec2(r.x, -r.y), dudx, dudy).r;
  sum += w1 * textureGrad(tex, uv + vec2(-r.x, r.y), dudx, dudy).r;
  sum += w1 * textureGrad(tex, uv + vec2(r.x, r.y), dudx, dudy).r;

  return sum / norm;
}

float lst(float edge0, float edge1, float x) {
  return clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
}

void main() {

  const float firstFrameOffset = 2.8;
  float t = .3 * (u_time + firstFrameOffset);

  vec2 uv = v_imageUV;
  vec2 dudx = dFdx(v_imageUV);
  vec2 dudy = dFdy(v_imageUV);
  vec4 img = textureGrad(u_image, uv, dudx, dudy);

  if (u_isImage == false) {
    uv = v_objectUV + .5;
    uv.y = 1. - uv.y;
  }

  float cycleWidth = u_repetition;
  float edge = 0.;
  float contOffset = 1.;

  vec2 rotatedUV = uv - vec2(.5);
  float angle = (-u_angle + 70.) * PI / 180.;
  float cosA = cos(angle);
  float sinA = sin(angle);
  rotatedUV = vec2(
  rotatedUV.x * cosA - rotatedUV.y * sinA,
  rotatedUV.x * sinA + rotatedUV.y * cosA
  ) + vec2(.5);

  if (u_isImage == true) {
    float edgeRaw = img.r;
    edge = blurEdge3x3(u_image, uv, dudx, dudy, 6., edgeRaw);
    edge = pow(edge, 1.6);
    edge *= mix(0.0, 1.0, smoothstep(0.0, 0.4, u_contour));
  } else {
    if (u_shape < 1.) {
      // full-fill on canvas
      vec2 borderUV = v_responsiveUV + .5;
      float ratio = v_responsiveBoxGivenSize.x / v_responsiveBoxGivenSize.y;
      vec2 mask = min(borderUV, 1. - borderUV);
      vec2 pixel_thickness = min(250. / v_responsiveBoxGivenSize, vec2(.5));
      float maskX = smoothstep(0.0, pixel_thickness.x, mask.x);
      float maskY = smoothstep(0.0, pixel_thickness.y, mask.y);
      maskX = pow(maskX, .25);
      maskY = pow(maskY, .25);
      edge = clamp(1. - maskX * maskY, 0., 1.);

      uv = v_responsiveUV;
      if (ratio > 1.) {
        uv.y /= ratio;
      } else {
        uv.x *= ratio;
      }
      uv += .5;
      uv.y = 1. - uv.y;

      cycleWidth *= 2.;
      contOffset = 1.5;

    } else if (u_shape < 2.) {
      // circle
      vec2 shapeUV = uv - .5;
      shapeUV *= .67;
      edge = pow(clamp(3. * length(shapeUV), 0., 1.), 18.);
    } else if (u_shape < 3.) {
      // daisy
      vec2 shapeUV = uv - .5;
      shapeUV *= 1.68;

      float r = length(shapeUV) * 2.;
      float a = atan(shapeUV.y, shapeUV.x) + .2;
      r *= (1. + .05 * sin(3. * a + 2. * t));
      float f = abs(cos(a * 3.));
      edge = smoothstep(f, f + .7, r);
      edge *= edge;

      uv *= .8;
      cycleWidth *= 1.6;

    } else if (u_shape < 4.) {
      // diamond
      vec2 shapeUV = uv - .5;
      shapeUV = rotate(shapeUV, .25 * PI);
      shapeUV *= 1.42;
      shapeUV += .5;
      vec2 mask = min(shapeUV, 1. - shapeUV);
      vec2 pixel_thickness = vec2(.15);
      float maskX = smoothstep(0.0, pixel_thickness.x, mask.x);
      float maskY = smoothstep(0.0, pixel_thickness.y, mask.y);
      maskX = pow(maskX, .25);
      maskY = pow(maskY, .25);
      edge = clamp(1. - maskX * maskY, 0., 1.);
    } else if (u_shape < 5.) {
      // metaballs
      vec2 shapeUV = uv - .5;
      shapeUV *= 1.3;
      edge = 0.;
      for (int i = 0; i < 5; i++) {
        float fi = float(i);
        float speed = 1.5 + 2./3. * sin(fi * 12.345);
        float angle = -fi * 1.5;
        vec2 dir1 = vec2(cos(angle), sin(angle));
        vec2 dir2 = vec2(cos(angle + 1.57), sin(angle + 1.));
        vec2 traj = .4 * (dir1 * sin(t * speed + fi * 1.23) + dir2 * cos(t * (speed * 0.7) + fi * 2.17));
        float d = length(shapeUV + traj);
        edge += pow(1.0 - clamp(d, 0.0, 1.0), 4.0);
      }
      edge = 1. - smoothstep(.65, .9, edge);
      edge = pow(edge, 4.);
    }

    edge = mix(smoothstep(.9 - 2. * fwidth(edge), .9, edge), edge, smoothstep(0.0, 0.4, u_contour));

  }

  float opacity = 0.;
  if (u_isImage == true) {
    opacity = img.g;
    float frame = getImgFrame(v_imageUV, 0.);
    opacity *= frame;
  } else {
    opacity = 1. - smoothstep(.9 - 2. * fwidth(edge), .9, edge);
    if (u_shape < 2.) {
      edge = 1.2 * edge;
    } else if (u_shape < 5.) {
      edge = 1.8 * pow(edge, 1.5);
    }
  }

  float diagBLtoTR = rotatedUV.x - rotatedUV.y;
  float diagTLtoBR = rotatedUV.x + rotatedUV.y;

  vec3 color = vec3(0.);
  vec3 color1 = vec3(.98, 0.98, 1.);
  vec3 color2 = vec3(.1, .1, .1 + .1 * smoothstep(.7, 1.3, diagTLtoBR));

  vec2 grad_uv = uv - .5;

  float dist = length(grad_uv + vec2(0., .2 * diagBLtoTR));
  grad_uv = rotate(grad_uv, (.25 - .2 * diagBLtoTR) * PI);
  float direction = grad_uv.x;

  float bump = pow(1.8 * dist, 1.2);
  bump = 1. - bump;
  bump *= pow(uv.y, .3);


  float thin_strip_1_ratio = .12 / cycleWidth * (1. - .4 * bump);
  float thin_strip_2_ratio = .07 / cycleWidth * (1. + .4 * bump);
  float wide_strip_ratio = (1. - thin_strip_1_ratio - thin_strip_2_ratio);

  float thin_strip_1_width = cycleWidth * thin_strip_1_ratio;
  float thin_strip_2_width = cycleWidth * thin_strip_2_ratio;

  float noise = snoise(uv - t);

  edge += (1. - edge) * u_distortion * noise;

  direction += diagBLtoTR;
  float contour = 0.;
  direction -= 2. * noise * diagBLtoTR * (smoothstep(0., 1., edge) * (1.0 - smoothstep(0., 1., edge)));
  direction *= mix(1., 1. - edge, smoothstep(.5, 1., u_contour));
  direction -= 1.7 * edge * smoothstep(.5, 1., u_contour);
  direction += .2 * pow(u_contour, 4.) * (1.0 - smoothstep(0., 1., edge));

  bump *= clamp(pow(uv.y, .1), .3, 1.);
  direction *= (.1 + (1.1 - edge) * bump);

  direction *= (.4 + .6 * (1.0 - smoothstep(.5, 1., edge)));
  direction += .18 * (smoothstep(.1, .2, uv.y) * (1.0 - smoothstep(.2, .4, uv.y)));
  direction += .03 * (smoothstep(.1, .2, 1. - uv.y) * (1.0 - smoothstep(.2, .4, 1. - uv.y)));

  direction *= (.5 + .5 * pow(uv.y, 2.));
  direction *= cycleWidth;
  direction -= t;


  float colorDispersion = (1. - bump);
  colorDispersion = clamp(colorDispersion, 0., 1.);
  float dispersionRed = colorDispersion;
  dispersionRed += .03 * bump * noise;
  dispersionRed += 5. * (smoothstep(-.1, .2, uv.y) * (1.0 - smoothstep(.1, .5, uv.y))) * (smoothstep(.4, .6, bump) * (1.0 - smoothstep(.4, 1., bump)));
  dispersionRed -= diagBLtoTR;

  float dispersionBlue = colorDispersion;
  dispersionBlue *= 1.3;
  dispersionBlue += (smoothstep(0., .4, uv.y) * (1.0 - smoothstep(.1, .8, uv.y))) * (smoothstep(.4, .6, bump) * (1.0 - smoothstep(.4, .8, bump)));
  dispersionBlue -= .2 * edge;

  dispersionRed *= (u_shiftRed / 20.);
  dispersionBlue *= (u_shiftBlue / 20.);

  float blur = 0.;
  float rExtraBlur = 0.;
  float gExtraBlur = 0.;
  if (u_isImage == true) {
    float softness = 0.05 * u_softness;
    blur = softness + .5 * smoothstep(1., 10., u_repetition) * smoothstep(.0, 1., edge);
    float smallCanvasT = 1.0 - smoothstep(100., 500., min(u_resolution.x, u_resolution.y));
    blur += smallCanvasT * smoothstep(.0, 1., edge);
    rExtraBlur = softness * (0.05 + .1 * (u_shiftRed / 20.) * bump);
    gExtraBlur = softness * 0.05 / max(0.001, abs(1. - diagBLtoTR));
  } else {
    blur = u_softness / 15. + .3 * contour;
  }

  vec3 w = vec3(thin_strip_1_width, thin_strip_2_width, wide_strip_ratio);
  w[1] -= .02 * smoothstep(.0, 1., edge + bump);
  float stripe_r = fract(direction + dispersionRed);
  float r = getColorChanges(color1.r, color2.r, stripe_r, w, blur + fwidth(stripe_r) + rExtraBlur, bump, u_colorTint.r);
  float stripe_g = fract(direction);
  float g = getColorChanges(color1.g, color2.g, stripe_g, w, blur + fwidth(stripe_g) + gExtraBlur, bump, u_colorTint.g);
  float stripe_b = fract(direction - dispersionBlue);
  float b = getColorChanges(color1.b, color2.b, stripe_b, w, blur + fwidth(stripe_b), bump, u_colorTint.b);

  color = vec3(r, g, b);
  color *= opacity;

  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  color = color + bgColor * (1. - opacity);
  opacity = opacity + u_colorBack.a * (1. - opacity);

  ${Ha}

  fragColor = vec4(color, opacity);
}
`,qa=`#version 300 es
precision mediump float;

layout(location = 0) in vec4 a_position;

uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform float u_imageAspectRatio;
uniform float u_originX;
uniform float u_originY;
uniform float u_worldWidth;
uniform float u_worldHeight;
uniform float u_fit;
uniform float u_scale;
uniform float u_rotation;
uniform float u_offsetX;
uniform float u_offsetY;

out vec2 v_objectUV;
out vec2 v_objectBoxSize;
out vec2 v_responsiveUV;
out vec2 v_responsiveBoxGivenSize;
out vec2 v_patternUV;
out vec2 v_patternBoxSize;
out vec2 v_imageUV;

vec3 getBoxSize(float boxRatio, vec2 givenBoxSize) {
  vec2 box = vec2(0.);
  // fit = none
  box.x = boxRatio * min(givenBoxSize.x / boxRatio, givenBoxSize.y);
  float noFitBoxWidth = box.x;
  if (u_fit == 1.) { // fit = contain
    box.x = boxRatio * min(u_resolution.x / boxRatio, u_resolution.y);
  } else if (u_fit == 2.) { // fit = cover
    box.x = boxRatio * max(u_resolution.x / boxRatio, u_resolution.y);
  }
  box.y = box.x / boxRatio;
  return vec3(box, noFitBoxWidth);
}

void main() {
  gl_Position = a_position;

  vec2 uv = gl_Position.xy * .5;
  vec2 boxOrigin = vec2(.5 - u_originX, u_originY - .5);
  vec2 givenBoxSize = vec2(u_worldWidth, u_worldHeight);
  givenBoxSize = max(givenBoxSize, vec2(1.)) * u_pixelRatio;
  float r = u_rotation * 3.14159265358979323846 / 180.;
  mat2 graphicRotation = mat2(cos(r), sin(r), -sin(r), cos(r));
  vec2 graphicOffset = vec2(-u_offsetX, u_offsetY);


  // ===================================================

  float fixedRatio = 1.;
  vec2 fixedRatioBoxGivenSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );

  v_objectBoxSize = getBoxSize(fixedRatio, fixedRatioBoxGivenSize).xy;
  vec2 objectWorldScale = u_resolution.xy / v_objectBoxSize;

  v_objectUV = uv;
  v_objectUV *= objectWorldScale;
  v_objectUV += boxOrigin * (objectWorldScale - 1.);
  v_objectUV += graphicOffset;
  v_objectUV /= u_scale;
  v_objectUV = graphicRotation * v_objectUV;

  // ===================================================

  v_responsiveBoxGivenSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );
  float responsiveRatio = v_responsiveBoxGivenSize.x / v_responsiveBoxGivenSize.y;
  vec2 responsiveBoxSize = getBoxSize(responsiveRatio, v_responsiveBoxGivenSize).xy;
  vec2 responsiveBoxScale = u_resolution.xy / responsiveBoxSize;

  v_responsiveUV = uv;
  v_responsiveUV *= responsiveBoxScale;
  v_responsiveUV += boxOrigin * (responsiveBoxScale - 1.);
  v_responsiveUV += graphicOffset;
  v_responsiveUV /= u_scale;
  v_responsiveUV.x *= responsiveRatio;
  v_responsiveUV = graphicRotation * v_responsiveUV;
  v_responsiveUV.x /= responsiveRatio;

  // ===================================================

  float patternBoxRatio = givenBoxSize.x / givenBoxSize.y;
  vec2 patternBoxGivenSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );
  patternBoxRatio = patternBoxGivenSize.x / patternBoxGivenSize.y;

  vec3 boxSizeData = getBoxSize(patternBoxRatio, patternBoxGivenSize);
  v_patternBoxSize = boxSizeData.xy;
  float patternBoxNoFitBoxWidth = boxSizeData.z;
  vec2 patternBoxScale = u_resolution.xy / v_patternBoxSize;

  v_patternUV = uv;
  v_patternUV += graphicOffset / patternBoxScale;
  v_patternUV += boxOrigin;
  v_patternUV -= boxOrigin / patternBoxScale;
  v_patternUV *= u_resolution.xy;
  v_patternUV /= u_pixelRatio;
  if (u_fit > 0.) {
    v_patternUV *= (patternBoxNoFitBoxWidth / v_patternBoxSize.x);
  }
  v_patternUV /= u_scale;
  v_patternUV = graphicRotation * v_patternUV;
  v_patternUV += boxOrigin / patternBoxScale;
  v_patternUV -= boxOrigin;
  // x100 is a default multiplier between vertex and fragmant shaders
  // we use it to avoid UV presision issues
  v_patternUV *= .01;

  // ===================================================

  vec2 imageBoxSize;
  if (u_fit == 1.) { // contain
    imageBoxSize.x = min(u_resolution.x / u_imageAspectRatio, u_resolution.y) * u_imageAspectRatio;
  } else if (u_fit == 2.) { // cover
    imageBoxSize.x = max(u_resolution.x / u_imageAspectRatio, u_resolution.y) * u_imageAspectRatio;
  } else {
    imageBoxSize.x = min(10.0, 10.0 / u_imageAspectRatio * u_imageAspectRatio);
  }
  imageBoxSize.y = imageBoxSize.x / u_imageAspectRatio;
  vec2 imageBoxScale = u_resolution.xy / imageBoxSize;

  v_imageUV = uv;
  v_imageUV *= imageBoxScale;
  v_imageUV += boxOrigin * (imageBoxScale - 1.);
  v_imageUV += graphicOffset;
  v_imageUV /= u_scale;
  v_imageUV.x *= u_imageAspectRatio;
  v_imageUV = graphicRotation * v_imageUV;
  v_imageUV.x /= u_imageAspectRatio;

  v_imageUV += .5;
  v_imageUV.y = 1. - v_imageUV.y;
}`,ja=Ya;function rn(e,t,n){let a=e.createShader(t);if(!a)throw new Error("metal-fx: gl.createShader returned null");if(e.shaderSource(a,n),e.compileShader(a),!e.getShaderParameter(a,e.COMPILE_STATUS)){let o=e.getShaderInfoLog(a);throw e.deleteShader(a),new Error(`metal-fx: shader compile failed: ${o??"(no info log)"}`)}return a}function Qa(e,t,n){let a=e.createProgram();if(!a)throw new Error("metal-fx: gl.createProgram returned null");if(e.attachShader(a,t),e.attachShader(a,n),e.linkProgram(a),!e.getProgramParameter(a,e.LINK_STATUS)){let o=e.getProgramInfoLog(a);throw e.deleteProgram(a),new Error(`metal-fx: program link failed: ${o??"(no info log)"}`)}return a}var qn=140,jn=40,Qn=1.6,Jn=1.3,x=null,lt=null;function Ja(){var e;if(lt!==null)return lt;if(typeof document>"u")return lt=!1;try{let t=document.createElement("canvas").getContext("webgl2");lt=!!t,(e=t?.getExtension("WEBGL_lose_context"))==null||e.loseContext()}catch{lt=!1}return lt}var Ro=null;function Ka(e){Ro=e}var Za=["u_resolution","u_time","u_pixelRatio","u_colorBack","u_colorTint","u_repetition","u_softness","u_shiftRed","u_shiftBlue","u_distortion","u_contour","u_angle","u_shape","u_isImage","u_image","u_originX","u_originY","u_worldWidth","u_worldHeight","u_fit","u_scale","u_rotation","u_offsetX","u_offsetY","u_imageAspectRatio"];function sn(e){e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA);let t=rn(e,e.VERTEX_SHADER,qa),n=rn(e,e.FRAGMENT_SHADER,ja),a=Qa(e,t,n);e.useProgram(a);let o=e.createBuffer();if(!o)throw new Error("metal-fx: gl.createBuffer returned null");e.bindBuffer(e.ARRAY_BUFFER,o),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),e.STATIC_DRAW);let i=e.getAttribLocation(a,"a_position");e.enableVertexAttribArray(i),e.vertexAttribPointer(i,2,e.FLOAT,!1,0,0);let r={};for(let s of Za)r[s]=e.getUniformLocation(a,s);let l=e.createTexture();return l&&(e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,l),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array([0,0,0,255])),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),r.u_image&&e.uniform1i(r.u_image,0)),{program:a,buffer:o,uniforms:r,dummyTexture:l}}function Kn(){if(x)return x;let e=Math.min(Ua,typeof window<"u"&&window.devicePixelRatio||1),t=Math.round(Pa*e),n=typeof OffscreenCanvas<"u",a,o;if(n)a=new OffscreenCanvas(t,t),o=a.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1});else{let d=document.createElement("canvas");d.width=t,d.height=t,o=d.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,preserveDrawingBuffer:!0}),a=d}if(!o)throw new Error("metal-fx: WebGL2 not supported");let{program:i,buffer:r,uniforms:l,dummyTexture:s}=sn(o),c=d=>{d.preventDefault(),x&&(x.contextLost=!0)},u=()=>{if(!x)return;let d=sn(x.gl);x.program=d.program,x.buffer=d.buffer,x.uniforms=d.uniforms,x.dummyTexture=d.dummyTexture,x.presetDirty=!0,x.contextLost=!1,Ro?.()};return a.addEventListener("webglcontextlost",c,!1),a.addEventListener("webglcontextrestored",u,!1),x={glCanvas:a,gl:o,program:i,buffer:r,uniforms:l,dummyTexture:s,preset:Yn.chromatic.modes.dark,presetDirty:!0,contextLost:!1,useOffscreen:n,frameBitmap:null,startMs:performance.now(),pausedMs:0,pausedAtMs:null,rafId:0,dpr:e,instances:new Set,frameCount:0,glowQueue:[],glowIdx:0,glowSkip:0,glowPixels:new Uint8Array(t*t*4),glowPixelsW:t,glowPixelsH:t},x}function er(){var e;if(!x)return;let{gl:t,program:n,buffer:a,frameBitmap:o,dummyTexture:i}=x;try{o?.close(),t.deleteBuffer(a),t.deleteProgram(n),i&&t.deleteTexture(i),(e=t.getExtension("WEBGL_lose_context"))==null||e.loseContext()}catch{}x=null}var ln=0;function tr(){if(!x)return;let e=performance.now();if(e-ln<Fa)return;ln=e;let{gl:t,glCanvas:n}=x,a=n.width,o=n.height;(x.glowPixelsW!==a||x.glowPixelsH!==o)&&(x.glowPixelsW=a,x.glowPixelsH=o,x.glowPixels=new Uint8Array(a*o*4)),t.readPixels(0,0,a,o,t.RGBA,t.UNSIGNED_BYTE,x.glowPixels)}var ct={bx:0,by:0};function to(e,t,n){if(!x)return ct.bx=0,ct.by=0,ct;let{glCanvas:a}=x,o=a.width,i=a.height,r=e.dpr,l=e.cssWidth*r,s=e.cssHeight*r,c=qn*r,u=jn*r,d=l*(o/c)/e.shaderScale,m=s*(i/u)/e.shaderScale;d>o&&(d=o),m>i&&(m=i);let p=(o-d)/2,g=(i-m)/2,f=p+t/e.cssWidth*d,y=g+n/e.cssHeight*m;return ct.bx=Math.round(f),ct.by=Math.round(i-1-y),ct}var Se={r:0,g:0,b:0,lum:0,count:0};function Zn(e,t,n,a,o,i){let r=Math.max(1,i|0),l=Math.max(0,a-r),s=Math.min(t,a+r+1),c=Math.max(0,o-r),u=Math.min(n,o+r+1);Se.r=0,Se.g=0,Se.b=0,Se.lum=0,Se.count=0;for(let d=c;d<u;d++){let m=d*t;for(let p=l;p<s;p++){let g=(m+p)*4;Se.r+=e[g],Se.g+=e[g+1],Se.b+=e[g+2],Se.lum+=(.2126*e[g]+.7152*e[g+1]+.0722*e[g+2])/255,Se.count++}}return Se}var ce={r:255,g:255,b:255};function ko(e,t,n,a){if(!x)return 0;let o=to(e,t,n),i=Zn(x.glowPixels,x.glowPixelsW,x.glowPixelsH,o.bx,o.by,a);return i.count>0?i.lum/i.count:0}function ea(e,t,n,a){if(!x)return ce.r=255,ce.g=255,ce.b=255,ce;let o=to(e,t,n),i=Zn(x.glowPixels,x.glowPixelsW,x.glowPixelsH,o.bx,o.by,a);return i.count===0?(ce.r=255,ce.g=255,ce.b=255,ce):(ce.r=i.r/i.count,ce.g=i.g/i.count,ce.b=i.b/i.count,ce)}function or(e,t,n,a){if(!x)return ce.r=255,ce.g=255,ce.b=255,ce;let o=to(e,t,n),{glowPixels:i,glowPixelsW:r,glowPixelsH:l}=x,s=Math.max(1,a|0),c=Math.max(0,o.bx-s),u=Math.min(r,o.bx+s+1),d=Math.max(0,o.by-s),m=Math.min(l,o.by+s+1),p=-1;ce.r=255,ce.g=255,ce.b=255;for(let g=d;g<m;g++){let f=g*r;for(let y=c;y<u;y++){let b=(f+y)*4,v=i[b],h=i[b+1],M=i[b+2],w=Math.max(v,h,M),O=Math.min(v,h,M),L=(w>0?(w-O)/w:0)*(.35+.65*(w/255));L>p&&(p=L,ce.r=v,ce.g=h,ce.b=M)}}return ce}var Ce={r:255,g:255,b:255,lum:0};function nr(e,t,n,a){if(Ce.r=255,Ce.g=255,Ce.b=255,Ce.lum=0,!x)return Ce;let o=to(e,t,n),{glowPixels:i,glowPixelsW:r,glowPixelsH:l}=x,s=Math.max(1,a|0),c=Math.max(0,o.bx-s),u=Math.min(r,o.bx+s+1),d=Math.max(0,o.by-s),m=Math.min(l,o.by+s+1);for(let p=d;p<m;p++){let g=p*r;for(let f=c;f<u;f++){let y=(g+f)*4,b=(.2126*i[y]+.7152*i[y+1]+.0722*i[y+2])/255;b>Ce.lum&&(Ce.lum=b,Ce.r=i[y],Ce.g=i[y+1],Ce.b=i[y+2])}}return Ce}var fo=14,cn=1.5,po={x:0,y:0};function vt(e=512){return{xy:new Float32Array(e*2),n:0}}function wt(e,t,n,a,o,i,r=vt()){o=Math.max(0,Math.min(o,Math.min(n,a)/2));let l=4*(fo+1)+Math.ceil(2*(n+a)/cn)+8;r.xy.length<l*2&&(r.xy=new Float32Array(l*2));let s=r.xy,c=0,u=(p,g)=>{i?(i(p,g,po),s[c*2]=po.x,s[c*2+1]=po.y):(s[c*2]=p,s[c*2+1]=g),c++},d=(p,g,f,y)=>{let b=Math.hypot(f-p,y-g),v=Math.max(1,Math.ceil(b/cn));for(let h=0;h<v;h++){let M=h/v;u(p+(f-p)*M,g+(y-g)*M)}},m=(p,g,f,y)=>{for(let b=0;b<=fo;b++){let v=f+(y-f)*(b/fo);u(p+o*Math.cos(v),g+o*Math.sin(v))}};return d(e+o,t,e+n-o,t),m(e+n-o,t+o,-Math.PI/2,0),d(e+n,t+o,e+n,t+a-o),m(e+n-o,t+a-o,0,Math.PI/2),d(e+n-o,t+a,e+o,t+a),m(e+o,t+a-o,Math.PI/2,Math.PI),d(e,t+a-o,e,t+o),m(e+o,t+o,Math.PI,1.5*Math.PI),r.n=c,r}Ka(()=>{x&&x.instances.size>0&&x.pausedAtMs===null&&Ut()});typeof document<"u"&&document.addEventListener("visibilitychange",()=>{!x||x.pausedAtMs!==null||x.contextLost||(document.hidden?aa():x.instances.size>0&&Ut())});function ar(e){let t=Kn(),n=e.hostCanvas.getContext("2d",{alpha:!0});if(!n)throw new Error("metal-fx: canvas 2D context unavailable");let a=e.scale??1,o={canvas:e.hostCanvas,ctx:n,cssWidth:e.cssWidth,cssHeight:e.cssHeight,cornerRadius:e.cornerRadius,kind:e.kind,ringCssPx:e.ringCssPx??(e.kind==="circle"?2:1)*a,shaderScale:e.shaderScale??(e.kind==="circle"?Jn:Qn)*a,opacityMul:e.opacityMul??1,glowGain:e.glowGain??1,visible:!0,paused:e.paused??!1,everCopied:!1,frozen:null,dpr:typeof window<"u"&&window.devicePixelRatio||1,scale:a,onAfterFrame:e.onAfterFrame,onComposite:e.onComposite,onFirstCopy:e.onFirstCopy,mask:e.mask??null,deform:null,deformLayers:null,overscan:0,cursorLight:null,glowFast:!1,rawCanvas:null,wantRaw:!1,ringCanvas:null,wantRing:!1};return oo(o),t.instances.add(o),t.rafId===0&&t.pausedAtMs===null&&Ut(),o}function rr(e){if(!x)return;x.instances.delete(e);let t=x.glowQueue.indexOf(e);t!==-1&&x.glowQueue.splice(t,1),x.instances.size===0&&(aa(),er())}function ir(e){x&&(x.glowQueue.includes(e)||x.glowQueue.push(e))}function sr(e){if(!x)return;let t=x.glowQueue.indexOf(e);t!==-1&&x.glowQueue.splice(t,1)}function ut(e,t){let n=!1;t.mask!==void 0&&(e.mask=t.mask),t.cssWidth!==void 0&&t.cssWidth!==e.cssWidth&&(e.cssWidth=t.cssWidth,n=!0),t.cssHeight!==void 0&&t.cssHeight!==e.cssHeight&&(e.cssHeight=t.cssHeight,n=!0),t.cornerRadius!==void 0&&(e.cornerRadius=t.cornerRadius),t.scale!==void 0&&(e.scale=t.scale),t.kind!==void 0&&t.kind!==e.kind&&(e.kind=t.kind,t.shaderScale===void 0&&(e.shaderScale=(t.kind==="circle"?Jn:Qn)*e.scale),t.ringCssPx===void 0&&(e.ringCssPx=(t.kind==="circle"?2:1)*e.scale)),t.shaderScale!==void 0&&(e.shaderScale=t.shaderScale),t.ringCssPx!==void 0&&(e.ringCssPx=t.ringCssPx),t.opacityMul!==void 0&&(e.opacityMul=t.opacityMul),t.glowGain!==void 0&&(e.glowGain=t.glowGain),t.paused!==void 0&&t.paused!==e.paused&&(e.paused=t.paused,t.paused?oa(e):e.frozen=null,!t.paused&&x&&x.rafId===0&&x.pausedAtMs===null&&!x.contextLost&&Ut()),n&&oo(e)}function lr(e,t){e.visible=t,t&&x&&x.rafId===0&&x.pausedAtMs===null&&!x.contextLost&&Ut()}function un(e,t,n=null,a=0){let o=ta(e);if(!o)return!1;o.deform=t,o.deformLayers=t?n:null;let i=t?Math.max(0,Math.round(a)):0;return i!==o.overscan&&(o.overscan=i,oo(o)),no(o),!0}function cr(e){return(typeof window<"u"&&window.devicePixelRatio||1)===e.dpr?!1:(oo(e),no(e),!0)}function ur(e){let t=ta(e);t&&no(t)}function ta(e){if(!x)return null;for(let t of x.instances)if(t.canvas===e)return t;return null}var dr=null;function hr(e,t){let n=Kn();n.preset=dr??Yn[e].modes[t],n.presetDirty=!0}var Ze=null;function mr(e){Ze=e}function go(e,t){!Ze||!x||!e.visible||e.paused||x.glowQueue.includes(e)&&(e.glowFast=!!Ze(e,t))}function oo(e){e.dpr=typeof window<"u"&&window.devicePixelRatio||1;let t=e.overscan,n=Math.max(1,Math.round((e.cssWidth+2*t)*e.dpr)),a=Math.max(1,Math.round((e.cssHeight+2*t)*e.dpr));e.canvas.width!==n&&(e.canvas.width=n),e.canvas.height!==a&&(e.canvas.height=a);let o=e.canvas.style;t>0?(o.left=`${-t}px`,o.top=`${-t}px`,o.width=`calc(100% + ${2*t}px)`,o.height=`calc(100% + ${2*t}px)`,o.borderRadius="0"):o.left!==""&&(o.left="",o.top="",o.width="100%",o.height="100%",o.borderRadius="")}function fr(e){let{ctx:t,dpr:n,canvas:a}=e,o=e.ringCssPx*n,i=a.width,r=a.height,l=Math.max(0,(e.cornerRadius-e.ringCssPx)*n);t.save(),t.globalCompositeOperation="destination-out",t.fillStyle="#000",t.beginPath(),t.roundRect(o,o,i-2*o,r-2*o,l),t.fill(),t.restore()}var pr=vt();function Qe(e,t,n,a,o,i,r,l){let{xy:s,n:c}=wt(t,n,a,o,i,r,pr);e.beginPath();for(let u=0;u<c;u++)u===0?e.moveTo(s[0]*l,s[1]*l):e.lineTo(s[u*2]*l,s[u*2+1]*l);e.closePath()}function oa(e){if(!x)return null;let t=x.frameBitmap??x.glCanvas,n=x.glCanvas.width,a=x.glCanvas.height;if(n<1||a<1)return null;let o=e.frozen;o||(o=document.createElement("canvas"),e.frozen=o),(o.width!==n||o.height!==a)&&(o.width=n,o.height=a);let i=o.getContext("2d");return i?(i.clearRect(0,0,n,a),i.drawImage(t,0,0),o):(e.frozen=null,null)}function no(e){var t,n;if(!x)return;let a=(e.paused?e.frozen??oa(e):null)??x.frameBitmap??x.glCanvas,o=e.dpr,i=e.canvas.width,r=e.canvas.height;if(i<1||r<1)return;let l=Math.max(1,Math.round(e.cssWidth*o)),s=Math.max(1,Math.round(e.cssHeight*o)),c=e.overscan*o,u=a.width,d=a.height,m=qn*o,p=jn*o,g=l*(u/m)/e.shaderScale,f=s*(d/p)/e.shaderScale;g>u&&(g=u),f>d&&(f=d);let y=Math.max(0,(u-g)/2),b=Math.max(0,(d-f)/2),v=e.opacityMul*x.preset.shaderOpacity,h=e.ctx;h.clearRect(0,0,i,r);let M=e.deform;if(e.mask){if(v<1&&(h.globalAlpha=v),h.drawImage(a,y,b,g,f,0,0,i,r),v<1&&(h.globalAlpha=1),e.wantRaw){let w=e.rawCanvas;w||(w=document.createElement("canvas"),e.rawCanvas=w),(w.width!==i||w.height!==r)&&(w.width=i,w.height=r);let O=w.getContext("2d");O&&(O.clearRect(0,0,i,r),O.drawImage(e.canvas,0,0))}h.save(),h.globalCompositeOperation="destination-in",h.fillStyle="#000",e.mask(h,i,r,o),h.restore(),h.globalCompositeOperation="source-over"}else if(!M)v<1&&(h.globalAlpha=v),h.drawImage(a,y,b,g,f,0,0,i,r),v<1&&(h.globalAlpha=1),fr(e);else{let w=e.cssWidth,O=e.cssHeight,L=e.cornerRadius,I=e.ringCssPx,B=e.deformLayers;h.save(),h.translate(c,c);let Q=l/g,U=s/f,$=Math.min(u,g*(l+2*c)/l),C=Math.min(d,f*(s+2*c)/s),V=Math.max(0,(u-$)/2),J=Math.max(0,(d-C)/2),q=$*Q,T=C*U;if(v<1&&(h.globalAlpha=v),h.drawImage(a,V,J,$,C,l/2-q/2,s/2-T/2,q,T),v<1&&(h.globalAlpha=1),h.globalCompositeOperation="destination-in",Qe(h,0,0,w,O,L,M,o),h.fillStyle="#000",h.fill(),h.globalCompositeOperation="destination-out",Qe(h,I,I,w-2*I,O-2*I,Math.max(0,L-I),M,o),h.fill(),e.wantRing){let _=e.ringCanvas;_||(_=document.createElement("canvas"),e.ringCanvas=_),(_.width!==i||_.height!==r)&&(_.width=i,_.height=r);let k=_.getContext("2d");k&&(k.setTransform(1,0,0,1,0,0),k.globalCompositeOperation="source-over",k.clearRect(0,0,i,r),k.translate(c,c),v<1&&(k.globalAlpha=v),k.drawImage(a,V,J,$,C,l/2-q/2,s/2-T/2,q,T),k.globalAlpha=1,k.globalCompositeOperation="destination-out",Qe(k,I,I,w-2*I,O-2*I,Math.max(0,L-I),M,o),k.fillStyle="#000",k.fill(),k.globalCompositeOperation="source-over",k.setTransform(1,0,0,1,0,0))}if(B!=null&&B.hairline){let _=B.hairline;h.globalCompositeOperation="destination-over",Qe(h,_.inset,_.inset,w-2*_.inset,O-2*_.inset,Math.max(0,L-_.inset),M,o),h.lineWidth=_.width*o,h.strokeStyle=_.color,h.stroke()}if(B!=null&&B.fill&&(h.globalCompositeOperation="destination-over",Qe(h,0,0,w,O,L,M,o),h.fillStyle=B.fill,h.fill()),B!=null&&B.rim){let _=B.rim;h.globalCompositeOperation="source-over",h.save(),Qe(h,0,0,w,O,L,M,o),h.clip();let k=_.inset+_.width/2;Qe(h,k,k,w-2*k,O-2*k,Math.max(0,L-k),M,o),h.lineWidth=_.width*o,h.strokeStyle=_.color,h.stroke(),h.restore()}h.restore(),h.globalCompositeOperation="source-over"}if((t=e.onComposite)==null||t.call(e),e.onFirstCopy){let w=e.onFirstCopy;e.onFirstCopy=void 0,w()}(n=e.onAfterFrame)==null||n.call(e)}function gr(){if(!x)return;let{gl:e,uniforms:t,preset:n,glCanvas:a,dpr:o}=x;t.u_resolution&&e.uniform2f(t.u_resolution,a.width,a.height),t.u_pixelRatio&&e.uniform1f(t.u_pixelRatio,o),t.u_colorBack&&e.uniform4fv(t.u_colorBack,nn(n.colorBack)),t.u_colorTint&&e.uniform4fv(t.u_colorTint,nn(n.colorTint)),t.u_repetition&&e.uniform1f(t.u_repetition,n.repetition),t.u_softness&&e.uniform1f(t.u_softness,n.softness),t.u_shiftRed&&e.uniform1f(t.u_shiftRed,n.shiftRed),t.u_shiftBlue&&e.uniform1f(t.u_shiftBlue,n.shiftBlue),t.u_distortion&&e.uniform1f(t.u_distortion,n.distortion),t.u_contour&&e.uniform1f(t.u_contour,n.contour),t.u_angle&&e.uniform1f(t.u_angle,n.angle),t.u_shape&&e.uniform1f(t.u_shape,n.shape),t.u_isImage&&e.uniform1i(t.u_isImage,0),t.u_imageAspectRatio&&e.uniform1f(t.u_imageAspectRatio,1),t.u_originX&&e.uniform1f(t.u_originX,n.originX),t.u_originY&&e.uniform1f(t.u_originY,n.originY),t.u_worldWidth&&e.uniform1f(t.u_worldWidth,n.worldWidth),t.u_worldHeight&&e.uniform1f(t.u_worldHeight,n.worldHeight),t.u_fit&&e.uniform1f(t.u_fit,n.fit),t.u_scale&&e.uniform1f(t.u_scale,n.scale),t.u_rotation&&e.uniform1f(t.u_rotation,n.rotation),t.u_offsetX&&e.uniform1f(t.u_offsetX,n.offsetX),t.u_offsetY&&e.uniform1f(t.u_offsetY,n.offsetY),x.presetDirty=!1}function xr(e){if(!x)return;let{gl:t,uniforms:n,preset:a,glCanvas:o}=x,i=(e-x.startMs-x.pausedMs)/1e3*a.speed;t.viewport(0,0,o.width,o.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),x.presetDirty&&gr(),n.u_time&&t.uniform1f(n.u_time,i),t.drawArrays(t.TRIANGLES,0,6),x.frameCount++}var dn=0;function na(e){var t;if(!x)return;if(x.contextLost){x.rafId=0;return}let n=!1;for(let a of x.instances)if(a.visible&&(!a.paused||!a.everCopied)){n=!0;break}if(!n){x.rafId=0;return}if(x.rafId=requestAnimationFrame(na),e-dn<Ba){if(Ze)for(let a of x.glowQueue)a.glowFast&&a.visible&&!a.paused&&(a.glowFast=!!Ze(a,e));return}dn=e,xr(e),tr(),x.useOffscreen&&((t=x.frameBitmap)==null||t.close(),x.frameBitmap=x.glCanvas.transferToImageBitmap());for(let a of x.instances)a.visible&&(a.paused&&a.everCopied||(no(a),a.everCopied=!0));if(Ze&&x.glowQueue.length>0&&++x.glowSkip%La===0)for(let a of x.glowQueue)a.visible&&!a.paused&&(a.glowFast=!!Ze(a,e))}function Ut(){!x||x.rafId!==0||(x.rafId=requestAnimationFrame(na))}function aa(){x&&(x.rafId!==0&&cancelAnimationFrame(x.rafId),x.rafId=0)}var To={linear:e=>e,smoothstep:e=>e*e*(3-2*e)};function St(e,t,n,a=To.linear){return{from:e,to:t,dur:n,ease:a,startMs:-1,val:e,done:!1}}function Ct(e,t){e.startMs=t,e.val=e.from,e.done=!1}function hn(e,t){if(e.done||e.startMs<0)return e.val;let n=Math.min(1,(t-e.startMs)/e.dur);return e.val=e.from+(e.to-e.from)*e.ease(n),n>=1&&(e.done=!0),e.val}var vr=Object.freeze({haloOpMul:2,extraIntensity:3.51,peakOp:.85,baseOp:.34,inset:1.5,extraOutward:1,wanderRange:15,wanderLerp:.0075,fadeRate:.00875,lumLo:.08,lumHi:.32,minDwellMs:1500,relocFadeMs:300,relocFadeOutMs:450,pointGain:2.5,haloHalfLen:7.8,extraHalfLen:9.13952/3,haloStrokeXl:26.4,haloStrokeLg:15.6,haloStrokeMd:7.2,haloStrokeSm:3,haloBlurXl:8.4,haloBlurLg:4.8,haloBlurMd:2.1,haloBlurSm:.9,haloOpXl:.385,haloOpLg:.595,haloOpMd:.7,haloOpSm:.7,extraStrokeOuter:4/3,extraStrokeCore:2/3,extraBlurOuter:2/3,extraBlurCore:1.35/3,extraFadeR:13/3,extraOpOuter:.85}),R={...vr},mn=new Set;function wr(e){return mn.add(e),()=>{mn.delete(e)}}var br=Object.freeze({enabled:!0,reach:56,fadeMs:200,cursor:!0,cursorDistance:186,cursorStrength:3.35,cursorDiffuse:1.4,cursorFalloff:37,cursorDepth:.4,cursorEdge:0,cursorReach:11.5,cursorBlur:.5,cursorZoom:3,spill:!1,spillRadius:48,spillStrength:.55,spillOffset:.35,spillLumGain:.7,spillSaturation:1.3,spillInside:.5,spillBlur:0,catchLight:!1,catchFollow:.25,catchGain:1}),Rt={...br};var gt=null,Qt=null,fn=0;function yr(){let e=window.devicePixelRatio||1;return fn>0?fn/e:1}function ra(e,t){if(!Me||!gt)return;let n=yr(),a=(e-gt.hotX*n).toFixed(2),o=(t-gt.hotY*n).toFixed(2);Me.style.transform=n===1?`translate3d(${a}px,${o}px,0)`:`translate3d(${a}px,${o}px,0) scale(${n.toFixed(4)})`}var ia=!1,sa=0,Wt=0,Ht=null,Xt={x:0,y:0},Yt=null,pn=0;function Mr(e,t,n,a,o){if(Yt&&pn===n&&Yt.length===a*o)return Yt;let i=document.createElement("canvas");i.width=a,i.height=o;let r=i.getContext("2d",{willReadFrequently:!0});if(!r)return null;r.scale(n,n),r.drawImage(e,0,0,t.width,t.height);let l=r.getImageData(0,0,a,o).data,s=new Uint8ClampedArray(a*o);for(let c=0,u=3;c<s.length;c++,u+=4)s[c]=l[u]>=128?255:0;return Yt=s,pn=n,s}function gn(e,t,n,a){let o=e.getImageData(0,0,t,n),i=o.data;for(let r=0,l=0,s=3;r<n;r++)for(let c=0;c<t;c++,l++,s+=4){let u=i[s];if(u===0)continue;let d=a(c,r,l);i[s]=d>=1?u:d<=0?0:u*d}e.putImageData(o,0,0)}function _r(e,t){if(!Ht)return 0;let n=-1/0;for(let a=0;a<Ht.length;a+=2){let o=Ht[a]*e+Ht[a+1]*t;o>n&&(n=o)}return n===-1/0?0:n}var Et=0,bt=!1,et=0,Eo=0,Te=Number.NaN,We=Number.NaN,Bt=0,It=0,Je=0,Ke=0,ie=null,Y={d:0,nx:0,ny:0,k:1,left:0,top:0},xo={x:0,y:0},Be={r:255,g:255,b:255},Le=null,Ao="",Oo=-1,Bo=-1,Ft=!1;function Sr(){Et++,Rr()}function Cr(){Et=Math.max(0,Et-1),Et===0&&kr()}var kt=e=>typeof window.matchMedia=="function"&&window.matchMedia(e).matches;function xn(){if(ia||performance.now()<sa||!gt||!Qt||kt("(prefers-reduced-motion: reduce)")||kt("(forced-colors: active)")||!kt("(pointer: fine)")||!kt("(hover: hover)"))return!1;let e=window.visualViewport;return!(e&&Math.abs(e.scale-1)>.001)}function Rr(){bt||Et===0||typeof document>"u"||kt("(pointer: fine)")&&(bt=!0,document.addEventListener("pointermove",la,{passive:!0}),document.addEventListener("pointerleave",He),document.addEventListener("pointercancel",He),document.addEventListener("keydown",ca,{passive:!0}),document.addEventListener("visibilitychange",He),window.addEventListener("blur",He))}function kr(){bt&&(bt=!1,document.removeEventListener("pointermove",la),document.removeEventListener("pointerleave",He),document.removeEventListener("pointercancel",He),document.removeEventListener("keydown",ca),document.removeEventListener("visibilitychange",He),window.removeEventListener("blur",He),et!==0&&(cancelAnimationFrame(et),et=0),ie&&(ie.cursorLight=null,ie=null),Je=0,Ke=0,Le&&(Le.remove(),Le=null,Ao="",Oo=-1,Bo=-1,Ft=!1),ot(),Me&&(Me.remove(),Me=null))}var Io=!0,$o=!1;function la(e){Io=e.pointerType==="mouse"||e.pointerType==="",$o=!1,Te=Bt=e.clientX,We=It=e.clientY,Lt&&Me&&(Io&&da(Te,We)?ra(Te,We):ot()),ua()}function ca(){$o=!0,ot()}function He(){Te=We=Number.NaN,ua()}function ua(){!bt||et!==0||(Eo=performance.now(),et=requestAnimationFrame(ha))}function Tr(e,t,n,a,o,i,r){let l=i==="circle"?Math.min(n,a)/2:Math.max(0,Math.min(o,Math.min(n,a)/2)),s=n/2,c=a/2,u=Math.max(0,n/2-l),d=Math.max(0,a/2-l),m=Math.max(-u,Math.min(u,e-s)),p=Math.max(-d,Math.min(d,t-c)),g=e-s-m,f=t-c-p,y=Math.hypot(g,f);if(y>1e-6)return r.x=s+m+g/y*l,r.y=c+p+f/y*l,y-l;let b=e,v=n-e,h=t,M=a-t,w=Math.min(b,v,h,M);return w===b?(r.x=0,r.y=t):w===v?(r.x=n,r.y=t):w===h?(r.x=e,r.y=0):(r.x=e,r.y=a),-w}var Me=null,Ve=null,Fo=null,ge=null,Tt=null,vn=!1,wn=0,bn=0,yn=0,Lt=!1,pt=!1,Lo="",Fe=null,At="",Er=/^(INPUT|TEXTAREA|SELECT)$/,Po=new WeakMap,Mn=0,Uo=null;function Ar(e){let t=e;for(;t&&t!==document.body;){if(Er.test(t.tagName)||t.isContentEditable)return!0;t=t.parentElement}return!1}function Or(){if(Me)return!0;let e=document.createElement("div");e.className="metal-fx-cursor",e.setAttribute("aria-hidden","true"),e.style.cssText="position:fixed;left:0;top:0;pointer-events:none;z-index:2147483001;will-change:transform;transform-origin:0 0;display:none";let t=document.createElement("canvas");t.style.display="block",e.appendChild(t),document.body.appendChild(e);let n=t.getContext("2d"),a=document.createElement("canvas"),o=a.getContext("2d");return!n||!o?(e.remove(),!1):(Me=e,Ve=t,Fo=n,ge=a,Tt=o,!0)}function da(e,t,n=!1){let a=performance.now();if(!n&&pt&&a-Mn<12)return!0;Mn=a;let o=document.elementFromPoint(e,t);if(!o)return No(),!1;if(o===Uo&&pt)return!0;Uo=o;let i=Po.get(o);if(i===void 0){if(i=!Ar(o),i){let r=getComputedStyle(o).cursor;i=r==="auto"||r==="default"||r==="none"}Po.set(o,i)}if(!i)return No(),!1;if(!pt){let r=document.documentElement;Lo=r.style.cursor,r.style.cursor="none",pt=!0}return o!==Fe&&(Fe&&(Fe.style.cursor=At,Fe=null,At=""),getComputedStyle(o).cursor!=="none"&&(Fe=o,At=o.style.cursor,o.style.cursor="none")),!0}function No(){Fe&&(Fe.isConnected&&(Fe.style.cursor=At),Fe=null,At=""),pt&&(document.documentElement.style.cursor=Lo,pt=!1,Lo=""),Uo=null,Po=new WeakMap}function ot(){No(),Me&&Lt&&(Me.style.display="none",Lt=!1)}function Br(e,t,n){if(!Fo||!Tt||!Ve||!ge||!Me||!gt||!Qt)return;let a=gt,o=Math.min(3,window.devicePixelRatio||1);if((o!==wn||a.width!==bn||a.height!==yn)&&(wn=o,bn=a.width,yn=a.height,Ve.width=ge.width=Math.ceil(a.width*o),Ve.height=ge.height=Math.ceil(a.height*o),Ve.style.width=`${a.width}px`,Ve.style.height=`${a.height}px`),!vn&&(Tt=ge.getContext("2d",{willReadFrequently:!0}),vn=!0,!Tt))return;let i=Fo,r=Tt,l=a.width,s=a.height;i.setTransform(1,0,0,1,0,0),i.clearRect(0,0,Ve.width,Ve.height),i.scale(o,o),i.drawImage(Qt,0,0,l,s);let c=Y.left+Y.nx*Y.k,u=Y.top+Y.ny*Y.k,d=Bt-a.hotX+Xt.x,m=It-a.hotY+Xt.y,p=c-d,g=u-m,f=Math.hypot(p,g),y=f>.01?p/f:1,b=f>.01?g/f:0,v=_r(y,b)+t.cursorEdge,h=Math.max(0,f-v),M=Math.max(1,t.cursorFalloff),w=1/(1+h/M*(h/M)),O=e.cssWidth/2,L=e.cssHeight/2,I=O-Y.nx,B=L-Y.ny,Q=Math.hypot(I,B)||1,U=e.mask?0:e.ringCssPx*.5+1,$=Y.nx+I/Q*U,C=Y.ny+B/Q*U,V=nr(e,$,C,4),J=V.lum,q=V.r,T=V.g,_=V.b,k=t.cursorStrength*w*n,oe=t.cursorDiffuse*w*(.5+.5*Math.min(1,J/.5))*n;if(f>.01&&k+oe>.005){let K=p/f,ee=g/f,P=Math.atan2(ee,K),F=Math.max(.1,Math.min(1,t.cursorDepth)),N=Xt.x+v*K,z=Xt.y+v*ee,D=Math.max(1,t.cursorReach);if(r.setTransform(1,0,0,1,0,0),r.clearRect(0,0,ge.width,ge.height),r.scale(o,o),k>.005){r.save(),r.filter=t.cursorBlur>0?`blur(${t.cursorBlur}px)`:"none";let se=Math.max(1,t.cursorZoom);r.translate(N,z),r.rotate(P),r.scale(-1,1),r.translate((f-v)*F,0),r.rotate(-P),r.scale(se,se);let le=e.overscan,ne=Y.k,he=Math.max(1,Math.ceil(k));r.globalAlpha=Math.min(1,k/he),r.globalCompositeOperation="lighter";let ue=e.mask&&e.rawCanvas?e.rawCanvas:e.canvas;for(let W=0;W<he;W++)r.drawImage(ue,-(Y.nx+le)*ne,-(Y.ny+le)*ne,(e.cssWidth+2*le)*ne,(e.cssHeight+2*le)*ne);r.restore();let ae=1/o,A=1/D;gn(r,ge.width,ge.height,(W,H)=>{let re=-(((W+.5)*ae-N)*K+((H+.5)*ae-z)*ee);return re<=0?1:1-re*A})}if(oe>.005){let se=Math.max(q,T,_)||1,le=Math.round(q*255/se),ne=Math.round(T*255/se),he=Math.round(_*255/se),ue=D*1.2,ae=r.createLinearGradient(N+.5*K,z+.5*ee,N-ue*K,z-ue*ee),A=Math.min(1,oe);ae.addColorStop(0,`rgba(${le},${ne},${he},${A.toFixed(3)})`),ae.addColorStop(.45,`rgba(${le},${ne},${he},${(A*.4).toFixed(3)})`),ae.addColorStop(1,`rgba(${le},${ne},${he},0)`),r.globalCompositeOperation="lighter",r.fillStyle=ae,r.fillRect(0,0,l,s),r.globalCompositeOperation="source-over"}let de=Mr(Qt,a,o,ge.width,ge.height);de&&gn(r,ge.width,ge.height,(se,le,ne)=>de[ne]===0?0:1),i.globalCompositeOperation="lighter",i.drawImage(ge,0,0,l,s),i.globalCompositeOperation="source-over"}ra(Bt,It),Lt||(Me.style.display="",Lt=!0)}function Ir(){if(Le)return Le;let e=document.createElement("div");return e.className="metal-fx-cursor-spill",e.setAttribute("aria-hidden","true"),e.style.cssText="position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000;border-radius:50%;mix-blend-mode:plus-lighter;will-change:transform,opacity;opacity:0;display:none",document.body.appendChild(e),Le=e,e}function zo(){!Le||!Ft||(Le.style.display="none",Le.style.opacity="0",Ft=!1)}function ha(e){if(et=0,!bt)return;let t=performance.now();try{Fr(e)}catch(n){ia=!0,ot(),zo(),ie&&(ie.cursorLight=null,ie=null),typeof console<"u"&&console.warn("metal-fx: cursor light disabled after error",n);return}performance.now()-t>6?++Wt>=20&&(Wt=0,sa=performance.now()+5e3,ot()):Wt>0&&Wt--}function Fr(e){let t=Rt,n=Math.min(.05,Math.max(.001,(e-Eo)/1e3));Eo=e;let a=null,o=0,i=0;if(t.enabled&&x&&!Number.isNaN(Te)){let l=Number.POSITIVE_INFINITY,s=Math.max(1,t.reach),c=t.cursor&&xn()?Math.max(1,t.cursorDistance):0,u=Math.max(s,c);for(let d of x.instances){if(!d.visible||!d.canvas.isConnected)continue;let m=d.canvas.getBoundingClientRect();if(m.width<=0)continue;let p=d.overscan,g=m.width/(d.cssWidth+2*p),f=m.left+p*g,y=m.top+p*g,b=u*g;if(Te<f-b||Te>f+d.cssWidth*g+b||We<y-b||We>y+d.cssHeight*g+b)continue;let v=(Te-f)/g,h=(We-y)/g,M=Tr(v,h,d.cssWidth,d.cssHeight,d.cornerRadius,d.kind,xo),w=Math.abs(M);w<=u&&w<l&&(l=w,a=d,Y.d=M,Y.nx=xo.x,Y.ny=xo.y,Y.k=g,Y.left=f,Y.top=y)}if(a){if(l<=s){let d=1-l/s;o=d*d*(3-2*d)}l<=c&&(i=Math.min(1,(1-l/c)*3)),a.mask&&(Y.nx=a.cssWidth/2,Y.ny=a.cssHeight/2,a.wantRaw=!0)}}let r=1-Math.exp(-(n*1e3)/(Math.max(1,t.fadeMs)/3));if(Je+=(o-Je)*r,Ke+=(i-Ke)*r,a&&a!==ie&&(ie&&(ie.cursorLight=null,go(ie,e)),ie=a),!a&&Je<.002&&Ke<.002){Je=0,Ke=0,ie&&(ie.cursorLight=null,go(ie,e),ie=null),zo(),ot();return}if(ie){if(t.catchLight){let l=ie.cursorLight??(ie.cursorLight={x:0,y:0,w:0});l.x=Y.nx,l.y=Y.ny,l.w=Je}else ie.cursorLight&&(ie.cursorLight=null);if(go(ie,e),t.cursor&&Ke>.002&&Io&&!$o&&!Number.isNaN(Te)&&xn()&&Or()&&da(Te,We)?Br(ie,t,Ke):ot(),t.spill){let l=Ir(),s=ea(ie,Y.nx,Y.ny,2),c=ko(ie,Y.nx,Y.ny,3),u=Math.max(s.r,s.g,s.b)||1,d=Hn(s.r*255/u,s.g*255/u,s.b*255/u),[m,p,g]=Xn(d[0],Math.min(1,d[1]*t.spillSaturation),1);Be.r+=(m-Be.r)*.15,Be.g+=(p-Be.g)*.15,Be.b+=(g-Be.b)*.15;let f=Math.round(Be.r/6)*6,y=Math.round(Be.g/6)*6,b=Math.round(Be.b/6)*6,v=`radial-gradient(closest-side, rgba(${f},${y},${b},1) 0%, rgba(${f},${y},${b},0.35) 45%, rgba(${f},${y},${b},0) 100%)`;v!==Ao&&(Ao=v,l.style.background=v);let h=Math.max(1,t.spillRadius*Y.k);h!==Oo&&(Oo=h,l.style.width=`${(2*h).toFixed(1)}px`,l.style.height=`${(2*h).toFixed(1)}px`),t.spillBlur!==Bo&&(Bo=t.spillBlur,l.style.filter=t.spillBlur>0?`blur(${t.spillBlur}px)`:"");let M=Y.left+Y.nx*Y.k,w=Y.top+Y.ny*Y.k,O=Bt+(M-Bt)*t.spillOffset,L=It+(w-It)*t.spillOffset;l.style.transform=`translate3d(${(O-h).toFixed(2)}px,${(L-h).toFixed(2)}px,0)`;let I=Math.min(1,Math.max(0,c/.3)),B=1-t.spillLumGain+t.spillLumGain*I,Q=Y.d<0?t.spillInside:1,U=Math.max(0,Math.min(1,t.spillStrength*Je*B*Q));Ft||(l.style.display="",Ft=!0),l.style.opacity=U.toFixed(3)}else zo();et=requestAnimationFrame(ha)}}var Kt=new Map;function Lr(e,t){let n=Math.sqrt(12*e*e/t+1),a=Math.floor(n);a%2===0&&a--;let o=a+2,i=(12*e*e-t*a*a-4*t*a-3*t)/(-4*a-4),r=Math.round(i),l=[];for(let s=0;s<t;s++)l.push(s<r?a:o);return l}function Pr(e,t,n,a,o){let i=1/(o+o+1);for(let r=0;r<a;r++){let l=r*n,s=0;for(let c=-o;c<=o;c++)s+=e[l+Math.min(n-1,Math.max(0,c))];for(let c=0;c<n;c++){t[l+c]=s*i;let u=l+Math.max(0,c-o),d=l+Math.min(n-1,c+o+1);s+=e[d]-e[u]}}}function Ur(e,t,n,a,o){let i=1/(o+o+1);for(let r=0;r<n;r++){let l=0;for(let s=-o;s<=o;s++)l+=e[Math.min(a-1,Math.max(0,s))*n+r];for(let s=0;s<a;s++){t[s*n+r]=l*i;let c=Math.max(0,s-o)*n+r,u=Math.min(a-1,s+o+1)*n+r;l+=e[u]-e[c]}}}function ao(e,t,n,a){if(a<=.05)return e;let o=new Float32Array(e.length),i=e;for(let r of Lr(a,3)){let l=(r-1)/2;Pr(i,o,t,n,l),Ur(o,i,t,n,l)}return i}function Nr(e,t,n,a,o,i,r){let l=document.createElement("canvas");l.width=n,l.height=a;let s=l.getContext("2d",{willReadFrequently:!0}),c=new Float32Array(n*a);if(!s)return c;s.scale(o,o),s.strokeStyle="#fff",s.lineCap="round",s.lineJoin="round",s.lineWidth=t,s.beginPath(),s.moveTo(i-e,r),s.lineTo(i+e,r),s.stroke();let u=s.getImageData(0,0,n,a).data;for(let d=0,m=3;d<c.length;d++,m+=4)c[d]=u[m]/255;return c}function ma(e,t,n,a,o){let i=0;for(let f of e)i=Math.max(i,(f.stroke/2+3*f.blur)*n);let r=Math.ceil(i)+1,l=2*t+2*r,s=2*r,c=Math.ceil(l*a),u=Math.ceil(s*a),d=new Float32Array(c*u);for(let f of e){let y=Nr(t,f.stroke*n,c,u,a,r,r);y=ao(y,c,u,f.blur*n*a);let b=f.opacity;for(let v=0;v<d.length;v++){let h=y[v]*b;d[v]=d[v]+h*(1-d[v])}}if(o>0){let f=r*a,y=r*a,b=o*n*a;for(let v=0;v<u;v++)for(let h=0;h<c;h++){let M=Math.hypot(h+.5-f,v+.5-y)/b,w;M<=.3?w=1:M<=.65?w=1-(M-.3)/.35*.75:M<1?w=.25*(1-(M-.65)/.35):w=0,d[v*c+h]*=w}}let m=document.createElement("canvas");m.width=c,m.height=u;let p=m.getContext("2d"),g=new Uint8ClampedArray(c*u);for(let f=0;f<d.length;f++)g[f]=Math.round(Math.min(1,d[f])*255);if(p){let f=p.createImageData(c,u),y=f.data;for(let b=0,v=0;b<d.length;b++,v+=4)y[v]=255,y[v+1]=255,y[v+2]=255,y[v+3]=g[b];p.putImageData(f,0,0)}return{canvas:m,alpha:g,w:l,h:s,ax:r,ay:r}}function fa(){return[R.haloStrokeXl,R.haloStrokeLg,R.haloStrokeMd,R.haloStrokeSm,R.haloBlurXl,R.haloBlurLg,R.haloBlurMd,R.haloBlurSm,R.haloOpXl,R.haloOpLg,R.haloOpMd,R.haloOpSm,R.extraStrokeOuter,R.extraStrokeCore,R.extraBlurOuter,R.extraBlurCore,R.extraFadeR,R.extraOpOuter].join(",")}function zr(e,t,n){let a=`h|${e.toFixed(2)}|${t}|${n}|${fa()}`,o=Kt.get(a);return o||(o=ma([{stroke:R.haloStrokeXl,blur:R.haloBlurXl,opacity:R.haloOpXl},{stroke:R.haloStrokeLg,blur:R.haloBlurLg,opacity:R.haloOpLg},{stroke:R.haloStrokeMd,blur:R.haloBlurMd,opacity:R.haloOpMd},{stroke:R.haloStrokeSm,blur:R.haloBlurSm,opacity:R.haloOpSm}],e,t,n,0),Kt.set(a,o)),o}function Dr(e,t,n){let a=`e|${e.toFixed(2)}|${t}|${n}|${fa()}`,o=Kt.get(a);return o||(o=ma([{stroke:R.extraStrokeOuter,blur:R.extraBlurOuter,opacity:R.extraOpOuter},{stroke:R.extraStrokeCore,blur:R.extraBlurCore,opacity:1}],e,t,n,R.extraFadeR),Kt.set(a,o)),o}function _n(e,t,n,a,o){var i;let r=t<<16|n<<8|a;if(o.canvas&&o.tint===r&&o.src===e)return o.canvas;let l=o.canvas,s=o.img;(!l||!s||o.src!==e)&&(l=document.createElement("canvas"),l.width=e.canvas.width,l.height=e.canvas.height,s=((i=l.getContext("2d"))==null?void 0:i.createImageData(l.width,l.height))??null);let c=l.getContext("2d");if(c&&s){let u=s.data,d=e.alpha;for(let m=0,p=0;m<d.length;m++,p+=4)u[p]=t,u[p+1]=n,u[p+2]=a,u[p+3]=d[m];c.putImageData(s,0,0)}return o.canvas=l,o.img=s,o.tint=r,o.src=e,l}function Vo(e,t,n){let a=Math.max(0,Math.min(n,Math.min(e,t)/2));return 2*Math.max(0,e-2*a)+2*Math.max(0,t-2*a)+2*Math.PI*a}function Zt(e,t,n,a){return a==="circle"?2*Math.PI*Math.max(0,Math.min(n,Math.min(e,t)/2)):Vo(e,t,n)}function Pt(e,t,n,a,o,i,r,l){let s=l||{x:0,y:0},c=Math.max(0,Math.min(a,Math.min(t,n)/2));if(r==="circle"){let b=2*Math.PI*c;if(b<=1e-4)return s.x=t*.5,s.y=n*.5,s;e=(e%b+b)%b;let v=-Math.PI/2+e/b*Math.PI*2,h=Math.max(0,c-o+i);return s.x=t*.5+h*Math.cos(v),s.y=n*.5+h*Math.sin(v),s}let u=Math.max(0,t-2*c),d=Math.max(0,n-2*c),m=Math.PI*c/2,p=2*(u+d)+4*m;e=(e%p+p)%p;let g=Math.max(0,c-o+i),f=e;if(f<u)return s.x=c+f,s.y=o-i,s;if(f-=u,f<m){let b=-Math.PI/2+(m>0?f/m:0)*(Math.PI/2);return s.x=t-c+g*Math.cos(b),s.y=c+g*Math.sin(b),s}if(f-=m,f<d)return s.x=t-o+i,s.y=c+f,s;if(f-=d,f<m){let b=(m>0?f/m:0)*(Math.PI/2);return s.x=t-c+g*Math.cos(b),s.y=n-c+g*Math.sin(b),s}if(f-=m,f<u)return s.x=t-c-f,s.y=n-o+i,s;if(f-=u,f<m){let b=Math.PI/2+(m>0?f/m:0)*(Math.PI/2);return s.x=c+g*Math.cos(b),s.y=n-c+g*Math.sin(b),s}if(f-=m,f<d)return s.x=o-i,s.y=n-c-f,s;f-=d;let y=Math.PI+(m>0?f/m:0)*(Math.PI/2);return s.x=c+g*Math.cos(y),s.y=c+g*Math.sin(y),s}function $r(e,t,n,a,o,i){let r=Math.max(0,Math.min(o,Math.min(n,a)/2));if(i==="circle"){let w=2*Math.PI*r;return w<=1e-4?0:((Math.atan2(t-a/2,e-n/2)+Math.PI/2)/(2*Math.PI)*w%w+w)%w}let l=Math.max(0,n-2*r),s=Math.max(0,a-2*r),c=Math.PI*r/2,u=Math.PI/2,d=l,m=d+c,p=m+s,g=p+c,f=g+l,y=f+c,b=y+s,v=e>=r&&e<=n-r,h=t>=r&&t<=a-r;if(v&&h){let w=e,O=n-e,L=t,I=a-t,B=Math.min(w,O,L,I);return B===L?e-r:B===O?m+(t-r):B===I?g+(n-r-e):y+(a-r-t)}if(v)return t<a/2?e-r:g+(n-r-e);if(h)return e>n/2?m+(t-r):y+(a-r-t);if(e>n/2&&t<a/2){let w=Math.atan2(t-r,e-(n-r));return d+(w+u)/u*c}if(e>n/2){let w=Math.atan2(t-(a-r),e-(n-r));return p+w/u*c}if(t>a/2){let w=Math.atan2(t-(a-r),e-r);return f+(w-u)/u*c}let M=Math.atan2(t-r,e-r);return b+(M+Math.PI)/u*c}var vo={x:0,y:0},wo={x:0,y:0};function Vr(e,t,n,a,o,i){return Pt(e-.1,t,n,a,o,0,i,vo),Pt(e+.1,t,n,a,o,0,i,wo),Math.atan2(wo.y-vo.y,wo.x-vo.x)}function Sn(e,t,n){if(e===t)return n<e?0:1;let a=Math.max(0,Math.min(1,(n-e)/(t-e)));return a*a*(3-2*a)}function Gr(e){if(e.samplePoints&&e.samplePoints.length>0)return e.samplePoints.map((o,i)=>({x:o.x,y:o.y,arc:i}));let t=Zt(e.width,e.height,e.cornerRadius,e.kind),n=R.inset*(e.scale??1),a=[];for(let o=0;o<an;o++){let i=o/an*t,r=Pt(i,e.width,e.height,e.cornerRadius,n,0,e.kind);a.push({x:r.x,y:r.y,arc:i})}return a}var Wr=.05,Hr=120*(1e3/15),Cn=1e3/15,Rn=2e3,bo=400,Xr=2.625,Yr=1.008,qr=.31,pa=140,ga=40,xa=20,jr=34,qt=.25,Qr=.01,kn=.004,Jr=.5,Kr=3.5,ye={x:0,y:0};function Tn(e,t){let{width:n,height:a}=t,o=t.scale??1,i=Math.min(3,typeof window<"u"&&window.devicePixelRatio||1),r=Zt(n,a,t.cornerRadius,t.kind)/Vo(pa,ga,xa),l=Math.max(1,R.haloHalfLen*r),s=Math.max(.6,R.extraHalfLen*r),c=zr(l,o,i),u=Dr(s,o,i),d=Math.ceil(Math.max(c.ay,u.ay)+R.extraOutward*r*o+2),m=document.createElement("div");m.className="metal-fx-glow-svg",m.setAttribute("aria-hidden","true");let p=document.createElement("div");p.className="metal-fx-glow-env",p.style.cssText="position:absolute;inset:0;pointer-events:none;opacity:0";let g=document.createElement("canvas");g.className="metal-fx-glow-canvas";let f=n+2*d,y=a+2*d;g.width=Math.ceil(f*i),g.height=Math.ceil(y*i),g.style.cssText=`position:absolute;left:${-d}px;top:${-d}px;width:${f}px;height:${y}px;pointer-events:none`,p.appendChild(g),m.appendChild(p),e.appendChild(m);let b=g.getContext("2d",{willReadFrequently:!!t.maskDataUrl});if(!b)throw new Error("metal-fx: glow canvas 2D context unavailable");let v={wrap:m,env:p,canvas:g,ctx:b,surroundPath:null,bandPath:null,maskAlpha:null,maskReady:!1,margin:d,dpr:i,halo:c,extra:u,haloTint:{canvas:null,img:null,tint:-1,src:null},extraTint:{canvas:null,img:null,tint:-1,src:null},mO:vt(),mI:vt(),maskSum:Number.NaN,maskDeformed:!1,deform:null,width:n,height:a,cornerRadius:t.cornerRadius,kind:t.kind,scale:o,perim:Gr(t),pointMode:!!(t.samplePoints&&t.samplePoints.length>0),currentIdx:0,appearedAt:0,glowOpacity:0,relocTween:null,relocNextIdx:-1,relocMul:0,envClock:0,cursorMode:!1,cursorArc:0,cursorTargetArc:0,lastTickMs:0,wanderS:0,wanderTargetS:0,wanderFrames:0,tintFrom:{r:255,g:255,b:255},tintTarget:{r:255,g:255,b:255},tintTween:null,tintHoldUntil:0,dX:Number.NaN,dY:Number.NaN,dAng:Number.NaN,dEX:Number.NaN,dEY:Number.NaN,dHOp:Number.NaN,dEOp:Number.NaN,dHaloTint:"",dExtraTint:"",dirty:!0,dEnv:-1};if(t.maskDataUrl){let h=new Image;h.onload=()=>{let M=document.createElement("canvas");M.width=g.width,M.height=g.height;let w=M.getContext("2d",{willReadFrequently:!0});if(!w)return;w.scale(i,i),w.drawImage(h,d,d,n,a);let O=w.getImageData(0,0,M.width,M.height).data,L=M.width*M.height,I=new Float32Array(L);for(let C=0,V=3;C<L;C++,V+=4)I[C]=O[V]/255;let B=ao(Float32Array.from(I),M.width,M.height,Kr*i),Q=0;for(let C=0;C<L;C++)B[C]>Q&&(Q=B[C]);let U=Q>0?Jr/Q:0,$=new Uint8ClampedArray(L);for(let C=0;C<L;C++)$[C]=Math.round(Math.max(I[C],B[C]*U)*255);v.maskAlpha=$,v.maskReady=!0,v.dirty=!0},h.src=t.maskDataUrl}else Do(v,null);return v}function Do(e,t){if(e.pointMode)return;let{margin:n,width:a,height:o,cornerRadius:i}=e,r=e.kind==="circle"?2:1;wt(0,0,a,o,i,t,e.mO),wt(r,r,a-2*r,o-2*r,Math.max(0,i-r),t,e.mI);let l=new Path2D;yo(l,e.mO,n);let s=new Path2D;yo(s,e.mO,n),yo(s,e.mI,n);let c=new Path2D;c.rect(0,0,a+2*n,o+2*n),c.addPath(l),e.surroundPath=c,e.bandPath=s,e.maskReady=!0}function yo(e,t,n){let a=t.xy;for(let o=0;o<t.n;o++){let i=a[o*2]+n,r=a[o*2+1]+n;o===0?e.moveTo(i,r):e.lineTo(i,r)}e.closePath()}function Zr(e,t){if(!e)return 0;wt(0,0,t.width,t.height,t.cornerRadius,e,t.mO);let n=0,a=t.mO.xy;for(let o=0;o<t.mO.n;o+=4)n+=a[o*2]*1.37+a[o*2+1];return n}function ei(e,t){if(e.deform=t,!e.pointMode)if(t){let n=Zr(t,e);n!==e.maskSum&&(e.maskSum=n,Do(e,t),e.maskDeformed=!0,e.dirty=!0)}else e.maskDeformed&&(e.maskSum=Number.NaN,Do(e,null),e.maskDeformed=!1,e.dirty=!0)}function ti(e,t,n,a,o="dark"){var i;let{width:r,height:l,cornerRadius:s,perim:c}=e;if(c.length===0)return!1;let u=2,d=-1,m=e.currentIdx,p=0;for(let A=0;A<c.length;A++){let W=c[A],H=ko(t,W.x,W.y,u);H>d&&(d=H,m=A),A===e.currentIdx&&(p=H)}let g=e.appearedAt>0&&n-e.appearedAt<R.minDwellMs,f=R.baseOp+(R.peakOp-R.baseOp)*Sn(R.lumLo,R.lumHi,p),y=!g&&d-p>Wr,b=t.cursorLight,v=Rt.enabled&&Rt.catchLight&&!e.pointMode&&!!b&&b.w>.02,h=Zt(r,l,s,e.kind);v&&(e.cursorTargetArc=$r(b.x,b.y,r,l,s,e.kind));let M=v?Math.min(1,R.peakOp*Rt.catchGain*b.w):0,w=e.lastTickMs>0?Math.min(200,Math.max(.5,n-e.lastTickMs)):Cn;e.lastTickMs=n,e.envClock+=Math.min(w,jr);let O=A=>1-Math.pow(1-A,w/Cn),L=Math.max(1,R.relocFadeMs),I=Math.max(1,R.relocFadeOutMs),B=-2,Q=-3,U=()=>{e.appearedAt=n,e.wanderS=0,e.wanderTargetS=0,e.wanderFrames=0,e.relocTween=St(0,1,L,To.smoothstep),Ct(e.relocTween,e.envClock)},$=A=>{e.relocNextIdx=A,e.relocTween=St(1,0,I,To.smoothstep),Ct(e.relocTween,e.envClock)};if((i=e.relocTween)!=null&&i.done&&e.relocTween.to===0){let A=e.relocNextIdx;if(A===B&&!v&&(A=Q),A===Q)e.cursorMode=!1,e.appearedAt=0,e.relocTween=null;else if(A===B)e.cursorMode=!0,e.cursorArc=e.cursorTargetArc,e.glowOpacity=M,U();else{e.currentIdx=A;let W=c[e.currentIdx],H=ko(t,W.x,W.y,u);e.glowOpacity=R.baseOp+(R.peakOp-R.baseOp)*Sn(R.lumLo,R.lumHi,H),U()}}if((!e.relocTween||e.relocTween.done)&&(e.appearedAt===0?(v?(e.cursorMode=!0,e.cursorArc=e.cursorTargetArc,e.glowOpacity=M):(e.cursorMode=!1,e.currentIdx=m,e.glowOpacity=f),U()):v!==e.cursorMode?$(v?B:Q):!e.cursorMode&&y&&$(m)),e.cursorMode){v&&(e.glowOpacity=M);let A=Math.max(.01,Math.min(1,Rt.catchFollow)),W=1-Math.pow(1-A,w/(1e3/60)),H=e.cursorTargetArc-e.cursorArc;H=(H%h+h*1.5)%h-h/2,e.cursorArc+=H*W}else e.glowOpacity+=(f-e.glowOpacity)*O(R.fadeRate);e.glowOpacity=Math.max(0,Math.min(1,e.glowOpacity)),e.relocMul=e.relocTween?hn(e.relocTween,e.envClock):1;let C=Zt(r,l,s,e.kind)/Vo(pa,ga,xa),V=R.wanderRange*C;e.wanderFrames+=w,e.wanderFrames>=Hr&&(e.wanderTargetS=(Math.random()*2-1)*V,e.wanderFrames=0),e.wanderS+=(e.wanderTargetS-e.wanderS)*O(R.wanderLerp);let J,q,T,_,k;if(e.pointMode){let A=c[e.currentIdx];J=A.x+e.wanderS,q=A.y,T=0,_=J,k=q}else{let A=e.cursorMode?e.cursorArc:c[e.currentIdx].arc+e.wanderS,W=R.inset*e.scale;Pt(A,r,l,s,W,0,e.kind,ye),J=ye.x,q=ye.y,T=Vr(A,r,l,s,W,e.kind);let H=R.extraOutward*C*e.scale;Pt(A,r,l,s,W,H,e.kind,ye),_=ye.x,k=ye.y}e.deform&&(e.deform(J,q,ye),J=ye.x,q=ye.y,e.deform(_,k,ye),_=ye.x,k=ye.y);let oe=o==="light",K=oe?or(t,J,q,u):ea(t,J,q,u);e.tintTween?e.tintTween.done&&(oe?(e.tintFrom={r:e.tintFrom.r+(e.tintTarget.r-e.tintFrom.r)*e.tintTween.val,g:e.tintFrom.g+(e.tintTarget.g-e.tintFrom.g)*e.tintTween.val,b:e.tintFrom.b+(e.tintTarget.b-e.tintFrom.b)*e.tintTween.val},e.tintTarget={...K},e.tintTween=St(0,1,bo),Ct(e.tintTween,n)):n>=e.tintHoldUntil&&(e.tintFrom={...e.tintTarget},e.tintTarget={...K},e.tintTween=St(0,1,bo),Ct(e.tintTween,n),e.tintHoldUntil=n+Rn)):(e.tintFrom={...K},e.tintTarget={...K},e.tintTween=St(0,1,bo),Ct(e.tintTween,n),e.tintHoldUntil=oe?0:n+Rn),hn(e.tintTween,n);let ee=e.tintTween.val,P,F,N;if(oe)P=Math.round(e.tintFrom.r+(e.tintTarget.r-e.tintFrom.r)*ee),F=Math.round(e.tintFrom.g+(e.tintTarget.g-e.tintFrom.g)*ee),N=Math.round(e.tintFrom.b+(e.tintTarget.b-e.tintFrom.b)*ee);else{let A=e.tintFrom.r+(e.tintTarget.r-e.tintFrom.r)*ee,W=e.tintFrom.g+(e.tintTarget.g-e.tintFrom.g)*ee,H=e.tintFrom.b+(e.tintTarget.b-e.tintFrom.b)*ee,re=Math.max(A,W,H)||1;P=Math.round(255*(A/re)),F=Math.round(255*(W/re)),N=Math.round(255*(H/re))}let z=`rgb(${P},${F},${N})`,D="#ffffff";if(oe){let A=Hn(P,F,N),[W,H,re]=Xn(A[0],Math.min(1,A[1]*Xr),Math.max(qr,A[2]*Yr));D=`rgb(${W},${H},${re})`}let de=Math.max(0,Math.min(1,a))*(e.pointMode?R.pointGain:1),se=Math.min(1,e.glowOpacity*R.haloOpMul*de),le=Math.min(1,e.glowOpacity*R.extraIntensity*de);if(Math.abs(e.relocMul-e.dEnv)>.002){let A=e.relocMul>=.998&&e.dEnv<.998;e.dEnv=e.relocMul,e.env.style.opacity=e.relocMul.toFixed(3),A&&(e.dirty=!0)}let ne=!!(e.relocTween&&!e.relocTween.done)||e.cursorMode,he=!(Math.abs(J-e.dX)<qt&&Math.abs(q-e.dY)<qt&&Math.abs(T-e.dAng)<Qr&&Math.abs(_-e.dEX)<qt&&Math.abs(k-e.dEY)<qt),ue=!(Math.abs(se-e.dHOp)<kn&&Math.abs(le-e.dEOp)<kn),ae=z!==e.dHaloTint||D!==e.dExtraTint;return(e.dirty||he||ue||ae)&&(e.dX=J,e.dY=q,e.dAng=T,e.dEX=_,e.dEY=k,e.dHOp=se,e.dEOp=le,e.dHaloTint=z,e.dExtraTint=D,e.dirty=!1,oi(e,J,q,T,_,k,se,le,z,D)),ne}function oi(e,t,n,a,o,i,r,l,s,c){let{ctx:u,canvas:d,dpr:m,margin:p}=e;if(u.setTransform(1,0,0,1,0,0),u.globalCompositeOperation="source-over",u.globalAlpha=1,u.clearRect(0,0,d.width,d.height),r<=.002&&l<=.002||!e.maskReady)return;let g=r>.002?_n(e.halo,...En(s),e.haloTint):null,f=l>.002?c==="#ffffff"?e.extra.canvas:_n(e.extra,...En(c),e.extraTint):null,y=M=>{g&&(u.save(),u.translate(t+p,n+p),u.rotate(a),u.globalAlpha=r*M,u.drawImage(g,-e.halo.ax,-e.halo.ay,e.halo.w,e.halo.h),u.restore()),f&&(u.save(),u.translate(o+p,i+p),u.rotate(a),u.globalAlpha=l*M,u.drawImage(f,-e.extra.ax,-e.extra.ay,e.extra.w,e.extra.h),u.restore())};if(!e.pointMode&&e.surroundPath&&e.bandPath){u.save(),u.scale(m,m),u.clip(e.surroundPath,"evenodd"),y(.5),u.restore(),u.save(),u.scale(m,m),u.clip(e.bandPath,"evenodd"),y(1),u.restore();return}u.save(),u.scale(m,m),y(1),u.restore();let b=e.maskAlpha;if(!b)return;let v=u.getImageData(0,0,d.width,d.height),h=v.data;for(let M=0,w=3;M<b.length;M++,w+=4){let O=b[M];if(O!==255){if(O===0){h[w]=0;continue}h[w]=(h[w]*O+127)/255}}u.putImageData(v,0,0)}var dt=[255,255,255];function En(e){if(e[0]==="#")return dt[0]=parseInt(e.slice(1,3),16),dt[1]=parseInt(e.slice(3,5),16),dt[2]=parseInt(e.slice(5,7),16),dt;let t=4,n=0,a=0;for(;t<e.length&&a<3;){let o=e.charCodeAt(t++);o>=48&&o<=57?n=n*10+(o-48):(o===44||o===41)&&(dt[a++]=n,n=0)}return dt}function ni(e,t){e.pointMode===t.pointMode&&(t.currentIdx=Math.min(e.currentIdx,Math.max(0,t.perim.length-1)),t.appearedAt=e.appearedAt,t.glowOpacity=e.glowOpacity,t.relocTween=e.relocTween,t.relocNextIdx=e.relocNextIdx,t.relocMul=e.relocMul,t.envClock=e.envClock,t.cursorMode=e.cursorMode,t.cursorArc=e.cursorArc,t.cursorTargetArc=e.cursorTargetArc,t.lastTickMs=e.lastTickMs,t.wanderS=e.wanderS,t.wanderTargetS=e.wanderTargetS,t.wanderFrames=e.wanderFrames,t.tintFrom=e.tintFrom,t.tintTarget=e.tintTarget,t.tintTween=e.tintTween,t.tintHoldUntil=e.tintHoldUntil,t.dEnv=e.relocMul,t.env.style.opacity=e.relocMul.toFixed(3))}var An=Object.freeze({offsetY:1,blur:.5,alpha:.9,color:"#ffffff"});function ai(e,t,n){let a=Math.min(3,typeof window<"u"&&window.devicePixelRatio||1),o=Math.ceil(3*n.blur+Math.abs(n.offsetY)+1),i=t.width+2*o,r=t.height+2*o,l=document.createElement("canvas");l.className="metal-fx-rim-canvas",l.setAttribute("aria-hidden","true"),l.width=Math.ceil(i*a),l.height=Math.ceil(r*a),l.style.cssText=`position:absolute;left:${-o}px;top:${-o}px;width:${i}px;height:${r}px;pointer-events:none`;let s=l.getContext("2d"),c=document.createElement("canvas");c.width=l.width,c.height=l.height;let u=c.getContext("2d",{willReadFrequently:!0});if(!s||!u)return null;e.appendChild(l);let d={canvas:l,ctx:s,scratch:c,sctx:u,width:t.width,height:t.height,cornerRadius:t.cornerRadius,kind:t.kind,ring:t.ring,margin:o,dpr:a,opts:n,mO:vt(),mI:vt(),sum:Number.NaN};return va(d,null,!0),d}function On(e,t,n){let a=t.xy;for(let o=0;o<t.n;o++){let i=a[o*2]+n,r=a[o*2+1]+n;o===0?e.moveTo(i,r):e.lineTo(i,r)}e.closePath()}function va(e,t,n=!1){let{width:a,height:o,cornerRadius:i,ring:r,margin:l,dpr:s}=e;wt(0,0,a,o,i,t,e.mO),wt(r,r,a-2*r,o-2*r,Math.max(0,i-r),t,e.mI);let c=0,u=e.mO.xy;for(let C=0;C<e.mO.n;C+=4)c+=u[C*2]*1.37+u[C*2+1];if(!n&&c===e.sum)return;e.sum=c;let{sctx:d,scratch:m,ctx:p,canvas:g,opts:f}=e,y=m.width,b=m.height;d.setTransform(1,0,0,1,0,0),d.clearRect(0,0,y,b),d.scale(s,s),d.fillStyle="#fff",d.beginPath(),On(d,e.mO,l),On(d,e.mI,l),d.fill("evenodd");let v=d.getImageData(0,0,y,b).data,h=y*b,M=new Float32Array(h);for(let C=0,V=3;C<h;C++,V+=4)M[C]=v[V]/255;let w=Math.round(f.offsetY*s)*y,O=new Float32Array(h);if(w>=0)for(let C=0;C<h;C++)O[C]=Math.max(0,M[C]-(C>=w?M[C-w]:0));else for(let C=0;C<h;C++)O[C]=Math.max(0,M[C]-(C-w<h?M[C-w]:0));let L=ao(O,y,b,f.blur*s),I=parseInt(f.color.slice(1,3),16),B=parseInt(f.color.slice(3,5),16),Q=parseInt(f.color.slice(5,7),16),U=p.createImageData(y,b),$=U.data;for(let C=0,V=0;C<h;C++,V+=4)$[V]=I,$[V+1]=B,$[V+2]=Q,$[V+3]=Math.round(Math.min(1,L[C]*M[C]*f.alpha)*255);p.setTransform(1,0,0,1,0,0),p.putImageData(U,0,0)}function Bn(e){e&&e.canvas.remove()}var Jt=12,In=32,Fn=1,Ln=.55,ri=1,ii=1,si=.85,li=0,ci=1.3,Pn=3.6,ui=.7,di=1,hi=.52,mi=1,fi=.044,pi=235,gi=2.535,Un=.7,xi=.5,vi=new Set(["INPUT","TEXTAREA","SELECT","OPTION"]);function wi(e,t){let n=Math.max(e.left-t.right,t.left-e.right,0),a=Math.max(e.top-t.bottom,t.top-e.bottom,0);return Math.sqrt(n*n+a*a)}function bi(e,t,n,a){return!(Math.min(e.bottom,t.bottom)-Math.max(e.top,t.top)<n||Math.max(e.left-t.right,t.left-e.right,0)>a)}function yi(e,t,n,a){return Math.min(e.right,t.right)-Math.max(e.left,t.left)<n?!1:Math.max(e.top-t.bottom,t.top-e.bottom,0)<=a}function tt(e,t,n,a,o,i){let r=Math.max(0,Math.min(i,a*.5,o*.5)),l=e.roundRect;if(typeof l=="function"){l.call(e,t,n,a,o,r);return}e.moveTo(t+r,n),e.lineTo(t+a-r,n),e.quadraticCurveTo(t+a,n,t+a,n+r),e.lineTo(t+a,n+o-r),e.quadraticCurveTo(t+a,n+o,t+a-r,n+o),e.lineTo(t+r,n+o),e.quadraticCurveTo(t,n+o,t,n+o-r),e.lineTo(t,n+r),e.quadraticCurveTo(t,n,t+r,n)}function wa(e,t,n,a,o){if(!o.flipX&&!o.flipY){e.drawImage(t,o.sx??0,o.sy??0,n,a,o.x,o.y,o.w,o.h);return}e.save(),o.flipX&&(e.translate(o.x+o.w,0),e.scale(-1,1)),o.flipY&&(e.translate(0,o.y+o.h),e.scale(1,-1)),e.drawImage(t,o.sx??0,o.sy??0,n,a,o.flipX?0:o.x,o.flipY?0:o.y,o.w,o.h),e.restore()}var Mi=4;function _i(e,t,n,a,o,i,r){if(a<=2*r||o<=2*r){e.beginPath(),tt(e,t,n,a,o,i),e.clip();return}e.beginPath(),tt(e,t,n,a,o,i),tt(e,t+r,n+r,a-2*r,o-2*r,Math.max(0,i-r)),e.clip("evenodd")}function Si(e,t,n,a,o,i,r,l,s,c,u,d){let m=d??Math.max(1,Math.round((Jt+Mi*3)*u)),p=Math.max(0,r),g=!0;for(let f=0;f<3&&p>1e-4;f++){let y=Math.min(1,p);e.save(),_i(e,c.x,c.y,c.w,c.h,c.r,m),e.globalCompositeOperation=g?"source-over":"lighter",g=!1,e.globalAlpha=y,wa(e,t,n,a,s),e.globalAlpha=1,e.globalCompositeOperation="destination-in",e.fillStyle=l,e.fillRect(0,0,o,i),e.restore(),p-=y}}function ba(e,t,n,a,o,i,r){let l=r|0;if(l<1||a<=2*l||o<=2*l){e.beginPath(),tt(e,t,n,a,o,i),e.clip();return}e.beginPath(),tt(e,t,n,a,o,i),tt(e,t+l,n+l,a-2*l,o-2*l,Math.max(0,i-l)),e.clip("evenodd")}function Ci(e,t,n,a,o,i,r,l,s,c,u,d){let m=l*u,p=!0;for(let g=0;g<3&&m>1e-4;g++){let f=Math.min(1,m);e.save(),ba(e,r.x,r.y,r.w,r.h,r.r,s),e.globalCompositeOperation=p?"source-over":"lighter",p=!1,e.globalAlpha=f,wa(e,t,n,a,d),e.globalAlpha=1,e.globalCompositeOperation="destination-in",e.fillStyle=c,e.fillRect(0,0,o,i),e.restore(),m-=f}}function Ri(e,t,n,a,o,i,r,l){let s=e.createLinearGradient(a,o,i,r);s.addColorStop(0,`rgba(255,255,255,${l.toFixed(3)})`),s.addColorStop(.5,`rgba(255,255,255,${(l*.45).toFixed(3)})`),s.addColorStop(1,"rgba(255,255,255,0)"),e.save(),ba(e,t.x,t.y,t.w,t.h,t.r,n),e.globalCompositeOperation="lighter",e.lineWidth=n*2,e.strokeStyle=s,e.beginPath(),tt(e,t.x,t.y,t.w,t.h,t.r),e.stroke(),e.restore()}function ya(e){let t=getComputedStyle(e),n=[parseFloat(t.borderTopLeftRadius)||0,parseFloat(t.borderTopRightRadius)||0,parseFloat(t.borderBottomRightRadius)||0,parseFloat(t.borderBottomLeftRadius)||0].filter(a=>a>0);return n.length?Math.min.apply(null,n):0}function Ma(e){let t=getComputedStyle(e),n=Math.max(parseFloat(t.borderTopWidth)||0,parseFloat(t.borderRightWidth)||0,parseFloat(t.borderBottomWidth)||0,parseFloat(t.borderLeftWidth)||0),a=0,o=0,i=t.boxShadow;if(i&&i!=="none"){let l=i.replace(/rgba?\([^)]*\)/g,u=>u.replace(/,/g,"\0")).split(/,\s*/),s=1/0,c=1/0;for(let u of l){let d=u.match(/-?\d+(?:\.\d+)?px/g);if(!d||d.length<4)continue;let m=parseFloat(d[3]);m>0&&(/\binset\b/.test(u)?m<s&&(s=m):m<c&&(c=m))}Number.isFinite(s)&&(a=s),Number.isFinite(c)&&(o=c)}let r=Math.max(n,o);return{width:Math.max(n,a,o)||1,outerCssPx:r}}function Nn(e){e.cornerRadius=ya(e.el);let t=Ma(e.el);e.hairlineWidth=t.width,e.hairlineOuterCssPx=t.outerCssPx}function ki(e){typeof ResizeObserver<"u"&&(e.resizeObserver=new ResizeObserver(()=>Nn(e)),e.resizeObserver.observe(e.el)),typeof MutationObserver<"u"&&(e.mutationObserver=new MutationObserver(()=>Nn(e)),e.mutationObserver.observe(e.el,{attributes:!0,attributeFilter:["style","class"]}))}function Ti(e){var t,n;(t=e.resizeObserver)==null||t.disconnect(),e.resizeObserver=null,(n=e.mutationObserver)==null||n.disconnect(),e.mutationObserver=null}var Xe=new Set,Ei=Object.freeze({enabled:!0,radius:11.5,strength:.57,penumbra:.55,falloff:.21,edgeFade:.7,softness:.24,repaintMs:36}),ro={...Ei};var Ge=null,Mo=0,zn=0,Dn=!1;function Go(){Mo!==0||typeof requestAnimationFrame>"u"||(Mo=requestAnimationFrame(e=>{if(Mo=0,e-zn<ro.repaintMs){Go();return}zn=e,Sa()}))}var eo=!1;function Ai(e,t){let n=ro.radius;for(let a of Xe){let o=a.anchorEl.getBoundingClientRect(),i=a.el.getBoundingClientRect(),r=Math.min(o.left,i.left)-n,l=Math.max(o.right,i.right)+n,s=Math.min(o.top,i.top)-n,c=Math.max(o.bottom,i.bottom)+n;if(e>=r&&e<=l&&t>=s&&t<=c)return!0}return!1}function $n(e){if(Ge={x:e.clientX,y:e.clientY},!ro.enabled)return;let t=Ai(e.clientX,e.clientY);(t||eo)&&Go(),eo=t}function jt(){Ge=null,eo&&Go(),eo=!1}function _a(e){typeof document>"u"||e===Dn||(Dn=e,e?(document.addEventListener("pointermove",$n,{passive:!0}),document.addEventListener("pointerleave",jt),window.addEventListener("blur",jt)):(document.removeEventListener("pointermove",$n),document.removeEventListener("pointerleave",jt),window.removeEventListener("blur",jt),Ge=null))}function Oi(e,t,n,a,o,i,r,l,s){if(!Ge)return;let c=ro;if(!c.enabled||c.strength<=0)return;let u=c.radius,d,m,p,g,f,y;if(o){let T=n.left>=a.right;d=T?a.right:n.right,m=T?n.left:a.left,p=Ge.x,g=Ge.y,f=Math.max(n.top,a.top),y=Math.min(n.bottom,a.bottom)}else{let T=n.top>=a.bottom;d=T?a.bottom:n.bottom,m=T?n.top:a.top,p=Ge.y,g=Ge.x,f=Math.max(n.left,a.left),y=Math.min(n.right,a.right)}let b=Math.min(d,m),v=Math.max(d,m),h=Math.max(1,v-b);if(p<b-u||p>v+u||g<f-u||g>y+u)return;let M=Math.max(0,Math.min(1,Math.abs(p-d)/h)),w=Math.max(.5,u*c.edgeFade),O=Math.min(1,Math.min(p-(b-u),v+u-p)/w),L=Math.min(1,Math.min(g-(f-u),y+u-g)/w),I=c.strength*(1-c.falloff*M)*O*L;if(I<=.001)return;let B=u*s*(1+c.penumbra*M),Q=o?(g-a.top+l)*s:(g-a.left+l)*s,U=Math.max(0,Math.min(.5,(1-c.softness)*.5)),$=Math.max(.001,.5-U),C=o?r:i,V=Math.max(0,Math.floor(Q-B)),J=Math.min(C,Math.ceil(Q+B));if(J<=V)return;let q=new Float32Array(J-V);for(let T=V;T<J;T++){let _=(T+.5-(Q-B))/(2*B),k=_<$?_/$:_>1-$?(1-_)/$:1;q[T-V]=1-I*Math.max(0,Math.min(1,k))}for(let T of[e,t]){let _=o?0:V,k=o?V:0,oe=o?i:J-V,K=o?J-V:r,ee=T.getImageData(_,k,oe,K),P=ee.data;if(o)for(let F=0;F<K;F++){let N=q[F];if(!(N>=.999))for(let z=F*oe*4+3,D=(F+1)*oe*4;z<D;z+=4)P[z]=P[z]*N}else for(let F=0;F<K;F++)for(let N=0;N<oe;N++){let z=q[N];if(z>=.999)continue;let D=(F*oe+N)*4+3;P[D]=P[D]*z}T.putImageData(ee,_,k)}}var Ie=null,ht=null,mt=null,ft=null;function Bi(e,t){return Ie||(Ie=document.createElement("canvas"),ht=document.createElement("canvas"),mt=Ie.getContext("2d",{alpha:!0}),ft=ht.getContext("2d",{alpha:!0})),!mt||!ft||!Ie||!ht?!1:(Ie.width!==e&&(Ie.width=e,ht.width=e),Ie.height!==t&&(Ie.height=t,ht.height=t),mt.setTransform(1,0,0,1,0,0),ft.setTransform(1,0,0,1,0,0),mt.globalCompositeOperation="source-over",ft.globalCompositeOperation="source-over",mt.clearRect(0,0,e,t),ft.clearRect(0,0,e,t),!0)}function Ii(e,t,n,a=1){if(typeof document>"u"||vi.has(e.tagName))return null;for(let g of Xe)if(g.el===e)return g.strength=a,g;let o=document.createElement("div");o.setAttribute("data-metal-fx-reflection",""),o.setAttribute("aria-hidden","true");let i=document.createElement("canvas");i.className="metal-fx-reflection-canvas";let r=i.getContext("2d",{alpha:!0,willReadFrequently:!0});if(!r)return null;let l=document.createElement("canvas");l.className="metal-fx-reflection-stroke-canvas";let s=l.getContext("2d",{alpha:!0,willReadFrequently:!0});if(!s)return null;o.appendChild(i),o.appendChild(l);let c=getComputedStyle(e),u=!1;c.position==="static"&&(e.style.position="relative",u=!0);let d=!1;c.isolation!=="isolate"&&(e.style.isolation="isolate",d=!0),e.setAttribute("data-metal-fx-reflect-host",""),e.insertBefore(o,e.firstChild);let m=Ma(e),p={el:e,anchor:t,anchorEl:n,strength:a,wrap:o,canvas:i,ctx:r,strokeCanvas:l,strokeCtx:s,cornerRadius:ya(e),hairlineWidth:m.width,hairlineOuterCssPx:m.outerCssPx,appliedPositionRelative:u,appliedIsolation:d,resizeObserver:null,mutationObserver:null};return ki(p),Xe.add(p),_a(!0),p}function Fi(e){for(let t of Xe)if(t.el===e){Ti(t),t.canvas.width=0,t.canvas.height=0,t.strokeCanvas.width=0,t.strokeCanvas.height=0,t.wrap.parentNode===t.el&&t.el.removeChild(t.wrap),t.el.removeAttribute("data-metal-fx-reflect-host"),t.appliedPositionRelative&&(t.el.style.position=""),t.appliedIsolation&&(t.el.style.isolation=""),Xe.delete(t),Xe.size===0&&_a(!1);return}}function Li(e,t,n,a,o){if(a<1||o<1)return null;let i=e.getContext("2d");if(!i)return null;let r=i.getImageData(t,n,a,o).data,l=a,s=o,c=-1,u=-1;for(let d=0;d<o;d++){let m=d*a;for(let p=0;p<a;p++)r[(m+p)*4+3]>8&&(p<l&&(l=p),p>c&&(c=p),d<s&&(s=d),d>u&&(u=d))}return c<0?null:{x:t+l,y:n+s,w:c-l+1,h:u-s+1}}function Sa(){if(Xe.size===0)return;let e=typeof window<"u"&&window.devicePixelRatio||1,t=new Map;for(let n of Xe){let a=n.el.getBoundingClientRect(),o=t.get(n.anchorEl);if(o||(o=n.anchorEl.getBoundingClientRect(),t.set(n.anchorEl,o)),a.width<1||a.height<1||o.width<1||o.height<1)continue;let i=n.el.hasAttribute("data-metal-fx-text");if(i&&!n.glyphStyled&&(n.canvas.style.filter="blur(0.4px) saturate(1.35) brightness(1.2)",n.glyphStyled=!0),!bi(o,a,Fn,In)&&!yi(o,a,Fn,In)){n.canvas.width!==1&&(n.canvas.width=1,n.canvas.height=1),n.strokeCanvas.width!==1&&(n.strokeCanvas.width=1,n.strokeCanvas.height=1);continue}let r=i&&!!n.anchor.mask;r&&!n.anchor.wantRaw&&(n.anchor.wantRaw=!0),n.anchor.wantRing||(n.anchor.wantRing=!0);let l=!!n.anchor.deform&&!!n.anchor.ringCanvas,s=r&&n.anchor.rawCanvas?n.anchor.rawCanvas:l?n.anchor.ringCanvas:n.anchor.canvas,c=Math.round(n.anchor.overscan*e),u=c,d=c,m=(s.width|0)-2*c,p=(s.height|0)-2*c;if(n.anchor.mask&&!r){let K=Li(s,u,d,m,p);K&&(u=K.x,d=K.y,m=K.w,p=K.h)}if(m<4||p<4)continue;let g=(o.left+o.right)*.5,f=(o.top+o.bottom)*.5,y=(a.left+a.right)*.5,b=(a.top+a.bottom)*.5,v=g-y,h=f-b,M=Math.max(o.left-a.right,a.left-o.right,0),w=Math.max(o.top-a.bottom,a.top-o.bottom,0),O=M>=w,L=wi(o,a),I=1-Math.min(1,L/Jt);I=I*I*(3-2*I);let B=Ln+(ri-Ln)*I,Q=Math.min(Pn,B*ci*ui)*n.strength,U=o.left>=a.left&&o.right<=a.right&&o.top>=a.top&&o.bottom<=a.bottom?[!0,!1]:[O],$=n.anchor.scale??1,C=Math.max(di*$,n.hairlineWidth),V=Math.max(1,Math.round(C*e)),J=Math.max(1,Math.round(Math.max(mi*$,n.hairlineWidth)*e)),q=n.hairlineOuterCssPx;n.wrap.style.inset=`${-q}px`,n.wrap.style.borderRadius=`${Math.max(0,n.cornerRadius)}px`;let T=Math.max(1,Math.round((a.width+q*2)*e)),_=Math.max(1,Math.round((a.height+q*2)*e));n.canvas.width!==T&&(n.canvas.width=T),n.canvas.height!==_&&(n.canvas.height=_),n.strokeCanvas.width!==T&&(n.strokeCanvas.width=T),n.strokeCanvas.height!==_&&(n.strokeCanvas.height=_);let k=n.ctx;k.setTransform(1,0,0,1,0,0),k.clearRect(0,0,T,_);let oe=n.strokeCtx;oe.setTransform(1,0,0,1,0,0),oe.clearRect(0,0,T,_);for(let[K,ee]of U.entries()){let P=K>0&&Bi(T,_),F=P?mt:k,N=P?ft:oe,z=Math.min((i?Jt*1.5:Jt)*e,Math.max(T,_)),D,de,se,le;ee?(D=v>0?T:0,se=v>0?T-z:z,de=_*.5,le=_*.5):(de=h>0?_:0,le=h>0?_-z:z,D=T*.5,se=T*.5);let ne=k.createLinearGradient(D,de,se,le);ne.addColorStop(0,`rgba(0,0,0,${ii})`),ne.addColorStop(.5,`rgba(0,0,0,${si})`),ne.addColorStop(1,`rgba(0,0,0,${li})`);let he=m/e,ue=i?Math.max(1,Math.min(ee?T:_,Math.round(ee?m:p))):Math.max(1,Math.round(pi*Math.max(.1,he/140)*e)),ae,A,W,H,re=!1,_e=!1;if(ee){let X=Math.max(o.top,a.top),Z=Math.min(o.bottom,a.bottom);re=!0,ae=v>0?T-ue:0,A=Math.round((X-a.top+q)*e),W=ue,H=Math.max(1,Math.round((Z-X)*e))}else{let X=Math.max(o.left,a.left),Z=Math.min(o.right,a.right);_e=!0,ae=Math.round((X-a.left+q)*e),A=h>0?_-ue:0,W=Math.max(1,Math.round((Z-X)*e)),H=ue}let ve={x:ae,y:A,w:W,h:H,flipX:re,flipY:_e,sx:u,sy:d},xe={x:0,y:0,w:T,h:_,r:Math.max(0,n.cornerRadius*e)},E=i?Math.min(1,Q*Un):Math.min(Pn,Q*gi*Un*xi);Si(F,s,m,p,T,_,E,ne,ve,xe,e,i?Math.max(T,_):void 0),i||(Ci(N,s,m,p,T,_,xe,Q,V,ne,hi,ve),Ri(N,xe,J,D,de,se,le,Math.min(.85,fi*Q))),P&&(k.globalCompositeOperation="lighter",k.drawImage(Ie,0,0),oe.globalCompositeOperation="lighter",oe.drawImage(ht,0,0))}for(let K of U)Oi(k,oe,o,a,K,T,_,q,e);k.globalCompositeOperation="source-over",oe.globalCompositeOperation="source-over"}}var _o=!1,Vn=0;function Pi(){_o||(_o=!0,!(typeof requestAnimationFrame>"u")&&requestAnimationFrame(e=>{_o=!1,!(e-Vn<Ia)&&(Vn=e,Sa())}))}var Gn="metal-fx-styles",Ui=`
.metal-fx-root {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  isolation: isolate;
  overflow: visible;
  background: #272727;
  color: #f8f8f8;
}
.metal-fx-root[data-theme='light'] {
  background: #ffffff;
  color: #1d1d1d;
}

.metal-fx-root::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 2;
  box-shadow: inset 0 0 50px 0 rgba(255, 255, 255, 0.02);
}
.metal-fx-root[data-theme='light']::before {
  box-shadow: inset 0 0 50px 0 rgba(0, 0, 0, 0.02);
}

.metal-fx-root::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 4;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.1);
}
.metal-fx-root[data-theme='light']::after {
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.06);
}
/* Circle variant gets a thicker outer rim than the button variant. */
.metal-fx-root[data-variant='circle']::after {
  box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.1);
}
.metal-fx-root[data-theme='light'][data-variant='circle']::after {
  box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.06);
}

.metal-fx-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  z-index: 0;
  pointer-events: none;
  border-radius: inherit;
}

/* The inner spacer \u2014 defines the inset geometry where the metal ring meets
   the interior (3 px for Button, 1-2 px for Circle) and carries the Circle dark
   hairline ('box-shadow: inset' rules below). Intentionally transparent so
   the wrapper's background propagates through to the punched shader centre,
   giving consumers a single surface tone to override. See "Single-surface
   background" in the file header for the rationale. */
.metal-fx-inner {
  position: absolute;
  inset: 3px;
  border-radius: inherit;
  z-index: 1;
  pointer-events: none;
}

.metal-fx-root[data-variant='button'][data-shape='pill'] .metal-fx-inner {
  border-radius: calc(var(--mfx-radius, 20px) - 3px);
}
.metal-fx-root[data-variant='button'][data-shape='circle'] .metal-fx-inner {
  border-radius: calc(var(--mfx-radius, 16px) - 3px);
}
.metal-fx-root[data-variant='circle'][data-shape='pill'] .metal-fx-inner {
  inset: 0;
  border-radius: var(--mfx-radius, 20px);
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.45);
}
.metal-fx-root[data-variant='circle'][data-shape='circle'] .metal-fx-inner {
  inset: 0;
  border-radius: var(--mfx-radius, 16px);
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.45);
}
/* Circle-variant hairline alpha \u2014 light mode.
   Source-of-truth: index.html L2261-2267. The 0.45-alpha black inset that
   reads as a single-pixel frame against the dark interior is too heavy
   on a #ffffff inner: it ends up looking like a hard 2-px black ring
   against the iridescent shader. Suppressed entirely (alpha 0) \u2014 the
   shader's own iridescent rim already defines the silhouette in light
   mode, so an extra dark hairline only competes with it. The rule is
   kept (rather than deleted) as a tunable hook in case a future variant
   wants to re-introduce a soft edge. NOTE: we keep the dark-mode inset
   and border-radius values because \u2014 unlike index.html \u2014 our renderer
   does NOT overscan the canvas in light mode, so there is no 1-px gap
   between inner element and shader to compensate for. */
.metal-fx-root[data-theme='light'][data-variant='circle'][data-shape='pill'] .metal-fx-inner,
.metal-fx-root[data-theme='light'][data-variant='circle'][data-shape='circle'] .metal-fx-inner {
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0);
}

/* \u2500\u2500\u2500 Combined glow SVG (z=3) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   Single SVG per instance that holds BOTH the wide-halo group
   (#mfx_haloTravel) and the catch-light group (#mfx_extraTravel), exactly
   mirroring canonical's _buildGlowSvgInner (index.html L8078). One
   mix-blend-mode: screen lifts the combined composite onto the shader
   ring; per-frame opacity attributes on each inner group still drive the
   independent fade-in / fade-out cycles for the halo and the catch-light.

   Why a single SVG: the circle variant anchors halo + catch-light at the same
   perimeter point, so they overlap in the bright zone. Two separately-
   screened SVGs would double-screen the overlap (A + B + C - AB - AC -
   BC + ABC instead of A + B + C - AB - AC once both groups composite
   in source-over inside one SVG and then screen against the host once).
   That overlap looked muted versus canonical specifically on the circle
   variant where both layers travel together.

   Source-of-truth opacity: #btnGlowSvg drops to 0.7 in dark and 0.2746 in
   light (index.html L632/L643). */
.metal-fx-glow-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  z-index: 3;
  pointer-events: none;
  opacity: 0.7;
}
.metal-fx-root[data-theme='light'] .metal-fx-glow-svg {
  /* Light-mode 1-px overscan mirrors .btn-glow-svg in metal.html so the
     halo stays glued to the visible silhouette (the shader ring there sits
     1 px outside the host's padding box). */
  inset: -1px;
  width: calc(100% + 2px);
  height: calc(100% + 2px);
  mix-blend-mode: multiply;
  /* Source-of-truth: html[data-theme="light"] #btnGlowSvg { opacity: 0.2746 }
     \u2192 \u221235 % from 0.4225 from the original 0.7 dark-mode opacity. */
  opacity: 0.2746;
  filter: saturate(5.355) brightness(0.78);
}
/* Circle light-mode small variants (e.g. 36\xD736 send button): the geometrically
   shrunk halo loses density when multiplied against #ffffff. Mirror the
   canonical override at index.html L2316 \u2014 bump saturation + drop brightness
   so the small glow holds together visually. */
.metal-fx-root[data-variant='circle'][data-shape='circle'][data-theme='light'] .metal-fx-glow-svg {
  filter: saturate(7.5) brightness(0.6);
}

/* The wrapped child \u2014 hoisted into z=5 so it sits above every overlay, with
   normalized chrome so consumer button styles don't fight the metal frame. */
.metal-fx-content {
  position: relative;
  z-index: 5;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  pointer-events: none;
}
.metal-fx-content > * {
  pointer-events: auto;
}
.metal-fx-root[data-normalize='true'] .metal-fx-content > * {
  background: transparent !important;
  border: 0 !important;
  outline: 0 !important;
  box-shadow: none !important;
  /* Sizing: we deliberately DO NOT force \`width: 100%; height: 100%\` on the
     child here. That used to be the contract ("the wrapper is the visible
     button surface; the child stretches to fill it"), but it created a cyclic
     percentage dependency: the wrapper is \`inline-flex\` with no intrinsic
     size, .metal-fx-content is \`width/height: 100%\` of the wrapper, and the
     child was \`100%\` of .metal-fx-content. With nothing breaking the cycle,
     icon-only / class-sized children collapsed.

     The new contract: the child sizes itself (intrinsic content, CSS class,
     or inline style \u2014 all work), and the wrapper's \`inline-flex\` wraps it
     tightly. Consumers who want a metal frame BIGGER than the child (e.g.
     padding around an icon) size <MetalFx style={{ width, height }}> AND
     explicitly set width/height on the child to fill (or accept that the
     child renders at its intrinsic size, centered).

     Typography is intentionally NOT touched. We used to apply
     \`color: inherit; font: inherit;\` here to "match" the wrapper, but
     \`font: inherit\` is a shorthand that overrides font-family, font-size,
     font-weight, AND line-height on the child \u2014 which (a) shrank the
     button height (line-height changes propagate through the flex
     content box) and (b) scaled em-based icons / font-icons inside the
     child to whatever the wrapper inherited. The wrapper now stays out
     of the child's typography entirely; consumers who want typographic
     normalization can apply it themselves on the child element. */
}

[data-metal-fx-reflection] {
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: inherit;
  overflow: hidden;
  z-index: 0;
  isolation: isolate;
}
.metal-fx-reflection-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  filter: blur(4px) saturate(1.2) brightness(1.58);
}
.metal-fx-reflection-stroke-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  filter: saturate(1.35) brightness(1.75);
}
/* Hosts that participate as reflection targets need positioning + isolation
   so the wrap composites only against the host (not the parent stack). The
   wrap injects these inline as well, but stating them here keeps reflections
   working on hosts that already have other inline styles applied. */
[data-metal-fx-reflect-host] {
  isolation: isolate;
}
`,So=!1;function Ni(){if(So||typeof document>"u")return;if(document.getElementById(Gn)){So=!0;return}let e=document.createElement("style");e.id=Gn,e.textContent=Ui,document.head.appendChild(e),So=!0}Ni();var zi={position:"absolute",inset:0,width:"100%",height:"100%"},Di={position:"absolute",inset:3},$i={position:"absolute",inset:0,pointerEvents:"none",zIndex:3,borderRadius:"inherit"},Vi={position:"absolute",inset:0,pointerEvents:"none",zIndex:4},Ot=new Map;function Gi(){let e=globalThis;e.__MFX_DEBUG__&&(e.__mfxGlow=Ot)}mr((e,t)=>{let n=Ot.get(e);return n?ti(n.handles,e,t,e.opacityMul*e.glowGain,n.themeRef.current):!1});function Wi(e){let[t,n]=(0,G.useState)(()=>e!=="auto"?e:typeof window>"u"||!window.matchMedia||window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");return(0,G.useEffect)(()=>{if(e!=="auto"){n(e);return}if(typeof window>"u"||!window.matchMedia)return;let a=window.matchMedia("(prefers-color-scheme: dark)"),o=()=>n(a.matches?"dark":"light");return o(),a.addEventListener("change",o),()=>a.removeEventListener("change",o)},[e]),t}var Ca=(0,G.forwardRef)(function({children:e,variant:t="button",preset:n="chromatic",theme:a="auto",strength:o=1,glowGain:i=1,paused:r=!1,borderRadius:l,normalizeHostStyles:s=!0,reflectionTargets:c,disableGlow:u=!1,innerShadow:d,shaderScale:m,ringCssPx:p,scale:g=1,mask:f,glowMode:y="mask",className:b,style:v,...h},M){let w=(0,G.useRef)(null),O=(0,G.useRef)(null),L=(0,G.useRef)(null),I=(0,G.useRef)(null),B=(0,G.useRef)(null),Q=(0,G.useRef)(null),U=(0,G.useRef)(null),$=(0,G.useRef)(null),C=(0,G.useRef)("dark"),V=(0,G.useRef)(0),[J,q]=(0,G.useState)(!1),T=Wi(a),_=(0,G.useMemo)(()=>Ja(),[]);C.current=T;let k=t==="circle"?"circle":"pill",oe=!u;(0,G.useImperativeHandle)(M,()=>w.current,[]);let K=(P,F)=>{if(k==="circle")return Math.min(P,F)/2;let N=typeof l=="number"?l:(()=>{var z;let D=(z=Q.current)==null?void 0:z.firstElementChild;if(D){let de=parseFloat(getComputedStyle(D).borderTopLeftRadius);if(Number.isFinite(de)&&de>0)return de}return V.current})();return Math.min(N,Math.min(P,F)/2)};(0,G.useEffect)(()=>{_&&hr(n,T)},[n,T,_]),(0,G.useEffect)(()=>{let P=U.current;P&&ut(P,{mask:f??null})},[f]),(0,G.useEffect)(()=>{let P=U.current;P&&ut(P,{paused:r})},[r]),(0,G.useEffect)(()=>{let P=U.current;if(!P)return;let F={};m!==void 0&&(F.shaderScale=m),p!==void 0&&(F.ringCssPx=p),g!==void 0&&(F.scale=g),Object.keys(F).length>0&&ut(P,F)},[m,p,g]),(0,G.useLayoutEffect)(()=>{let P=O.current,F=w.current,N=L.current;if(!P||!F||!_)return;{let E=getComputedStyle(F),X=parseFloat(E.borderTopLeftRadius);V.current=Number.isFinite(X)?X:0}let z=()=>{let E=F.getBoundingClientRect(),X=Math.max(1,Math.round(E.width)),Z=Math.max(1,Math.round(E.height));return{cssWidth:X,cssHeight:Z,cornerRadius:K(X,Z)}},D=z();U.current=ar({onComposite:()=>{let E=U.current,X=$.current;E&&X&&ei(X,E.deform);let Z=B.current;E&&Z&&va(Z,E.deform)},hostCanvas:P,cssWidth:D.cssWidth,cssHeight:D.cssHeight,cornerRadius:D.cornerRadius,kind:k,paused:r,shaderScale:m,ringCssPx:p,scale:g,mask:f??null,onFirstCopy:()=>q(!0)}),F.style.setProperty("--mfx-radius",`${D.cornerRadius}px`),F.style.borderRadius=`${D.cornerRadius}px`;let de=(E,X)=>{if(!f||y==="ring")return{};let Z=window.devicePixelRatio||1,me=document.createElement("canvas");me.width=Math.max(1,Math.round(E*Z)),me.height=Math.max(1,Math.round(X*Z));let nt=me.getContext("2d");if(!nt)return{};nt.fillStyle="#fff",f(nt,me.width,me.height,Z);let at=nt.getImageData(0,0,me.width,me.height).data,Nt=[],Pe=Math.max(1,Math.round(2*Z));for(let rt=Pe>>1;rt<me.height;rt+=Pe)for(let Ee=Pe>>1;Ee<me.width;Ee+=Pe)at[(rt*me.width+Ee)*4+3]>128&&Nt.push({x:Ee/Z,y:rt/Z});return{samplePoints:Nt,maskDataUrl:me.toDataURL("image/png")}};N&&($.current=Tn(N,{width:D.cssWidth,height:D.cssHeight,cornerRadius:D.cornerRadius,kind:k,scale:g,...de(D.cssWidth,D.cssHeight)}));let se=E=>{if(!N)return;let X=$.current;N.innerHTML="",$.current=Tn(N,{width:E.cssWidth,height:E.cssHeight,cornerRadius:E.cornerRadius,kind:k,scale:g,...de(E.cssWidth,E.cssHeight)}),X&&ni(X,$.current);let Z=U.current;Z&&$.current&&Ot.set(Z,{handles:$.current,themeRef:C})},le=()=>d?d===!0?An:{...An,...d}:null,ne=E=>{let X=I.current,Z=U.current;Bn(B.current),B.current=null;let me=le();!X||!Z||!me||(B.current=ai(X,{width:E.cssWidth,height:E.cssHeight,cornerRadius:E.cornerRadius,kind:k,ring:Z.ringCssPx},me))};ne(D);let he=0,ue=D.cssWidth,ae=D.cssHeight,A=D.cornerRadius,W=new ResizeObserver(()=>{he===0&&(he=requestAnimationFrame(()=>{he=0;let E=z(),X=U.current;!X||Math.abs(E.cssWidth-ue)<.5&&Math.abs(E.cssHeight-ae)<.5&&Math.abs(E.cornerRadius-A)<.5||(ue=E.cssWidth,ae=E.cssHeight,A=E.cornerRadius,ut(X,{cssWidth:E.cssWidth,cssHeight:E.cssHeight,cornerRadius:E.cornerRadius}),F.style.setProperty("--mfx-radius",`${E.cornerRadius}px`),F.style.borderRadius=`${E.cornerRadius}px`,se(E),ne(E))}))});W.observe(F);let H=null,re=()=>{let E=U.current;if(E&&cr(E)){let X=z();se(X),ne(X)}_e()},_e=()=>{H?.removeEventListener("change",re),H=typeof window.matchMedia=="function"?window.matchMedia(`(resolution: ${window.devicePixelRatio||1}dppx)`):null,H?.addEventListener("change",re)};_e();let ve=wr(E=>{E&&U.current&&se(z())}),xe=null;return typeof IntersectionObserver<"u"&&(xe=new IntersectionObserver(E=>{let X=U.current;if(X)for(let Z of E)lr(X,Z.isIntersecting)},{rootMargin:"64px"}),xe.observe(F)),U.current&&$.current&&(Ot.set(U.current,{handles:$.current,themeRef:C}),ir(U.current)),Sr(),Gi(),()=>{Cr(),Bn(B.current),B.current=null,W.disconnect(),H?.removeEventListener("change",re),xe?.disconnect(),ve(),he!==0&&cancelAnimationFrame(he);let E=U.current;E&&(Ot.delete(E),sr(E),rr(E)),U.current=null,$.current=null,N&&(N.innerHTML="")}},[k]),(0,G.useEffect)(()=>{let P=U.current;P&&ut(P,{opacityMul:Math.max(0,Math.min(1,o)),glowGain:Math.max(0,i)})},[o,i,t]),(0,G.useEffect)(()=>{let P=U.current,F=w.current;if(!P||!F||!c||T!=="dark")return;P.onAfterFrame=Pi;let N=c.flatMap(z=>{let D="current"in z?z:z.ref,de="current"in z?1:z.strength??1;return D.current?[{el:D.current,strength:de}]:[]});for(let{el:z,strength:D}of N)Ii(z,P,F,D);return()=>{P.onAfterFrame=void 0;for(let{el:z}of N)Fi(z)}},[c,T]),(0,G.useEffect)(()=>{let P=w.current,F=U.current;if(!P||!F)return;let N=K(F.cssWidth,F.cssHeight);ut(F,{cornerRadius:N}),P.style.setProperty("--mfx-radius",`${N}px`),P.style.borderRadius=`${N}px`},[l,T,t,k]);let ee=(0,G.useMemo)(()=>({...v,"--mfx-strength":String(Math.min(1,Math.max(0,o))),opacity:J?1:0,visibility:J?"visible":"hidden",transition:J?"opacity 0.15s ease-out":"none"}),[v,o,J]);return _?(0,Re.jsxs)("div",{...h,ref:w,className:b?`metal-fx-root ${b}`:"metal-fx-root","data-variant":t,"data-shape":k,"data-theme":T,"data-paused":r?"true":void 0,"data-normalize":s?"true":"false",style:ee,children:[(0,Re.jsx)("canvas",{ref:O,className:"metal-fx-canvas",style:zi}),(0,Re.jsx)("div",{className:"metal-fx-inner","aria-hidden":"true",style:Di}),(0,Re.jsx)("div",{ref:L,"aria-hidden":"true",style:{...$i,display:oe?void 0:"none"}}),d?(0,Re.jsx)("div",{ref:I,"aria-hidden":"true",style:Vi}):null,(0,Re.jsx)("div",{ref:Q,className:"metal-fx-content",children:e})]}):(0,Re.jsx)("div",{...h,ref:w,className:b?`metal-fx-fallback ${b}`:"metal-fx-fallback","data-metal-fx-unsupported":"",style:{display:"inline-flex",...v},children:e})});Ca.displayName="MetalFx";function Ra(e,t,n,a){let o=getComputedStyle(n),i=t.getBoundingClientRect(),r=document.createRange();r.selectNodeContents(n);let l=r.getBoundingClientRect();r.detach(),e.save(),e.scale(a,a),e.font=`${o.fontStyle} ${o.fontWeight} ${o.fontSize} ${o.fontFamily}`,e.textAlign="left",e.textBaseline="alphabetic";let s=n.textContent??"",c=e.measureText(s),u=c.fontBoundingBoxAscent??parseFloat(o.fontSize)*.9,d=c.fontBoundingBoxDescent??parseFloat(o.fontSize)*.2,m=l.left-i.left,p=l.top-i.top+(l.height-(u+d))/2+u;e.fillText(s,m,p),e.restore()}var ka={offsetY:1,blur:.5,alpha:.9},Co=Object.freeze({metalOpacity:.62,shaderScale:2.8,glowGain:2.5,innerShadow:ka});function Hi(e,t,n,a){let o=window.devicePixelRatio||1,i=t.getBoundingClientRect(),r=Math.max(1,Math.round(i.width*o)),l=Math.max(1,Math.round(i.height*o)),s=document.createElement("canvas");s.width=r,s.height=l;let c=s.getContext("2d",{willReadFrequently:!0}),u=e.getContext("2d");if(!c||!u)return;c.fillStyle="#fff",Ra(c,t,n,o);let d=c.getImageData(0,0,r,l).data,m=r*l,p=new Float32Array(m);for(let h=0,M=3;h<m;h++,M+=4)p[h]=d[M]/255;let g=Math.max(1,Math.round(a.offsetY*o))*r,f=new Float32Array(m);for(let h=0;h<m;h++){let M=h>=g?p[h-g]:0;f[h]=Math.max(0,p[h]-M)}let y=ao(f,r,l,a.blur*o);e.width=r,e.height=l,e.style.width=`${i.width}px`,e.style.height=`${i.height}px`;let b=u.createImageData(r,l),v=b.data;for(let h=0,M=0;h<m;h++,M+=4)v[M]=255,v[M+1]=255,v[M+2]=255,v[M+3]=Math.round(Math.min(1,y[h]*p[h]*a.alpha)*255);u.putImageData(b,0,0)}var Wn="mfx-bare-style",Xi=".metal-fx-root[data-mfx-bare]{background:transparent!important}.metal-fx-root[data-mfx-bare]::before,.metal-fx-root[data-mfx-bare]::after{box-shadow:none!important}.metal-fx-root[data-mfx-bare] .metal-fx-inner{display:none!important}";function Ji({children:e,font:t,color:n,strength:a=1,theme:o,reflectionTargets:i,className:r,innerShadow:l=ka,glow:s=!1,glowGain:c=Co.glowGain,metalOpacity:u=Co.metalOpacity,shaderScale:d=Co.shaderScale}){let m=(0,G.useRef)(null),p=(0,G.useRef)(null);(0,G.useEffect)(()=>{var y,b,v,h;if(!document.getElementById(Wn)){let O=document.createElement("style");O.id=Wn,O.textContent=Xi,document.head.appendChild(O)}(y=m.current)==null||y.setAttribute("data-mfx-bare","");let M=(b=m.current)==null?void 0:b.querySelector("canvas.metal-fx-canvas");M&&(M.style.zIndex="6");let w=(h=(v=m.current)==null?void 0:v.querySelector(".metal-fx-glow-svg"))==null?void 0:h.parentElement;w&&(w.style.zIndex="7")},[]),(0,G.useEffect)(()=>{var y;let b=m.current,v=p.current;if(!b||!v||!l)return;let h=document.createElement("canvas");h.className="metal-fx-text-rim",h.setAttribute("aria-hidden","true"),h.style.cssText="position:absolute;left:0;top:0;pointer-events:none;z-index:8",b.appendChild(h);let M=()=>Hi(h,b,v,l);M();let w=!0;(y=document.fonts)==null||y.ready.then(()=>{w&&M()});let O=new ResizeObserver(M);O.observe(b);let L=null,I=()=>{L?.removeEventListener("change",B),L=typeof window.matchMedia=="function"?window.matchMedia(`(resolution: ${window.devicePixelRatio||1}dppx)`):null,L?.addEventListener("change",B)},B=()=>{w&&(M(),I())};return I(),()=>{w=!1,O.disconnect(),L?.removeEventListener("change",B),h.remove()}},[l]);let g=(0,G.useCallback)((y,b,v,h)=>{let M=m.current,w=p.current;M&&w&&Ra(y,M,w,h)},[]),f={font:t,color:n,letterSpacing:0,whiteSpace:"nowrap"};return(0,Re.jsx)(Ca,{ref:m,preset:"chromatic",theme:o,strength:a*u,glowGain:c,disableGlow:!s,mask:g,reflectionTargets:i,shaderScale:d,borderRadius:4,style:{background:"transparent",borderRadius:4},children:(0,Re.jsx)("span",{ref:p,className:r,style:f,"aria-label":e,children:e})})}var Yi=45;var qi=26.667,Ki=(Yi-qi)/2;var Zi=Object.freeze({metalOpacity:.8,shaderScale:1.6,core:Object.freeze({r:46,blur:100,a:.94,size:49}),gradient:0,glow:.41});var ji=Object.freeze({enabled:!0,applyTo:"ring",strength:.74,fadeInMs:200,fadeOutMs:350,smoothMs:140,reach:36,blob:13,liquidBlob:10,maxDisp:9,gain:.6,pressGain:.55,pullGain:.49,press:5,liquid:7.5,liquidReach:8,liquidStiffness:53,liquidDamping:9,stiffness:260,damping:13,mass:1,follow:.32,mapRes:2,smooth:.25}),Qi={...ji};function es(e,t=()=>Qi){(0,G.useEffect)(()=>{let n=e.current;if(!n||typeof document>"u")return;let a=n.querySelector("canvas.metal-fx-canvas"),o=n.querySelector(".metal-fx-inner"),i=null,r=null,l=!1,s=!1,c=0,u=0,d=0,m=0,p=0,g=0,f=0,y=0,b=0,v=0,h=0,M=0,w=0,O=0,L=0,I=0,B=0,Q=0,U=NaN,$=NaN,C=NaN,V=NaN,J=NaN,q=0,T=0,_=0,k=1,oe=1,K=(j,S,te)=>{let pe=j-c,fe=S-u,we=pe*pe+fe*fe,ke=Math.exp(-we/k),Ue=Math.exp(-we/oe);te.x=q*ke+pe*_*Ue,te.y=T*ke+fe*_*Ue},ee={x:0,y:0},P=(j,S,te)=>{K(j,S,ee),te.x=j+ee.x,te.y=S+ee.y},F="mfx-bend-style";if(!document.getElementById(F)){let j=document.createElement("style");j.id=F,j.textContent=".metal-fx-root[data-mfx-bend]::before,.metal-fx-root[data-mfx-bend]::after{box-shadow:none!important}",document.head.appendChild(j)}let N=!1,z=null,D=n.style.background,de=o?.style.visibility??"",se=j=>{if(!j||j==="none")return null;let S=j.match(/^(rgba?\([^)]*\)|#[0-9a-fA-F]+|[a-z]+)\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px/);return S?{color:S[1],spread:Math.abs(parseFloat(S[5]))}:null},le=j=>{if(N||!a)return;let S=se(getComputedStyle(n,"::after").boxShadow),te=o?se(getComputedStyle(o).boxShadow):null,pe=o&&parseFloat(getComputedStyle(o).inset)||0;z={fill:getComputedStyle(n).backgroundColor,rim:S&&S.spread>0?{inset:0,width:S.spread,color:S.color}:null,hairline:te&&te.spread>0?{inset:pe,width:te.spread,color:te.color}:null},n.style.background="transparent",n.setAttribute("data-mfx-bend",""),o&&(o.style.visibility="hidden"),un(a,P,z,j),N=!0},ne=()=>{!N||!a||(un(a,null,null,0),n.style.background=D,n.removeAttribute("data-mfx-bend"),o&&(o.style.visibility=de),N=!1)},he=`mfx-bend-${Math.random().toString(36).slice(2,8)}`,ue="http://www.w3.org/2000/svg",ae=.75,A=document.createElementNS(ue,"svg");A.setAttribute("aria-hidden","true"),A.style.cssText="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";let W=document.createElementNS(ue,"filter");W.setAttribute("id",he),W.setAttribute("x",`-${ae*100}%`),W.setAttribute("y",`-${ae*100}%`),W.setAttribute("width",`${(1+2*ae)*100}%`),W.setAttribute("height",`${(1+2*ae)*100}%`),W.setAttribute("color-interpolation-filters","sRGB");let H=document.createElementNS(ue,"feFlood");H.setAttribute("flood-color","rgb(128,128,0)"),H.setAttribute("flood-opacity","1"),H.setAttribute("result","neutral");let re=document.createElementNS(ue,"feImage");re.setAttribute("result","img"),re.setAttribute("preserveAspectRatio","none");let _e=document.createElementNS(ue,"feComposite");_e.setAttribute("in","img"),_e.setAttribute("in2","neutral"),_e.setAttribute("operator","over"),_e.setAttribute("result","map");let ve=document.createElementNS(ue,"feDisplacementMap");ve.setAttribute("in","SourceGraphic"),ve.setAttribute("in2","map"),ve.setAttribute("xChannelSelector","R"),ve.setAttribute("yChannelSelector","G"),ve.setAttribute("result","bent");let xe=document.createElementNS(ue,"feGaussianBlur");xe.setAttribute("in","bent"),xe.setAttribute("stdDeviation","0");for(let j of[H,re,_e,ve,xe])W.appendChild(j);A.appendChild(W),document.body.appendChild(A);let E=document.createElement("canvas"),X=E.getContext("2d",{alpha:!1,willReadFrequently:!0}),Z=null,me=null,nt=4278222976,at=!1,Nt=n.style.filter,Pe=()=>{at&&(n.style.filter=Nt,at=!1)},rt=(j,S,te,pe)=>{if(!X)return;let fe=Math.max(.25,j.mapRes),we=-S*ae,ke=-te*ae,Ue=S*(1+2*ae),Ae=te*(1+2*ae),be=Math.max(2,Math.round(Ue*fe)),Ne=Math.max(2,Math.round(Ae*fe));(E.width!==be||E.height!==Ne||!Z||!me)&&(E.width=be,E.height=Ne,Z=X.createImageData(be,Ne),me=new Uint32Array(Z.data.buffer)),me.fill(nt);let it=Z.data,ze=3*Math.max(j.blob,j.liquidBlob),$t=Math.max(0,Math.floor((c-ze-we)*fe)),yt=Math.min(be-1,Math.ceil((c+ze-we)*fe)),io=Math.max(0,Math.floor((u-ze-ke)*fe)),so=Math.min(Ne-1,Math.ceil((u+ze-ke)*fe)),Vt=255/pe;for(let De=io;De<=so;De++){let Mt=ke+(De+.5)/fe,Ye=(De*be+$t)*4;for(let st=$t;st<=yt;st++,Ye+=4){let Gt=we+(st+.5)/fe;K(Gt,Mt,ee);let Oe=127.5-ee.x*Vt;Oe=Oe<0?0:Oe>255?255:Oe;let qe=127.5-ee.y*Vt;qe=qe<0?0:qe>255?255:qe,it[Ye]=Oe,it[Ye+1]=qe}}X.putImageData(Z,0,0),re.setAttribute("x",we.toFixed(2)),re.setAttribute("y",ke.toFixed(2)),re.setAttribute("width",Ue.toFixed(2)),re.setAttribute("height",Ae.toFixed(2)),re.setAttribute("href",E.toDataURL("image/png")),ve.setAttribute("scale",pe.toFixed(2)),xe.setAttribute("stdDeviation",Math.max(0,j.smooth).toFixed(3)),at||(n.style.filter=`url(#${he})`,at=!0)},Ee=()=>{I===0&&(B=performance.now(),I=requestAnimationFrame(Wo))},Wo=j=>{I=0;let S=t(),te=Math.min(.032,Math.max(.001,(j-B)/1e3));B=j;let pe=n.getBoundingClientRect(),fe=pe.width,we=pe.height,ke=fe/2,Ue=we/2,Ae=0,be=0;if(M=0,S.enabled&&i){let je=i.x-pe.left,lo=i.y-pe.top,Yo=je-ke,qo=lo-Ue,$e=Math.hypot(Yo,qo),jo=Math.min(fe,we)/2,Qo=Math.max(fe,we)/2+S.reach,Ea=s;s=$e<Qo;let co=Math.max(0,1-Math.abs($e-jo)/Math.max(1,S.liquidReach));if(M=co*co*(3-2*co),s){Ea||(c=je,u=lo);let Jo=1-Math.pow(1-Math.min(.999,S.follow),te*60);c+=(je-c)*Jo,u+=(lo-u)*Jo;let Ko=1-Math.max(0,($e-(Qo-S.reach))/S.reach);Ae=O*(S.gain/100)*Ko,be=L*(S.gain/100)*Ko;let Zo=$e>.001?Yo/$e:0,en=$e>.001?qo/$e:0,uo=jo-$e;if(uo>0){let _t=uo*S.pressGain;Ae-=Zo*_t,be-=en*_t}else{let _t=-uo,mo=Math.max(0,1-_t/Math.max(1,S.reach)),tn=_t*S.pullGain*(mo*mo*(3-2*mo));Ae+=Zo*tn,be+=en*tn}let ho=Math.hypot(Ae,be);ho>S.maxDisp&&(Ae*=S.maxDisp/ho,be*=S.maxDisp/ho)}}else s=!1;O*=Math.exp(-te*12),L*=Math.exp(-te*12);let Ne=1-Math.exp(-(te*1e3)/Math.max(1,S.smoothMs));b+=(Ae-b)*Ne,v+=(be-v)*Ne;let it=Math.max(.05,S.mass);p+=(-S.stiffness*(d-b)-S.damping*p)/it*te,g+=(-S.stiffness*(m-v)-S.damping*g)/it*te,d+=p*te,m+=g*te;let ze=l&&s&&S.enabled?S.press:0,$t=s&&S.enabled?S.liquid*(M+(l?.5:0)):0;h+=($t-h)*Ne,y+=(-S.liquidStiffness*(f-h)-S.liquidDamping*y)/it*te,f+=y*te;let yt=s&&S.enabled?1:0,io=Math.max(1,yt?S.fadeInMs:S.fadeOutMs)/3;w+=(yt-w)*(1-Math.exp(-(te*1e3)/io)),w<.002&&yt===0&&(w=0);let so=Math.hypot(d,m),Vt=!s&&w===0&&so<.05&&Math.hypot(p,g)<1&&Math.abs(f)<.05&&ze===0;if(S.applyTo==="ring"?Pe():ne(),Vt){d=m=p=g=f=y=0,b=v=h=0,U=$=C=V=J=NaN,ne(),Pe();return}let De=Math.max(0,S.strength)*w,Mt=ke-c,Ye=Ue-u,st=Math.hypot(Mt,Ye)||1;Mt/=st,Ye/=st;let Gt=Math.max(.5,S.blob),Oe=Math.max(.5,S.liquidBlob);k=2*Gt*Gt,oe=2*Oe*Oe,q=(d+Mt*ze)*De,T=(m+Ye*ze)*De,_=f/Oe*De;let qe=!(Math.abs(d-U)<.05&&Math.abs(m-$)<.05&&Math.abs(f-C)<.05&&Math.abs(c-V)<.05&&Math.abs(u-J)<.05),Ta=j-Q>=1e3/60-.5;if(qe&&Ta)if(Q=j,U=d,$=m,C=f,V=c,J=u,S.applyTo==="ring"&&a){let je=Math.ceil((S.maxDisp+S.liquid*1.5)*Math.max(1,S.strength))+4;le(je),ur(a)}else{let je=Math.max(1,(S.maxDisp+S.liquid*1.5)*2*Math.max(1,S.strength));rt(S,fe,we,je)}else S.applyTo==="ring"&&a&&!N&&le(Math.ceil((S.maxDisp+S.liquid*1.5)*Math.max(1,S.strength))+4);I=requestAnimationFrame(Wo)},Ho=j=>{let S=performance.now();if(r){let te=Math.max(.004,(S-r.t)/1e3),pe=1-Math.exp(-te/.04);O+=((j.clientX-r.x)/te-O)*pe,L+=((j.clientY-r.y)/te-L)*pe}r={x:j.clientX,y:j.clientY,t:S},i={x:j.clientX,y:j.clientY},Ee()},zt=()=>{i=null,r=null,Ee()},Xo=()=>{l=!0,Ee()},Dt=()=>{l=!1,Ee()};return document.addEventListener("pointermove",Ho,{passive:!0}),document.addEventListener("pointerleave",zt),window.addEventListener("blur",zt),n.addEventListener("pointerdown",Xo),document.addEventListener("pointerup",Dt),document.addEventListener("pointercancel",Dt),()=>{I!==0&&cancelAnimationFrame(I),document.removeEventListener("pointermove",Ho),document.removeEventListener("pointerleave",zt),window.removeEventListener("blur",zt),n.removeEventListener("pointerdown",Xo),document.removeEventListener("pointerup",Dt),document.removeEventListener("pointercancel",Dt),ne(),Pe(),A.parentNode&&A.parentNode.removeChild(A)}},[e,t])}export{Ca as a,Ji as b,Qi as c,es as d};
