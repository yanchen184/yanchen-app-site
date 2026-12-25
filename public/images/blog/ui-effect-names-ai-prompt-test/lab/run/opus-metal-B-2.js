import{b as Te}from"./c-57MNAJFG.js";import{a as X,b as Q}from"./c-K5K75P3W.js";import{b as I}from"./c-427Z5ASM.js";var Ae=I(X(),1),Me=I(Te(),1);var q=I(X(),1);var B=I(X(),1);var he=`#version 300 es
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

  #ifdef ADD_HELPERS
  v_responsiveHelperBox = uv;
  v_responsiveHelperBox *= responsiveBoxScale;
  v_responsiveHelperBox += boxOrigin * (responsiveBoxScale - 1.);
  #endif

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
}`;var ge=1920*1080*4,j=class{parentElement;canvasElement;gl;program=null;uniformLocations={};fragmentShader;rafId=null;lastRenderTime=0;currentFrame=0;speed=0;currentSpeed=0;providedUniforms;mipmaps=[];hasBeenDisposed=!1;resolutionChanged=!0;textures=new Map;minPixelRatio;maxPixelCount;isSafari=Ve();uniformCache={};textureUnitMap=new Map;ownerDocument;constructor(e,i,o,a,s=0,n=0,r=2,m=ge,c=[]){if(e?.nodeType===1)this.parentElement=e;else throw new Error("Paper Shaders: parent element must be an HTMLElement");if(this.ownerDocument=e.ownerDocument,!this.ownerDocument.querySelector("style[data-paper-shader]")){let d=this.ownerDocument.createElement("style");d.innerHTML=Ie,d.setAttribute("data-paper-shader",""),this.ownerDocument.head.prepend(d)}let h=this.ownerDocument.createElement("canvas");this.canvasElement=h,this.parentElement.prepend(h),this.fragmentShader=i,this.providedUniforms=o,this.mipmaps=c,this.currentFrame=n,this.minPixelRatio=r,this.maxPixelCount=m;let u=h.getContext("webgl2",{antialias:!1,depth:!1,stencil:!1,...a});if(!u)throw new Error("Paper Shaders: WebGL is not supported in this browser");this.gl=u,this.gl.pixelStorei(this.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),this.initProgram(),this.setupPositionAttribute(),this.setupUniforms(),this.setUniformValues(this.providedUniforms),this.setupResizeObserver(),visualViewport?.addEventListener("resize",this.handleVisualViewportChange),this.setupIntersectionObserver(),this.setSpeed(s),this.parentElement.setAttribute("data-paper-shader",""),this.parentElement.paperShaderMount=this,this.ownerDocument.addEventListener("visibilitychange",this.handleDocumentVisibilityChange)}initProgram=()=>{let e=ze(this.gl,he,this.fragmentShader);e&&(this.program=e,this.gl.useProgram(e))};setupPositionAttribute=()=>{let e=this.gl.getAttribLocation(this.program,"a_position"),i=this.gl.createBuffer();this.gl.bindBuffer(this.gl.ARRAY_BUFFER,i);let o=[-1,-1,1,-1,-1,1,-1,1,1,-1,1,1];this.gl.bufferData(this.gl.ARRAY_BUFFER,new Float32Array(o),this.gl.STATIC_DRAW),this.gl.enableVertexAttribArray(e),this.gl.vertexAttribPointer(e,2,this.gl.FLOAT,!1,0,0)};setupUniforms=()=>{let e={u_time:this.gl.getUniformLocation(this.program,"u_time"),u_pixelRatio:this.gl.getUniformLocation(this.program,"u_pixelRatio"),u_resolution:this.gl.getUniformLocation(this.program,"u_resolution")};Object.entries(this.providedUniforms).forEach(([i,o])=>{if(e[i]=this.gl.getUniformLocation(this.program,i),o instanceof HTMLImageElement){let a=`${i}AspectRatio`;e[a]=this.gl.getUniformLocation(this.program,a)}}),this.uniformLocations=e};renderScale=1;parentWidth=0;parentHeight=0;parentDevicePixelWidth=0;parentDevicePixelHeight=0;devicePixelsSupported=!1;intersectionObserver=null;isInViewport=!0;resizeObserver=null;setupResizeObserver=()=>{this.resizeObserver=new ResizeObserver(([e])=>{if(e?.borderBoxSize[0]){let i=e.devicePixelContentBoxSize?.[0];i!==void 0&&(this.devicePixelsSupported=!0,this.parentDevicePixelWidth=i.inlineSize,this.parentDevicePixelHeight=i.blockSize),this.parentWidth=e.borderBoxSize[0].inlineSize,this.parentHeight=e.borderBoxSize[0].blockSize}this.handleResize()}),this.resizeObserver.observe(this.canvasElement)};setupIntersectionObserver=()=>{let e=this.ownerDocument.defaultView;e?.IntersectionObserver&&(this.intersectionObserver=new e.IntersectionObserver(([i])=>{this.isInViewport=i?.isIntersecting??!0,this.updateCurrentSpeed()}),this.intersectionObserver.observe(this.parentElement))};handleVisualViewportChange=()=>{this.resizeObserver?.disconnect(),this.setupResizeObserver()};handleResize=()=>{let e=0,i=0,o=Math.max(1,window.devicePixelRatio),a=visualViewport?.scale??1;if(this.devicePixelsSupported){let h=Math.max(1,this.minPixelRatio/o);e=this.parentDevicePixelWidth*h*a,i=this.parentDevicePixelHeight*h*a}else{let h=Math.max(o,this.minPixelRatio)*a;if(this.isSafari){let u=Fe(this.ownerDocument);h*=Math.max(1,u)}e=Math.round(this.parentWidth)*h,i=Math.round(this.parentHeight)*h}let s=Math.sqrt(this.maxPixelCount)/Math.sqrt(e*i),n=Math.min(1,s),r=Math.round(e*n),m=Math.round(i*n),c=r/Math.round(this.parentWidth);(this.canvasElement.width!==r||this.canvasElement.height!==m||this.renderScale!==c)&&(this.renderScale=c,this.canvasElement.width=r,this.canvasElement.height=m,this.resolutionChanged=!0,this.gl.viewport(0,0,this.gl.canvas.width,this.gl.canvas.height),this.render(performance.now()))};render=e=>{if(this.hasBeenDisposed)return;if(this.program===null){console.warn("Tried to render before program or gl was initialized");return}let i=e-this.lastRenderTime;this.lastRenderTime=e,this.currentSpeed!==0&&(this.currentFrame+=i*this.currentSpeed),this.gl.clear(this.gl.COLOR_BUFFER_BIT),this.gl.uniform1f(this.uniformLocations.u_time,this.currentFrame*.001),this.resolutionChanged&&(this.gl.uniform2f(this.uniformLocations.u_resolution,this.gl.canvas.width,this.gl.canvas.height),this.gl.uniform1f(this.uniformLocations.u_pixelRatio,this.renderScale),this.resolutionChanged=!1),this.gl.drawArrays(this.gl.TRIANGLES,0,6),this.currentSpeed!==0?this.requestRender():this.rafId=null};requestRender=()=>{this.rafId!==null&&cancelAnimationFrame(this.rafId),this.rafId=requestAnimationFrame(this.render)};setTextureUniform=(e,i)=>{if(!i.complete||i.naturalWidth===0)throw new Error(`Paper Shaders: image for uniform ${e} must be fully loaded`);let{texture:o,textureUnit:a}=this.createTexture(e);this.gl.texImage2D(this.gl.TEXTURE_2D,0,this.gl.RGBA,this.gl.RGBA,this.gl.UNSIGNED_BYTE,i),this.mipmaps.includes(e)&&(this.gl.generateMipmap(this.gl.TEXTURE_2D),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_MIN_FILTER,this.gl.LINEAR_MIPMAP_LINEAR));let s=this.gl.getError();if(s!==this.gl.NO_ERROR||o===null){console.error("Paper Shaders: WebGL error when uploading texture:",s);return}this.textures.set(e,o);let n=this.uniformLocations[e];if(n){this.gl.uniform1i(n,a);let r=`${e}AspectRatio`,m=this.uniformLocations[r];if(m){let c=i.naturalWidth/i.naturalHeight;this.gl.uniform1f(m,c)}}};createTexture=e=>{let i=this.textures.get(e);i&&this.gl.deleteTexture(i),this.textureUnitMap.has(e)||this.textureUnitMap.set(e,this.textureUnitMap.size);let o=this.textureUnitMap.get(e);this.gl.activeTexture(this.gl.TEXTURE0+o);let a=this.gl.createTexture();return this.gl.bindTexture(this.gl.TEXTURE_2D,a),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_WRAP_S,this.gl.CLAMP_TO_EDGE),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_WRAP_T,this.gl.CLAMP_TO_EDGE),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_MIN_FILTER,this.gl.LINEAR),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_MAG_FILTER,this.gl.LINEAR),{texture:a,textureUnit:o}};areUniformValuesEqual=(e,i)=>e===i?!0:Array.isArray(e)&&Array.isArray(i)&&e.length===i.length?e.every((o,a)=>this.areUniformValuesEqual(o,i[a])):!1;setUniformValues=e=>{Object.entries(e).forEach(([i,o])=>{let a=o;if(o instanceof HTMLImageElement&&(a=`${o.src.slice(0,200)}|${o.naturalWidth}x${o.naturalHeight}`),this.areUniformValuesEqual(this.uniformCache[i],a))return;this.uniformCache[i]=a;let s=this.uniformLocations[i];if(!s){console.warn(`Uniform location for ${i} not found`);return}if(o instanceof HTMLImageElement)this.setTextureUniform(i,o);else if(Array.isArray(o)){let n=null,r=null;if(o[0]!==void 0&&Array.isArray(o[0])){let m=o[0].length;if(o.every(c=>c.length===m))n=o.flat(),r=m;else{console.warn(`All child arrays must be the same length for ${i}`);return}}else n=o,r=n.length;switch(r){case 2:this.gl.uniform2fv(s,n);break;case 3:this.gl.uniform3fv(s,n);break;case 4:this.gl.uniform4fv(s,n);break;case 9:this.gl.uniformMatrix3fv(s,!1,n);break;case 16:this.gl.uniformMatrix4fv(s,!1,n);break;default:console.warn(`Unsupported uniform array length: ${r}`)}}else typeof o=="number"?this.gl.uniform1f(s,o):typeof o=="boolean"?this.gl.uniform1i(s,o?1:0):console.warn(`Unsupported uniform type for ${i}: ${typeof o}`)})};getCurrentFrame=()=>this.currentFrame;setFrame=e=>{this.currentFrame=e,this.lastRenderTime=performance.now(),this.renderUnlessAnimating()};setSpeed=(e=1)=>{this.speed=e,this.updateCurrentSpeed()};updateCurrentSpeed=()=>{this.setCurrentSpeed(this.ownerDocument.hidden||!this.isInViewport?0:this.speed)};setCurrentSpeed=e=>{this.currentSpeed=e,this.rafId===null&&e!==0&&(this.lastRenderTime=performance.now(),this.rafId=requestAnimationFrame(this.render)),this.rafId!==null&&e===0&&(cancelAnimationFrame(this.rafId),this.rafId=null)};setMaxPixelCount=(e=ge)=>{this.maxPixelCount=e,this.handleResize()};setMinPixelRatio=(e=2)=>{this.minPixelRatio=e,this.handleResize()};setUniforms=e=>{this.setUniformValues(e),this.providedUniforms={...this.providedUniforms,...e},this.renderUnlessAnimating()};renderUnlessAnimating=()=>{this.rafId===null&&this.render(performance.now())};handleDocumentVisibilityChange=()=>{this.updateCurrentSpeed()};dispose=()=>{this.hasBeenDisposed=!0,this.rafId!==null&&(cancelAnimationFrame(this.rafId),this.rafId=null),this.gl&&this.program&&(this.textures.forEach(e=>{this.gl.deleteTexture(e)}),this.textures.clear(),this.gl.deleteProgram(this.program),this.program=null,this.gl.bindBuffer(this.gl.ARRAY_BUFFER,null),this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER,null),this.gl.bindRenderbuffer(this.gl.RENDERBUFFER,null),this.gl.bindFramebuffer(this.gl.FRAMEBUFFER,null),this.gl.getError()),this.gl.getExtension("WEBGL_lose_context")?.loseContext(),this.resizeObserver&&(this.resizeObserver.disconnect(),this.resizeObserver=null),this.intersectionObserver&&(this.intersectionObserver.disconnect(),this.intersectionObserver=null),visualViewport?.removeEventListener("resize",this.handleVisualViewportChange),this.ownerDocument.removeEventListener("visibilitychange",this.handleDocumentVisibilityChange),this.uniformLocations={},this.canvasElement.remove(),delete this.parentElement.paperShaderMount}};function xe(t,e,i){let o=t.createShader(e);return o?(t.shaderSource(o,i),t.compileShader(o),t.getShaderParameter(o,t.COMPILE_STATUS)?o:(console.error("An error occurred compiling the shaders: "+t.getShaderInfoLog(o)),t.deleteShader(o),null)):null}function ze(t,e,i){let o=t.getShaderPrecisionFormat(t.FRAGMENT_SHADER,t.MEDIUM_FLOAT),a=o?o.precision:null;a&&a<23&&(e=e.replace(/precision\s+(lowp|mediump)\s+float;/g,"precision highp float;"),i=i.replace(/precision\s+(lowp|mediump)\s+float/g,"precision highp float").replace(/\b(uniform|varying|attribute)\s+(lowp|mediump)\s+(\w+)/g,"$1 highp $3"));let s=xe(t,t.VERTEX_SHADER,e),n=xe(t,t.FRAGMENT_SHADER,i);if(!s||!n)return null;let r=t.createProgram();return r?(t.attachShader(r,s),t.attachShader(r,n),t.linkProgram(r),t.getProgramParameter(r,t.LINK_STATUS)?(t.detachShader(r,s),t.detachShader(r,n),t.deleteShader(s),t.deleteShader(n),r):(console.error("Unable to initialize the shader program: "+t.getProgramInfoLog(r)),t.deleteProgram(r),t.deleteShader(s),t.deleteShader(n),null)):null}var Ie=`@layer paper-shaders {
  :where([data-paper-shader]) {
    isolation: isolate;
    position: relative;

    & > canvas {
      contain: strict;
      display: block;
      position: absolute;
      inset: 0;
      z-index: -1;
      width: 100%;
      height: 100%;
      border-radius: inherit;
      corner-shape: inherit;
    }
  }
}`;function Ve(){let t=navigator.userAgent.toLowerCase();return t.includes("safari")&&!t.includes("chrome")&&!t.includes("android")}function Fe(t){let e=visualViewport?.scale??1,i=visualViewport?.width??window.innerWidth,o=window.innerWidth-t.documentElement.clientWidth,a=e*i+o,s=outerWidth/a,n=Math.round(100*s);return n%5===0?n/100:n===33?1/3:n===67?2/3:n===133?4/3:s}var O={fit:"contain",scale:1,rotation:0,offsetX:0,offsetY:0,originX:.5,originY:.5,worldWidth:0,worldHeight:0};var re={none:0,contain:1,cover:2};var ve=`
#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846
`,_e=`
vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}
`;var be=`
  color += 1. / 256. * (fract(sin(dot(.014 * gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453123) - .5);
`,Se=`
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
`;var se=`#version 300 es
precision mediump float;

uniform sampler2D u_image;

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

${ve}
${_e}
${Se}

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

  // u_contour is applied in 2 separate ranges:
  // - 0 to .4 sets the edge hardness, saturated above .4 (both branches below)
  // - .5 to 1 warps the stripes direction along the edges, inactive below .5 (see u_contour range 2)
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
  direction -= 2. * noise * diagBLtoTR * (smoothstep(0., 1., edge) * (1.0 - smoothstep(0., 1., edge)));
  // u_contour range 2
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
    blur = u_softness / 15.;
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

  ${be}

  fragColor = vec4(color, opacity);
}
`,D={measurePerformance:!1,workingSize:512,iterations:40};function Z(t){let e=document.createElement("canvas"),i=e.getContext("2d"),o=typeof t=="string"&&t.startsWith("blob:");return new Promise((a,s)=>{if(!t||!i){s(new Error("Invalid file or canvas context"));return}let n=o&&fetch(t).then(c=>c.headers.get("Content-Type")),r=new Image;r.crossOrigin="anonymous";let m=performance.now();r.onload=async()=>{let c,h=await n;h?c=h==="image/svg+xml":typeof t=="string"?c=t.endsWith(".svg")||t.startsWith("data:image/svg+xml"):c=t.type==="image/svg+xml";let u=r.width||r.naturalWidth,d=r.height||r.naturalHeight;if(c){let x=u/d;u>d?(u=4096,d=4096/x):(d=4096,u=4096*x),r.width=u,r.height=d}let A=Math.min(u,d),g=D.workingSize/A,l=Math.round(u*g),p=Math.round(d*g);D.measurePerformance&&(console.log("[Processing Mode]"),console.log(`  Original: ${u}\xD7${d}`),console.log(`  Working: ${l}\xD7${p} (${(g*100).toFixed(1)}% scale)`),g<1&&console.log(`  Speedup: ~${Math.round(1/(g*g))}\xD7`)),e.width=u,e.height=d;let R=document.createElement("canvas");R.width=l,R.height=p;let M=R.getContext("2d");M.drawImage(r,0,0,l,p);let P=performance.now(),y=M.getImageData(0,0,l,p).data,S=new Uint8Array(l*p),N=new Uint8Array(l*p),z=0;for(let f=0,x=0;f<y.length;f+=4,x++){let U=y[f+3]===0?0:1;S[x]=U,z+=U}let H=[],F=[];for(let f=0;f<p;f++)for(let x=0;x<l;x++){let v=f*l+x;if(!S[v])continue;let U=!1;x===0||x===l-1||f===0||f===p-1?U=!0:U=!S[v-1]||!S[v+1]||!S[v-l]||!S[v+l]||!S[v-l-1]||!S[v-l+1]||!S[v+l-1]||!S[v+l+1],U?(N[v]=1,H.push(v)):F.push(v)}D.measurePerformance&&(console.log(`[Mask Building] Time: ${(performance.now()-P).toFixed(2)}ms`),console.log(`  Shape pixels: ${z} / ${l*p} (${(z/(l*p)*100).toFixed(1)}%)`),console.log(`  Interior pixels: ${F.length}`),console.log(`  Boundary pixels: ${H.length}`));let $=Ce(S,N,new Uint32Array(F),new Uint32Array(H),l,p),te=performance.now(),C=De($,S,N,l,p);D.measurePerformance&&console.log(`[Poisson Solve] Time: ${(performance.now()-te).toFixed(2)}ms`);let L=0,Y;for(let f=0;f<F.length;f++){let x=F[f];C[x]>L&&(L=C[x])}let K=document.createElement("canvas");K.width=l,K.height=p;let de=K.getContext("2d"),V=de.createImageData(l,p);for(let f=0;f<p;f++)for(let x=0;x<l;x++){let v=f*l+x,U=v*4;if(!S[v])V.data[U]=255,V.data[U+1]=255,V.data[U+2]=255,V.data[U+3]=0;else{let ie=255*(1-C[v]/L);V.data[U]=ie,V.data[U+1]=ie,V.data[U+2]=ie,V.data[U+3]=255}}de.putImageData(V,0,0),i.imageSmoothingEnabled=!0,i.imageSmoothingQuality="high",i.drawImage(K,0,0,l,p,0,0,u,d);let T=i.getImageData(0,0,u,d),oe=document.createElement("canvas");oe.width=u,oe.height=d;let fe=oe.getContext("2d");fe.drawImage(r,0,0,u,d);let Ee=fe.getImageData(0,0,u,d);for(let f=0;f<T.data.length;f+=4){let x=Ee.data[f+3],v=T.data[f+3];x===0?(T.data[f]=255,T.data[f+1]=0):(T.data[f]=v===0?0:T.data[f],T.data[f+1]=x),T.data[f+2]=255,T.data[f+3]=255}i.putImageData(T,0,0),Y=T,e.toBlob(f=>{if(!f){s(new Error("Failed to create PNG blob"));return}if(D.measurePerformance){let x=performance.now()-m;if(console.log(`[Total Processing Time] ${x.toFixed(2)}ms`),g<1){let v=x*Math.pow(u*d/(l*p),1.5);console.log(`[Estimated time at full resolution] ~${v.toFixed(0)}ms`),console.log(`[Time saved] ~${(v-x).toFixed(0)}ms (${Math.round(v/x)}\xD7 faster)`)}}a({imageData:Y,pngBlob:f})},"image/png")},r.onerror=()=>s(new Error("Failed to load image")),r.src=typeof t=="string"?t:URL.createObjectURL(t)})}function Ce(t,e,i,o,a,s){let n=i.length,r=new Int32Array(n*4);for(let m=0;m<n;m++){let c=i[m],h=c%a,u=Math.floor(c/a);r[m*4+0]=h<a-1&&t[c+1]?c+1:-1,r[m*4+1]=h>0&&t[c-1]?c-1:-1,r[m*4+2]=u>0&&t[c-a]?c-a:-1,r[m*4+3]=u<s-1&&t[c+a]?c+a:-1}return{interiorPixels:i,boundaryPixels:o,pixelCount:n,neighborIndices:r}}function De(t,e,i,o,a){let s=D.iterations,n=.01,r=new Float32Array(o*a),{interiorPixels:m,neighborIndices:c,pixelCount:h}=t,u=performance.now(),d=1.9,A=[],b=[];for(let g=0;g<h;g++){let l=m[g],p=l%o,R=Math.floor(l/o);(p+R)%2===0?A.push(g):b.push(g)}for(let g=0;g<s;g++){for(let l of A){let p=m[l],R=c[l*4+0],M=c[l*4+1],P=c[l*4+2],E=c[l*4+3],y=0;R>=0&&(y+=r[R]),M>=0&&(y+=r[M]),P>=0&&(y+=r[P]),E>=0&&(y+=r[E]);let S=(n+y)/4;r[p]=d*S+(1-d)*r[p]}for(let l of b){let p=m[l],R=c[l*4+0],M=c[l*4+1],P=c[l*4+2],E=c[l*4+3],y=0;R>=0&&(y+=r[R]),M>=0&&(y+=r[M]),P>=0&&(y+=r[P]),E>=0&&(y+=r[E]);let S=(n+y)/4;r[p]=d*S+(1-d)*r[p]}}if(D.measurePerformance){let g=performance.now()-u;console.log(`[Optimized Poisson Solver (SOR \u03C9=${d})]`),console.log(`  Working size: ${o}\xD7${a}`),console.log(`  Iterations: ${s}`),console.log(`  Time: ${g.toFixed(2)}ms`),console.log(`  Interior pixels processed: ${h}`),console.log(`  Speed: ${(s*h/(g*1e3)).toFixed(2)} Mpixels/sec`)}return r}var ae={none:0,circle:1,daisy:2,diamond:3,metaballs:4};function ee(t){if(Array.isArray(t))return t.length===4?t:t.length===3?[...t,1]:G;if(typeof t!="string")return G;let e,i,o,a=1;if(t.startsWith("#"))[e,i,o,a]=Le(t);else if(t.startsWith("rgb")){let s=Oe(t);if(s===null)return G;[e,i,o,a]=s}else if(t.startsWith("hsl")){let s=Ge(t);if(s===null)return G;[e,i,o,a]=ke(s)}else return console.error("Unsupported color format",t),G;return[J(e,0,1),J(i,0,1),J(o,0,1),J(a,0,1)]}function Le(t){if(t=t.replace(/^#/,""),(t.length===3||t.length===4)&&(t=t.split("").map(s=>s+s).join("")),t.length===6&&(t=t+"ff"),!/^[0-9a-f]{8}$/i.test(t))return console.warn("Invalid hex color"),G;let e=parseInt(t.slice(0,2),16)/255,i=parseInt(t.slice(2,4),16)/255,o=parseInt(t.slice(4,6),16)/255,a=parseInt(t.slice(6,8),16)/255;return[e,i,o,a]}function Oe(t){let e=t.match(/^rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([0-9.]+))?\s*\)$/i);return e?[parseInt(e[1]??"0")/255,parseInt(e[2]??"0")/255,parseInt(e[3]??"0")/255,e[4]===void 0?1:parseFloat(e[4])]:null}function Ge(t){let e=t.match(/^hsla?\s*\(\s*(\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%\s*(?:,\s*([0-9.]+))?\s*\)$/i);return e?[parseInt(e[1]??"0"),parseInt(e[2]??"0"),parseInt(e[3]??"0"),e[4]===void 0?1:parseFloat(e[4])]:null}function ke(t){let[e,i,o,a]=t,s=e/360,n=i/100,r=o/100,m,c,h;if(i===0)m=c=h=r;else{let u=(b,g,l)=>(l<0&&(l+=1),l>1&&(l-=1),l<.16666666666666666?b+(g-b)*6*l:l<.5?g:l<.6666666666666666?b+(g-b)*(.6666666666666666-l)*6:b),d=r<.5?r*(1+n):r+n-r*n,A=2*r-d;m=u(A,d,s+1/3),c=u(A,d,s),h=u(A,d,s-1/3)}return[m,c,h,a]}var J=(t,e,i)=>Math.min(Math.max(t,e),i),G=[.5,.5,.5,1];var ne="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";var k=I(X(),1);function we(t){let e=k.useRef(void 0),i=k.useCallback(o=>{let a=t.map(s=>{if(s!=null){if(typeof s=="function"){let n=s,r=n(o);return typeof r=="function"?r:()=>{n(null)}}return s.current=o,()=>{s.current=null}}});return()=>{a.forEach(s=>s?.())}},t);return k.useMemo(()=>t.every(o=>o==null)?null:o=>{e.current&&(e.current(),e.current=void 0),o!=null&&(e.current=i(o))},t)}function le(t){if(t.naturalWidth<1024&&t.naturalHeight<1024){if(t.naturalWidth<1||t.naturalHeight<1)return;let e=t.naturalWidth/t.naturalHeight;t.width=Math.round(e>1?1024*e:1024),t.height=Math.round(e>1?1024:1024/e)}}var Re=I(Q(),1);async function ye(t){let e={},i=[],o=s=>{try{return s.startsWith("/")||new URL(s),!0}catch{return!1}},a=s=>{try{return s.startsWith("/")?!1:new URL(s,window.location.origin).origin!==window.location.origin}catch{return!1}};return Object.entries(t).forEach(([s,n])=>{if(typeof n=="string"){let r=n||ne;if(!o(r)){console.warn(`Uniform "${s}" has invalid URL "${r}". Skipping image loading.`);return}let m=new Promise((c,h)=>{let u=new Image;a(r)&&(u.crossOrigin="anonymous"),u.onload=()=>{le(u),e[s]=u,c()},u.onerror=()=>{console.error(`Could not set uniforms. Failed to load image at ${r}`),h()},u.src=r});i.push(m)}else if(n instanceof HTMLImageElement){let r=n.decode().then(()=>{le(n),e[s]=n});i.push(r)}else e[s]=n}),await Promise.all(i),e}var ce=(0,B.forwardRef)(function({fragmentShader:e,uniforms:i,webGlContextAttributes:o,speed:a=0,frame:s=0,width:n,height:r,minPixelRatio:m,maxPixelCount:c,mipmaps:h,style:u,...d},A){let[b,g]=(0,B.useState)(!1),l=(0,B.useRef)(null),p=(0,B.useRef)(null),R=(0,B.useRef)(o);(0,B.useEffect)(()=>((async()=>{let E=await ye(i);l.current&&!p.current&&(p.current=new j(l.current,e,E,R.current,a,s,m,c,h),g(!0))})(),()=>{p.current?.dispose(),p.current=null}),[e]),(0,B.useEffect)(()=>{let P=!1;return(async()=>{let y=await ye(i);P||p.current?.setUniforms(y)})(),()=>{P=!0}},[i,b]),(0,B.useEffect)(()=>{p.current?.setSpeed(a)},[a,b]),(0,B.useEffect)(()=>{p.current?.setMaxPixelCount(c)},[c,b]),(0,B.useEffect)(()=>{p.current?.setMinPixelRatio(m)},[m,b]),(0,B.useEffect)(()=>{p.current?.setFrame(s)},[s,b]);let M=we([l,A]);return(0,Re.jsx)("div",{ref:M,style:n!==void 0||r!==void 0?{width:typeof n=="string"&&isNaN(+n)===!1?+n:n,height:typeof r=="string"&&isNaN(+r)===!1?+r:r,...u}:u,...d})});ce.displayName="ShaderMount";var ue="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";var We=t=>typeof t=="object"&&typeof t.then=="function",Ue=[];function Ne(t,e){if(t===e)return!0;if(!t||!e)return!1;let i=t.length;if(e.length!==i)return!1;for(let o=0;o<i;o++)if(t[o]!==e[o])return!1;return!0}function He(t,e=null){e===null&&(e=[t]);for(let o of Ue)if(Ne(e,o.keys)){if(Object.prototype.hasOwnProperty.call(o,"error"))throw o.error;if(Object.prototype.hasOwnProperty.call(o,"response"))return o.response;throw o.promise}let i={keys:e,promise:(We(t)?t:t(...e)).then(o=>{i.response=o}).catch(o=>i.error=o)};throw Ue.push(i),i.promise}var Be=(t,e)=>He(t,e);var W=I(X(),1);var Pe=I(Q(),1),_={name:"Default",params:{...O,scale:.6,speed:1,frame:0,colorBack:"#AAAAAC",colorTint:"#ffffff",distortion:.07,repetition:2,shiftRed:.3,shiftBlue:.3,contour:.4,softness:.1,angle:70,shape:"diamond"}},Ut={name:"Noir",params:{...O,scale:.6,speed:1,frame:0,colorBack:"#000000",colorTint:"#606060",softness:.45,repetition:1.5,shiftRed:0,shiftBlue:0,distortion:0,contour:0,angle:90,shape:"diamond"}},Bt={name:"Backdrop",params:{...O,speed:1,frame:0,scale:1,colorBack:"#AAAAAC",colorTint:"#ffffff",softness:.05,repetition:1.5,shiftRed:.3,shiftBlue:.3,distortion:.1,contour:.4,shape:"none",angle:90,worldWidth:0,worldHeight:0}},Pt={name:"Stripes",params:{...O,speed:1,frame:0,scale:.6,colorBack:"#000000",colorTint:"#2c5d72",softness:.8,repetition:6,shiftRed:1,shiftBlue:-1,distortion:.4,contour:.4,shape:"circle",angle:0}};var pe=(0,W.memo)(function({colorBack:e=_.params.colorBack,colorTint:i=_.params.colorTint,speed:o=_.params.speed,frame:a=_.params.frame,image:s="",contour:n=_.params.contour,distortion:r=_.params.distortion,softness:m=_.params.softness,repetition:c=_.params.repetition,shiftRed:h=_.params.shiftRed,shiftBlue:u=_.params.shiftBlue,angle:d=_.params.angle,shape:A=_.params.shape,suspendWhenProcessingImage:b=!1,fit:g=_.params.fit,scale:l=_.params.scale,rotation:p=_.params.rotation,originX:R=_.params.originX,originY:M=_.params.originY,offsetX:P=_.params.offsetX,offsetY:E=_.params.offsetY,worldWidth:y=_.params.worldWidth,worldHeight:S=_.params.worldHeight,...N}){let z=typeof s=="string"?s:s.src,[H,F]=(0,W.useState)(ue),$;b&&typeof window<"u"&&z?$=Be(()=>Z(z).then(C=>URL.createObjectURL(C.pngBlob)),[z,"liquid-metal"]):$=H,(0,W.useLayoutEffect)(()=>{if(b)return;if(!z){F(ue);return}let C,L=!0;return Z(z).then(Y=>{L&&(C=URL.createObjectURL(Y.pngBlob),F(C))}),()=>{L=!1}},[z,b]);let te={u_colorBack:ee(e),u_colorTint:ee(i),u_image:$,u_contour:n,u_distortion:r,u_softness:m,u_repetition:c,u_shiftRed:h,u_shiftBlue:u,u_angle:d,u_isImage:!!s,u_shape:ae[A],u_fit:re[g],u_scale:l,u_rotation:p,u_offsetX:P,u_offsetY:E,u_originX:R,u_originY:M,u_worldWidth:y,u_worldHeight:S};return(0,Pe.jsx)(ce,{...N,speed:o,frame:a,fragmentShader:se,mipmaps:["u_image"],uniforms:te})});var w=I(Q(),1),$e=["\u5C08\u6848\u6578\u91CF\u7121\u4E0A\u9650","100 GB \u96F2\u7AEF\u5132\u5B58\u7A7A\u9593","\u512A\u5148\u5BA2\u670D\u652F\u63F4"],Xe=`
  body { margin: 0; }

  .page {
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px 16px;
    background: #d9dee0;
    color: #14181a;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .page *, .page *::before, .page *::after { box-sizing: border-box; }

  .plan {
    width: 100%;
    max-width: 368px;
    padding: 32px 28px 28px;
    border-radius: 32px;
    background: #f8f9f9;
    box-shadow:
      0 1px 2px rgba(24, 36, 42, .08),
      0 24px 48px -20px rgba(24, 36, 42, .28);
  }

  .plan h1 {
    margin: 0;
    font-size: 22px;
    line-height: 1.3;
    font-weight: 650;
  }

  .price {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 0 8px;
    margin: 12px 0 0;
  }
  .price strong {
    font-size: 52px;
    line-height: 1.1;
    font-weight: 650;
    letter-spacing: -.035em;
    font-variant-numeric: tabular-nums;
  }
  .price span { font-size: 16px; color: #566066; }

  .features {
    list-style: none;
    margin: 28px 0 32px;
    padding: 24px 0 0;
    border-top: 1px solid #dde2e4;
    display: grid;
    gap: 14px;
  }
  .features li {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    font-size: 16px;
    line-height: 1.5;
  }
  .features svg { flex: none; width: 20px; height: 24px; }

  .metal {
    position: relative;
    isolation: isolate;
    display: block;
    width: 100%;
    height: 64px;
    padding: 0;
    border: 0;
    border-radius: 999px;
    overflow: hidden;
    cursor: pointer;
    color: #fff;
    font: inherit;
    font-size: 18px;
    font-weight: 650;
    letter-spacing: .02em;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
    /* WebGL \u7121\u6CD5\u4F7F\u7528\u6642\u7684\u91D1\u5C6C\u5E95\u8272 */
    background: linear-gradient(100deg, #f4f6f7, #596167 22%, #e9edef 40%, #7c858a 58%, #fff 76%, #50585d);
    box-shadow:
      0 1px 1px rgba(12, 18, 21, .35),
      0 12px 22px -10px rgba(12, 18, 21, .55);
    transition: transform .18s ease-out, box-shadow .25s ease-out;
  }
  .metal-shader {
    position: absolute;
    inset: -3px;
    z-index: 0;
    pointer-events: none;
  }
  .metal-face {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    background: linear-gradient(rgba(35, 40, 43, .9), rgba(10, 12, 13, .93));
    clip-path: inset(5px round 999px);
    transition: clip-path .3s cubic-bezier(.2, .8, .2, 1);
  }
  .metal-label {
    position: relative;
    z-index: 2;
    pointer-events: none;
  }

  @media (hover: hover) {
    .metal:hover .metal-face { clip-path: inset(8px round 999px); }
    .metal:hover {
      box-shadow:
        0 1px 1px rgba(12, 18, 21, .35),
        0 16px 26px -10px rgba(12, 18, 21, .6);
    }
  }
  .metal:active { transform: scale(.975); }
  .metal:active .metal-face { clip-path: inset(10px round 999px); }
  .metal:focus-visible { outline: 3px solid #14181a; outline-offset: 4px; }

  @media (prefers-reduced-motion: reduce) {
    .metal, .metal-face { transition: none; }
    .metal:active { transform: none; }
  }
`;function je(){let[t,e]=(0,q.useState)(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);return(0,q.useEffect)(()=>{let i=window.matchMedia("(prefers-reduced-motion: reduce)"),o=()=>e(i.matches);return i.addEventListener("change",o),()=>i.removeEventListener("change",o)},[]),t}function qe({children:t,onClick:e}){let i=je(),[o,a]=(0,q.useState)(!1);return(0,w.jsxs)("button",{type:"button",className:"metal","data-testid":"go",onClick:e,onPointerEnter:()=>a(!0),onPointerLeave:()=>a(!1),onFocus:()=>a(!0),onBlur:()=>a(!1),children:[(0,w.jsx)("span",{className:"metal-shader","aria-hidden":"true",children:(0,w.jsx)(pe,{style:{width:"100%",height:"100%"},shape:"none",colorBack:"#a4abaf",colorTint:"#ffffff",repetition:1.5,softness:.08,shiftRed:.3,shiftBlue:.3,distortion:.12,contour:.4,angle:70,scale:1,frame:4e3,speed:i?0:o?1.8:.8})}),(0,w.jsx)("span",{className:"metal-face","aria-hidden":"true"}),(0,w.jsx)("span",{className:"metal-label",children:t})]})}function me({onUpgrade:t}){return(0,w.jsxs)("main",{className:"page",children:[(0,w.jsx)("style",{children:Xe}),(0,w.jsxs)("article",{className:"plan","aria-labelledby":"plan-name",children:[(0,w.jsx)("h1",{id:"plan-name",children:"Pro \u65B9\u6848"}),(0,w.jsxs)("p",{className:"price",children:[(0,w.jsx)("strong",{children:"NT$300"}),(0,w.jsx)("span",{children:"\uFF0F\u6BCF\u6708"})]}),(0,w.jsx)("ul",{className:"features",children:$e.map(e=>(0,w.jsxs)("li",{children:[(0,w.jsx)("svg",{viewBox:"0 0 20 24",fill:"none","aria-hidden":"true",children:(0,w.jsx)("path",{d:"M4 12.5l4 4 8-9",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round"})}),e]},e))}),(0,w.jsx)(qe,{onClick:()=>t?.(),children:"\u5347\u7D1A Pro"})]})]})}(0,Me.createRoot)(document.getElementById("root")).render(Ae.default.createElement(me));
