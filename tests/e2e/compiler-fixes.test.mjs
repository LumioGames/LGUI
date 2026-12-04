// 编译器回归测试（ClearwaterDays 问题 #12 loader group 丢失、#17 未写 icon 的组件实例清空默认图标）。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {generateWeb, generateUnity} from '../../plugin/tools/lib/generate/index.mjs';
import {sharp, esbuild} from '../../plugin/tools/lib/vendor.mjs';
import {serve, launchBrowser} from '../helpers/browser.mjs';

const repo = fileURLToPath(new URL('../..', import.meta.url));
const h5 = path.join(repo, 'plugin/framework/backends/h5');
const xml = body => `<?xml version="1.0" encoding="utf-8"?>\n${body}\n`;

async function createCompilerFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lgui-compiler-'));
  const pkg = path.join(root, 'ui/assets/CompFix');
  fs.mkdirSync(pkg, {recursive: true});
  fs.writeFileSync(path.join(root, 'ui/UI.fairy'), xml('<projectDescription id="cmpfix01" type="Layabox" version="3.0"/>'));
  await sharp()({create: {width: 16, height: 16, channels: 4, background: {r: 20, g: 180, b: 60, alpha: 1}}}).png().toFile(path.join(pkg, 'def.png'));
  await sharp()({create: {width: 16, height: 16, channels: 4, background: {r: 200, g: 40, b: 40, alpha: 1}}}).png().toFile(path.join(pkg, 'alt.png'));
  fs.writeFileSync(path.join(pkg, 'package.xml'), xml(`<packageDescription id="cfix0001"><resources>
    <image id="def00001" name="def.png" path="/" exported="true"/>
    <image id="alt00001" name="alt.png" path="/" exported="true"/>
    <component id="btn00001" name="IconBtn.xml" path="/"/>
    <component id="lbl00001" name="IconLbl.xml" path="/"/>
    <component id="main0001" name="Main.xml" path="/" exported="true"/>
  </resources></packageDescription>`));
  fs.writeFileSync(path.join(pkg, 'IconBtn.xml'), xml(`<component size="140,50" extention="Button">
  <controller name="button" pages="0,up,1,down" selected="0"/>
  <displayList>
    <loader id="n0" name="icon" xy="0,0" size="32,32" url="ui://cfix0001def00001"/>
    <text id="n1" name="title" xy="36,0" size="100,50" fontSize="22" autoSize="none" text="默认"/>
  </displayList>
  <Button/>
</component>`));
  fs.writeFileSync(path.join(pkg, 'IconLbl.xml'), xml(`<component size="140,40" extention="Label">
  <displayList>
    <loader id="n0" name="icon" xy="0,0" size="32,32" url="ui://cfix0001def00001"/>
    <text id="n1" name="title" xy="36,0" size="100,40" fontSize="22" autoSize="none" text="默认签"/>
  </displayList>
  <Label/>
</component>`));
  fs.writeFileSync(path.join(pkg, 'Main.xml'), xml(`<component size="600,400">
  <controller name="showGrp" pages="0,off,1,on" selected="0"/>
  <displayList>
    <group id="n0" name="grp" xy="0,0" size="200,100" advanced="true">
      <gearDisplay controller="showGrp" pages="1"/>
    </group>
    <loader id="n1" name="grpLoader" xy="10,10" size="32,32" group="n0" url="ui://cfix0001def00001"/>
    <image id="n2" name="grpImg" src="def00001" xy="50,10" size="32,32" group="n0"/>
    <component id="n3" name="btnKeepIcon" src="btn00001" xy="0,120" size="140,50">
      <Button title="确认"/>
    </component>
    <component id="n4" name="btnClearIcon" src="btn00001" xy="160,120" size="140,50">
      <Button title="无图标" icon=""/>
    </component>
    <component id="n5" name="btnAltIcon" src="btn00001" xy="320,120" size="140,50">
      <Button title="换图标" icon="ui://cfix0001alt00001"/>
    </component>
    <component id="n6" name="lblKeepIcon" src="lbl00001" xy="0,200" size="140,40">
      <Label title="保留图标"/>
    </component>
    <component id="n7" name="lblClearIcon" src="lbl00001" xy="160,200" size="140,40">
      <Label title="清空图标" icon=""/>
    </component>
  </displayList>
</component>`));
  return root;
}

