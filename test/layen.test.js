const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const {execFileSync} = require('node:child_process')
const config = require('../twilight.json')
const {JSDOM} = require('jsdom')

test('All merchant switches are wired and component field identifiers are unique', () => {
  const layout = fs.readFileSync('src/views/layouts/master.twig','utf8')
  const css = fs.readFileSync('src/assets/styles/_layen.scss','utf8')
  const js = fs.readFileSync('src/assets/js/layen.js','utf8')
  const fields = config.settings.filter(s => s.type !== 'static')
  assert.ok(fields.length > 48)
  for (const field of fields.filter(f => f.id.startsWith('ly_') && f.type === 'boolean')) {
    const name = field.id.replace('_','-')
    assert.ok(layout.includes(field.id),field.id)
    assert.ok((css+js).includes(name) || ['ly-back','ly-night','ly-scroll'].includes(name), name)
  }
  assert.equal(new Set(config.components.map(c => c.key)).size,17)
  for (const c of config.components) {
    const ids = c.fields.flatMap(f=>[f.id,...(f.fields||[]).map(v=>v.id)])
    assert.equal(ids.length,new Set(ids).size,c.path)
    assert.ok(fs.existsSync('src/views/components/'+c.path.replace('.','/')+'.twig'))
  }
})
for (const lang of ['ar','en']) test('Render home components in '+lang,{skip:!process.env.TWIG_AUTOLOAD},()=>{
  const html = execFileSync('php',['test/fixtures/render-layen.php',lang],{encoding:'utf8'})
  const page = new JSDOM(html).window.document
  assert.equal(page.querySelectorAll('.ly-block').length,17)
  assert.equal(page.querySelector('.ly-section-selection salla-products-slider').getAttribute('source-value'),'[23]')
  assert.equal(page.querySelector('.ly-compare img').alt,lang==='ar'?'قبل':'Before')
})
