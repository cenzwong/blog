import { readdir, readFile, mkdir, rm, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import matter from 'gray-matter';
import { load, JSON_SCHEMA } from 'js-yaml';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import { visit } from 'unist-util-visit';
import puppeteer from 'puppeteer';
import { renderMermaid } from '@mermaid-js/mermaid-cli';

const root = path.resolve('content');
const output = path.resolve('.generated/diagrams');
async function discover(dir) {
  const files = [];
  for (const entry of await readdir(dir, {withFileTypes:true})) {
    if (entry.name.startsWith('.') || ['assets','drafts'].includes(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await discover(file));
    else if (entry.isFile() && /\.md$/i.test(entry.name)) files.push(file);
  }
  return files;
}
const diagrams = new Map();
for (const file of await discover(root)) {
  const parsed = matter(await readFile(file, 'utf8'), {engines:{yaml: text => load(text, {schema:JSON_SCHEMA})}});
  if (parsed.data.draft) continue;
  const tree = unified().use(remarkParse).parse(parsed.content);
  visit(tree, 'code', node => {
    if (node.lang?.toLowerCase() !== 'mermaid') return;
    const hash = createHash('sha256').update(node.value).digest('hex').slice(0, 20);
    diagrams.set(hash, {source: node.value, file});
  });
}
await rm(output, {recursive:true, force:true});
await mkdir(output, {recursive:true});
const dimensions = {};
if (diagrams.size) {
  const candidates = [process.env.PUPPETEER_EXECUTABLE_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
  let executablePath;
  for (const candidate of candidates) { try {await access(candidate); executablePath = candidate; break;} catch {} }
  let browser;
  try {
    browser = await puppeteer.launch({headless:true, ...(executablePath ? {executablePath} : {}), ...(process.env.PUPPETEER_NO_SANDBOX === '1' ? {args:['--no-sandbox']} : {})});
    for (const [hash, {source, file}] of diagrams) for (const theme of ['light','dark']) {
      try {
        const dark = theme === 'dark';
        const colors = dark ? {
          primaryColor:'#23364d', primaryTextColor:'#e6edf5', primaryBorderColor:'#8bb9f0', lineColor:'#aab8c9',
          secondaryColor:'#172231', tertiaryColor:'#111923', background:'transparent', mainBkg:'#172231', secondBkg:'#23364d',
          nodeBorder:'#8bb9f0', clusterBkg:'#111923', clusterBorder:'#344354', titleColor:'#e6edf5', edgeLabelBackground:'#111923',
          actorBkg:'#172231', actorBorder:'#8bb9f0', actorTextColor:'#e6edf5', signalColor:'#aab8c9', signalTextColor:'#e6edf5',
          labelBoxBkgColor:'#23364d', labelBoxBorderColor:'#344354', labelTextColor:'#e6edf5', noteBkgColor:'#23364d', noteTextColor:'#e6edf5', noteBorderColor:'#8bb9f0',
        } : {
          primaryColor:'#eaf1f9', primaryTextColor:'#202a35', primaryBorderColor:'#245d9c', lineColor:'#586575',
          secondaryColor:'#fff', tertiaryColor:'#faf9f6', background:'transparent', mainBkg:'#fff', secondBkg:'#eaf1f9',
          nodeBorder:'#245d9c', clusterBkg:'#faf9f6', clusterBorder:'#dce1e5', titleColor:'#202a35', edgeLabelBackground:'#faf9f6',
          actorBkg:'#fff', actorBorder:'#245d9c', actorTextColor:'#202a35', signalColor:'#586575', signalTextColor:'#202a35',
          labelBoxBkgColor:'#eaf1f9', labelBoxBorderColor:'#dce1e5', labelTextColor:'#202a35', noteBkgColor:'#eaf1f9', noteTextColor:'#202a35', noteBorderColor:'#245d9c',
        };
        const {data} = await renderMermaid(browser, source, 'svg', {backgroundColor:'transparent', svgId:`diagram-${hash}-${theme}`, mermaidConfig:{theme:'base', themeVariables:{...colors,fontFamily:'system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif'}, flowchart:{wrappingWidth:220,minNodeWidth:180}, securityLevel:'strict'}});
        const svg = Buffer.from(data);
        const box = svg.toString('utf8').match(/\bviewBox="[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)"/);
        if (!box || Number(box[1]) <= 0 || Number(box[2]) <= 0) throw new Error('Rendered SVG has no valid viewBox');
        dimensions[hash] ??= {};
        dimensions[hash][theme] = {width:Math.ceil(Number(box[1])),height:Math.ceil(Number(box[2]))};
        await writeFile(path.join(output, `${hash}-${theme}.svg`), svg);
      } catch (error) {throw new Error(`${path.relative(process.cwd(),file)}: Mermaid ${theme} rendering failed: ${error.message}`, {cause:error});}
    }
  } catch (error) {
    throw new Error(`Unable to build Mermaid diagrams: ${error.message}. Install Chrome for Puppeteer or set PUPPETEER_EXECUTABLE_PATH.`, {cause:error});
  } finally {await browser?.close();}
}
await writeFile(path.resolve('.generated/diagram-dimensions.json'), JSON.stringify(dimensions) + '\n');
console.log(`Rendered ${diagrams.size} Mermaid diagrams in light and dark themes.`);