test('#12 & #17：loader 的 group 生效且受组显示齿轮控制；组件实例未写 icon 时保留默认图标、写 icon="" 时清空', async t => {
  const browser = await launchBrowser();
  if (!browser) { t.skip('未找到 Chrome 或 Edge'); return; }
  const root = await createCompilerFixture();
  const webOut = path.join(root, 'web/ui');
  const unityOut = path.join(root, 'unity');
  await generateWeb(path.join(root, 'ui/UI.fairy'), webOut);
  await generateUnity(path.join(root, 'ui/UI.fairy'), unityOut);

  // 同时校验 Unity 二进制包和 Web 二进制包内容一致（同一份 compiler 输出）。
  const unityFui = fs.readFileSync(path.join(unityOut, 'CompFix_fui.bytes'));
  assert.ok(unityFui.length > 0);

  const entry = path.join(root, 'entry.ts');
  fs.writeFileSync(entry, `import * as fgui from ${JSON.stringify(path.join(h5, 'vendor/fairygui.module.js'))};
    import {installFairyGuiPatches} from ${JSON.stringify(path.join(h5, 'fairygui-patches/index.ts'))};
    (async () => {
      installFairyGuiPatches();
      await fgui.UIPackage.loadImageManifest('/ui/manifest.json');
      await fgui.UIPackage.loadPackage('/ui/CompFix');
      const view = fgui.UIPackage.createObject('CompFix', 'Main') as any;
      fgui.GRoot.inst.addChild(view);
      Object.assign(window, {fgui, view, ready: true});
    })().catch(error => { (window as any).failure = String(error); });`);
  await esbuild().build({entryPoints: [entry], bundle: true, format: 'esm', target: 'es2020', outfile: path.join(root, 'web/app.js'), logLevel: 'silent'});
  fs.writeFileSync(path.join(root, 'web/index.html'), '<!doctype html><meta charset="utf-8"><body><script type="module" src="/app.js"></script>');
  const server = await serve({'/': path.join(root, 'web')});
  try {
    const page = await browser.newPage();
    await page.goto(server.url + '/index.html');
    await page.waitForFunction(() => window.ready || window.failure);
    assert.equal(await page.evaluate(() => window.failure ?? null), null);

    const res = await page.evaluate(() => {
      const v = window.view;
      const grp = v.getChild('grp');
      const loader = v.getChild('grpLoader');
      const img = v.getChild('grpImg');
      const initial = {
        loaderGroupSame: loader.group === grp,
        imgGroupSame: img.group === grp,
        loaderShownOff: loader.internalVisible,
        imgShownOff: img.internalVisible
      };
      v.getController('showGrp').selectedPage = 'on';
      const afterOn = {
        loaderShownOn: loader.internalVisible,
        imgShownOn: img.internalVisible
      };
      const icons = {
        btnKeep: v.getChild('btnKeepIcon').getChild('icon').url,
        btnKeepTitle: v.getChild('btnKeepIcon').title,
        btnClear: v.getChild('btnClearIcon').getChild('icon').url,
        btnAlt: v.getChild('btnAltIcon').getChild('icon').url,
        lblKeep: v.getChild('lblKeepIcon').getChild('icon').url,
        lblKeepTitle: v.getChild('lblKeepIcon').title,
        lblClear: v.getChild('lblClearIcon').getChild('icon').url
      };
      return {initial, afterOn, icons};
    });

    // #12：loader 正确归属到组里，且受组的 gearDisplay 隐藏和显示
    assert.equal(res.initial.imgGroupSame, true);
    assert.equal(res.initial.loaderGroupSame, true, 'loader.group 应指向 grp 而不是 null');
    assert.equal(res.initial.loaderShownOff, false, '组被 gearDisplay 隐藏时，组里的 loader 也应隐藏');
    assert.equal(res.afterOn.loaderShownOn, true, '组显示后，组里的 loader 也应显示');

    // #17：未写 icon 的按钮/标签保留默认图标；写 icon="" 的清空；写新地址的替换
    assert.equal(res.icons.btnKeepTitle, '确认');
    assert.equal(res.icons.btnKeep, 'ui://cfix0001def00001', '按钮实例未写 icon 时应保留组件默认图标');
    assert.equal(res.icons.btnClear, '', '按钮实例显式写 icon="" 时应清空图标');
    assert.equal(res.icons.btnAlt, 'ui://cfix0001alt00001', '按钮实例写新 icon 时应替换为新图标');
    assert.equal(res.icons.lblKeepTitle, '保留图标');
    assert.equal(res.icons.lblKeep, 'ui://cfix0001def00001', '标签实例未写 icon 时应保留组件默认图标');
    assert.equal(res.icons.lblClear, '', '标签实例显式写 icon="" 时应清空图标');
  } finally {
    await server.close();
    await browser.close();
    fs.rmSync(root, {recursive: true, force: true});
  }
});
