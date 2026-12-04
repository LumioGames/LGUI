// headless 后端与网页端一致性回归测试（ClearwaterDays 问题 #1、#2、#4、#5、#20 disabled 页）。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {importTs} from '../../helpers/ts.mjs';
import {png, writeFixture} from '../../helpers/fixture.mjs';
import {generateProjectTypes} from '../../../plugin/tools/lib/generate/index.mjs';
import {runProjectTests} from '../../../plugin/tools/lib/commands/test.mjs';
import {readProject} from '../../../plugin/tools/lib/project.mjs';
import {run} from '../cli/helpers.mjs';

const repo = fileURLToPath(new URL('../../..', import.meta.url));
const dir = path.join(repo, 'plugin/framework/backends/headless');
const xml = body => `<?xml version="1.0" encoding="utf-8"?>\n${body}\n`;

function writeParityPkg(root) {
  const pkg = path.join(root, 'ui/assets/Parity');
  fs.mkdirSync(pkg, {recursive: true});
  fs.writeFileSync(path.join(pkg, 'def.png'), png(16, 16, [100, 100, 100]));
  fs.writeFileSync(path.join(pkg, 'ok.png'), png(16, 16, [0, 200, 0]));
  fs.writeFileSync(path.join(pkg, 'custom.png'), png(16, 16, [0, 0, 200]));
  const files = {
    'package.xml': xml(`<packageDescription id="prty0001">
  <resources>
    <image id="imgdef01" name="def.png" path="/" exported="true"/>
    <image id="imgok001" name="ok.png" path="/" exported="true"/>
    <image id="imgcus01" name="custom.png" path="/" exported="true"/>
    <component id="panel001" name="ParityPanel.xml" path="/" exported="true"/>
    <component id="card0001" name="Card.xml" path="/"/>
    <component id="frame001" name="Frame.xml" path="/"/>
    <component id="okbtn001" name="OkBtn.xml" path="/"/>
    <component id="tag00001" name="Tag.xml" path="/"/>
    <component id="disbtn01" name="DisabledBtn.xml" path="/"/>
    <component id="art00001" name="Art.xml" path="/"/>
  </resources>
</packageDescription>`),
    'OkBtn.xml': xml(`<component size="120,50" extention="Button">
  <controller name="button" pages="0,up,1,down,2,over,3,selectedOver" selected="0"/>
  <displayList>
    <loader id="n0" name="icon" xy="0,0" size="30,30" url="ui://prty0001imgdef01"/>
    <text id="n1" name="title" xy="35,0" size="85,50" fontSize="24" autoSize="none" text="好"/>
  </displayList>
  <Button/>
</component>`),
    'Tag.xml': xml(`<component size="120,40" extention="Label">
  <displayList>
    <loader id="n0" name="icon" xy="0,0" size="30,30" url="ui://prty0001imgdef01"/>
    <text id="n1" name="title" xy="35,0" size="85,40" fontSize="24" autoSize="none" text="默认签"/>
  </displayList>
  <Label/>
</component>`),
    'Art.xml': xml(`<component size="80,80">
  <displayList>
    <loader id="n0" name="pic" xy="0,0" size="80,80" url="ui://prty0001imgdef01"/>
  </displayList>
</component>`),
    'Card.xml': xml(`<component size="200,300">
  <controller name="face" pages="0,plain,1,silver,2,gold,3,holo,4,lord" selected="0"/>
  <controller name="mirror" pages="0,plain,1,silver,2,gold,3,holo,4,lord" selected="0"/>
  <displayList>
    <graph id="n0" name="lordGlow" xy="0,0" size="200,300" type="rect" fillColor="#ffd700">
      <gearDisplay controller="face" pages="4"/>
    </graph>
    <component id="n1" name="art" src="art00001" xy="10,10" size="80,80"/>
  </displayList>
</component>`),
    'Frame.xml': xml(`<component size="600,400">
  <controller name="size" pages="0,small,1,medium,2,large" selected="0"/>
  <controller name="buttons" pages="0,two,1,one" selected="0"/>
  <displayList>
    <graph id="n0" name="panel" xy="0,0" size="400,200" type="rect" fillColor="#ffffff">
      <gearXY controller="size" pages="2" values="20,30"/>
      <gearSize controller="size" pages="2" values="600,400,1,1"/>
    </graph>
    <component id="n1" name="titleTag" src="tag00001" xy="10,10" size="120,40"/>
    <component id="n2" name="cancelButton" src="okbtn001" xy="10,100" size="120,50">
      <gearDisplay controller="buttons" pages="0"/>
      <Button title="再想想"/>
    </component>
    <component id="n3" name="okButton" src="okbtn001" xy="150,100" size="120,50"/>
  </displayList>
</component>`),
    'DisabledBtn.xml': xml(`<component size="120,50" extention="Button">
  <controller name="button" pages="0,up,1,down,2,over,3,selectedOver,4,disabled" selected="0"/>
  <displayList>
    <graph id="n0" name="normalBg" xy="0,0" size="120,50" type="rect" fillColor="#00aa00">
      <gearDisplay controller="button" pages="0,1,2,3"/>
    </graph>
    <graph id="n1" name="disabledBg" xy="0,0" size="120,50" type="rect" fillColor="#888888">
      <gearDisplay controller="button" pages="4"/>
    </graph>
    <text id="n2" name="title" xy="0,0" size="120,50" fontSize="24" autoSize="none" text="可点"/>
  </displayList>
  <Button/>
</component>`),
    'ParityPanel.xml': xml(`<component size="1000,800">
  <controller name="tier" pages="0,plain,1,silver,2,gold,3,holo,4,lord" selected="0">
    <action type="change_page" fromPage="" toPage="0" objectId="n0" controller="face" targetPage="0"/>
    <action type="change_page" fromPage="" toPage="1" objectId="n0" controller="face" targetPage="1"/>
    <action type="change_page" fromPage="" toPage="2" objectId="n0" controller="face" targetPage="2"/>
    <action type="change_page" fromPage="" toPage="4" objectId="n0" controller="face" targetPage="4"/>
    <action type="change_page" fromPage="" toPage="" objectId="n0" controller="mirror" targetPage="~2"/>
  </controller>
  <controller name="syncA" pages="0,a,1,b" selected="0">
    <action type="change_page" fromPage="" toPage="" controller="syncB" targetPage="~1"/>
  </controller>
  <controller name="syncB" pages="0,x,1,y" selected="0">
    <action type="change_page" fromPage="" toPage="" controller="syncA" targetPage="~1"/>
  </controller>
  <displayList>
    <component id="n0" name="linkedCard" src="card0001" xy="0,0" size="200,300"/>
    <component id="n1" name="presetCard" src="card0001" xy="220,0" size="200,300" controller="face,4">
      <property target="art.pic" propertyId="1" value="ui://prty0001imgcus01"/>
    </component>
    <component id="n2" name="frame" src="frame001" xy="0,320" size="600,400" controller="size,2,buttons,1">
      <property target="titleTag" propertyId="0" value="放生确认"/>
      <property target="okButton" propertyId="0" value="放生"/>
      <property target="okButton" propertyId="1" value="ui://prty0001imgok001"/>
    </component>
    <component id="n3" name="disBtn" src="disbtn01" xy="700,0" size="120,50"/>
  </displayList>
</component>`)
  };
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(pkg, name), text);
}

