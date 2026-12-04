'use strict';
// Genuine glyph outlines; no embedded raster images or font-dependent <text>.
const TuluSvg = (() => {
  const fixed = {Mandara:'Mandara.ttf', Kepula:'Kepula.ttf', Darage:'Darage.otf', Palantulu:'Palantulu.ttf'};
  const variable = {'Anek Kannada':'AnekKannada.ttf','Baloo Tamma 2':'BalooTamma2.ttf'};
  const has = (object,key) => Object.prototype.hasOwnProperty.call(object,key);
  const supports = family => has(fixed,family) || has(variable,family) || ['Open Sans','Noto Sans Kannada','Noto Serif Kannada'].includes(family);
  const cache = new Map();
  let engine;
  function loadEngine() {
    if (window.TuluFontkit) return Promise.resolve(window.TuluFontkit);
    if (!engine) engine = new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = 'vendor/fontkit.js?v=1';
      script.onload = () => window.TuluFontkit ? resolve(window.TuluFontkit) : reject(new Error('Font engine unavailable'));
      script.onerror = () => reject(new Error('Font engine unavailable'));
      document.head.append(script);
    }).catch(error => { engine = undefined; throw error; });
    return engine;
  }
  function fontSpec(family,weight) {
    if (has(fixed,family)) return {file:fixed[family], fakeBold:weight>=700};
    if (has(variable,family)) return {file:variable[family], variation:weight};
    if (family === 'Open Sans') return {file:`OpenSans-${weight>=800?'ExtraBold':weight>=700?'Bold':weight>=500?'Semibold':'Regular'}.ttf`};
    const prefix = family === 'Noto Serif Kannada' ? 'NotoSerifKannada' : 'NotoSansKannada';
    return {file:`${prefix}-${weight>=700?'Bold':'Regular'}.ttf`};
  }
  async function getFont(family,weight) {
    const spec = fontSpec(family,weight);
    const key = `${spec.file}:${spec.variation || ''}`;
    if (!cache.has(key)) cache.set(key,(async()=>{
      const [fk,response] = await Promise.all([loadEngine(),fetch(`fonts/${spec.file}`)]);
      if (!response.ok) throw new Error(`Font failed to load: ${spec.file}`);
      const base = fk.create(new Uint8Array(await response.arrayBuffer()));
      return spec.variation ? base.getVariation({wght:spec.variation}) : base;
    })().catch(e=>{cache.delete(key);throw e;}));
    return {family,font:await cache.get(key),fakeBold:!!spec.fakeBold};
  }
  const ignorable = /[\u200c\u200d\ufe0e\ufe0f]/u;
  const kannada = /[\u0c80-\u0cff]/u;
  const num = value => Number(value.toFixed(5));
  function userError(message) { const e = new Error(message); e.userMessage=message; return e; }
  function makeRuns(text,fonts,segment) {
    const runs=[];
    for (const cluster of segment(text)) {
      const codepoints=Array.from(cluster).filter(c=>!ignorable.test(c)).map(c=>c.codePointAt(0));
      const match=fonts.find(f=>codepoints.every(cp=>f.font.hasGlyphForCodePoint(cp)));
      if (!match) throw userError('SVG cannot outline some characters with the available fonts. Try another font or use PNG.');
      const script=kannada.test(cluster)?'knda':/\p{Letter}/u.test(cluster)?'other':null;
      const previous=runs[runs.length-1];
      // Keep legacy keyboard sequences together, including ligatures and punctuation.
      if(previous && previous.face===match && (!script || !previous.script || previous.script===script)) {
        previous.text+=cluster;
        if(script) previous.script=script;
      } else runs.push({face:match,text:cluster,script});
    }
    return runs;
  }
  async function create(state,layout,segment) {
    if (!supports(state.family)) throw userError('Choose a bundled font to export SVG.');
    if (layout.lines.some(line=>line.direction==='rtl')) throw userError('Right-to-left text is not supported by SVG export. Use PNG.');
    const families=[...new Set([state.family,'Open Sans','Noto Sans Kannada'])];
    const faces=await Promise.all(families.map(f=>getFont(f,state.weight)));
    const align={left:0,center:.5,right:1}[state.alignment];
    const paths=[];
    let minX=0,minY=0,maxX=layout.imageWidth,maxY=layout.imageHeight;
    for(const line of layout.lines) {
      let x=layout.padding-line.left+(layout.width-line.span)*align;
      let y=layout.padding+line.baseline-layout.top;
      const runs=makeRuns(line.text,faces,segment);
      for(const run of runs) {
        const {font,fakeBold}=run.face;
        const scale=state.size/font.unitsPerEm;
        const shaped=font.layout(run.text,undefined,undefined,undefined,'ltr');
        for(let i=0;i<shaped.glyphs.length;i++) {
          const glyph=shaped.glyphs[i],position=shaped.positions[i];
          if(glyph.id===0) throw userError('Some characters could not be converted into vector paths. Try another font or use PNG.');
          const d=glyph.path.toSVG();
          const gx=x+position.xOffset*scale, gy=y-position.yOffset*scale;
          if(d) {
            const stroke=fakeBold?font.unitsPerEm/30:0;
            const b=glyph.path.bbox;
            minX=Math.min(minX,gx+(b.minX-stroke/2)*scale-layout.padding);
            maxX=Math.max(maxX,gx+(b.maxX+stroke/2)*scale+layout.padding);
            minY=Math.min(minY,gy-(b.maxY+stroke/2)*scale-layout.padding);
            maxY=Math.max(maxY,gy-(b.minY-stroke/2)*scale+layout.padding);
            paths.push(`<path d="${d}" transform="translate(${num(gx)} ${num(gy)}) scale(${num(scale)} ${num(-scale)})"${stroke?` stroke="${state.ink}" stroke-width="${num(stroke)}" stroke-linejoin="round"`:''}/>`);
          }
          x+=position.xAdvance*scale;
          y-=position.yAdvance*scale;
        }
      }
    }
    if (!paths.length) throw userError('There are no visible glyph outlines to export.');
    const left=Math.floor(minX),top=Math.floor(minY),width=Math.ceil(maxX)-left,height=Math.ceil(maxY)-top;
    const bg=state.transparent?'':`<rect width="${width}" height="${height}" fill="${state.background}"/>\n`;
    return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n${bg}<g fill="${state.ink}" transform="translate(${-left} ${-top})">\n${paths.join('\n')}\n</g>\n</svg>\n`;
  }
  return {supports,create};
})();