async function setup() {
  const root = writeFixture();
  writeParityPkg(root);
  await generateProjectTypes(root);
  const packages = fs.readdirSync(path.join(root, '.lgui/build/headless')).map(f => JSON.parse(fs.readFileSync(path.join(root, '.lgui/build/headless', f), 'utf8')));
  const entry = path.join(root, 'entry.ts');
  fs.writeFileSync(entry, `export * from ${JSON.stringify(path.join(dir, 'index.ts'))};\nexport * as sim from ${JSON.stringify(path.join(dir, 'simulate.ts'))};`);
  const mod = await importTs(entry);
  const backend = mod.createHeadlessBackend(packages);
  await backend.init({projectName: 'demo', defaultFont: null, uiBase: ''});
  await backend.loadPackage('Common');
  await backend.loadPackage('Parity');
  const panel = backend.create('Parity', 'ParityPanel');
  backend.root.addChild(panel);
  return {backend, panel, sim: mod.sim, root};
}

test('#1：headless 执行控制器的 change_page 动作（含子组件目标、~1/~2 和防循环）', async () => {
  const {panel} = await setup();
  const tier = panel.controller('tier');
  const card = panel.child('linkedCard');
  assert.deepEqual([card.controller('face').selectedPage, card.controller('mirror').selectedPage], ['plain', 'plain']);
  tier.selectedPage = 'gold';
  assert.deepEqual([card.controller('face').selectedPage, card.controller('mirror').selectedPage], ['gold', 'gold']);
  tier.selectedPage = 'lord';
  assert.equal(card.controller('face').selectedPage, 'lord');
  assert.equal(card.child('lordGlow').shown, true, 'change_page 联动带动子组件里的显示齿轮');
  // 相互联动的控制器（~1 按下标同步）不死循环
  panel.controller('syncA').selectedPage = 'b';
  assert.equal(panel.controller('syncB').selectedPage, 'y');
  panel.controller('syncB').selectedPage = 'x';
  assert.equal(panel.controller('syncA').selectedPage, 'a');
});

test('#2：headless 识别组件实例上的控制器初始页（controller="..."）和实例属性（<property .../>）', async () => {
  const {panel} = await setup();
  // controller="face,4" 生效且触发子组件里的显示齿轮
  const preset = panel.child('presetCard');
  assert.equal(preset.controller('face').selectedPage, 'lord');
  assert.equal(preset.child('lordGlow').shown, true);
  assert.equal(preset.child('art.pic').url, 'ui://prty0001imgcus01', '嵌套路径的 propertyId=1 生效');
  // 多控制器覆盖 + 实例属性覆盖按钮、标签的字和图标
  const frame = panel.child('frame');
  assert.equal(frame.controller('size').selectedPage, 'large');
  assert.equal(frame.controller('buttons').selectedPage, 'one');
  assert.equal(frame.child('cancelButton').shown, false, 'buttons=one 隐藏 cancelButton');
  assert.equal(frame.child('titleTag').title, '放生确认');
  assert.equal(frame.child('okButton').title, '放生');
  assert.equal(frame.child('okButton').icon, 'ui://prty0001imgok001');
});

test('#20：按钮有 disabled 页时，enabled=false 切到 disabled 页，恢复 enabled=true 回到 up 页', async () => {
  const {panel} = await setup();
  const btn = panel.child('disBtn');
  assert.deepEqual([btn.controller('button').selectedPage, btn.child('normalBg').shown, btn.child('disabledBg').shown], ['up', true, false]);
  btn.enabled = false;
  assert.deepEqual([btn.controller('button').selectedPage, btn.child('normalBg').shown, btn.child('disabledBg').shown], ['disabled', false, true]);
  btn.enabled = true;
  assert.deepEqual([btn.controller('button').selectedPage, btn.child('normalBg').shown, btn.child('disabledBg').shown], ['up', true, false]);
});

test('#4 & #5：t.text 跟随绑定的 title 子控件变化；t.look 返回快照，后续补间不改已存下来的值', async () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'lgui-parity-'));
  try {
    await run(['init', 'game'], parent);
    const root = path.join(parent, 'game');
    const mainDir = path.join(root, 'ui/assets/Main');
    fs.writeFileSync(path.join(mainDir, 'Entry.xml'), xml(`<component size="140,140" extention="Button" pivot="0.5,0.5">
  <controller name="button" pages="0,up,1,down" selected="0"/>
  <displayList>
    <text id="n0" name="title" xy="0,0" size="140,40" fontSize="24" autoSize="none" text="渔具铺"/>
  </displayList>
  <Button/>
</component>`));
    const pkgPath = path.join(mainDir, 'package.xml');
    fs.writeFileSync(pkgPath, fs.readFileSync(pkgPath, 'utf8').replace('</resources>', '    <component id="entry001" name="Entry.xml" path="/" exported="true"/>\n  </resources>'));
    for (const viewFile of ['MainView.xml', 'MainView@portrait.xml']) {
      const viewPath = path.join(mainDir, viewFile);
      fs.writeFileSync(viewPath, fs.readFileSync(viewPath, 'utf8').replace('</displayList>', '    <component id="n9" name="entry" src="entry001" xy="10,20" size="140,140" pivot="0.5,0.5"/>\n    <text id="n10" name="autoTxt" xy="200,20" size="100,40" fontSize="24" autoSize="both" text="自动宽"/>\n  </displayList>'));
    }
    fs.writeFileSync(path.join(root, 'tests/parity-runtime.test.ts'), `import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lgui, View, PartView, pick } from 'lgui';
import app from '../src/main';

const entryModel = lgui.Model({ label: '图鉴' });

class EntryPartView extends PartView<any> {
  static component = 'Main/Entry';
  bind = { title: { text: pick(entryModel, s => s.label) } };
}

class ParityMainView extends View<any> {
  static component = 'Main/MainView';
  static layer = 'popup' as const;
  bind = { entry: { view: EntryPartView } };
  move() { return this.tween(this.ui.entry, { dx: 100, dy: 50, alpha: 0.2 }, { duration: 100, ease: 'Linear' }); }
}

test('t.text 读按钮时跟随绑定在 title 子控件上的文字', async () => {
  const t = await lgui.testing.start(app);
  lgui.ui.closeAll('page');
  await t.open(ParityMainView);
  assert.equal(t.text('Main/MainView.entry'), '图鉴');
  entryModel.set({ label: '卡册' });
  assert.equal(t.text('Main/MainView.entry'), '卡册');
  t.end();
});

test('t.look 返回快照：存下来的 dx、dy、alpha 不会跟着后面的补间变', async () => {
  const t = await lgui.testing.start(app);
  lgui.ui.closeAll('page');
  const view = await t.open(ParityMainView);
  const before = t.look('Main/MainView.entry');
  assert.deepEqual([before.dx, before.dy, before.alpha], [0, 0, 1]);
  void view.move();
  await t.advance(50);
  const mid = t.look('Main/MainView.entry');
  assert.deepEqual([before.dx, before.dy, before.alpha], [0, 0, 1], '存下来的快照不变');
  assert.ok(mid.dx > 0 && mid.dy > 0 && mid.alpha < 1);
  await t.advance(60);
  assert.equal(mid.dx < 100, true, '中间快照也不跟着变到终点');
  assert.equal(t.look('Main/MainView.entry').dx, 100);
  // 含未知布局属性的控件：未读 width 不提前抛，读 alpha 正常，读 width 仍抛 LGUI-RT-260
  const autoLook = t.look('Main/MainView.autoTxt');
  assert.equal(autoLook.alpha, 1);
  assert.throws(() => autoLook.width, /LGUI-RT-260/);
  t.end();
});
`);
    const {results, output} = await runProjectTests(root, readProject(root), {files: [path.join(root, 'tests/parity-runtime.test.ts')]});
    assert.equal(results.length, 2, output);
    for (const r of results) assert.equal(r.ok, true, `${r.name}: ${r.error}\n${output}`);
  } finally {
    fs.rmSync(parent, {recursive: true, force: true});
  }
});
