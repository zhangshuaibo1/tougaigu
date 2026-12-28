"""通过公开界面验收本地成品或正式站。可选用正常通关后导出的旅途，在空白游客窗口复验六章。"""
import argparse
import json
from pathlib import Path
from urllib.parse import urljoin, urlsplit

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
VERSION = json.loads((ROOT / "package.json").read_text())["version"]
SIZES = [(1280, 800), (390, 844), (320, 640), (667, 375), (900, 520)]
MODES = {"standard": "星海突围", "endless": "无尽星潮", "daily": "每日试炼"}
CHAPTERS = ["苔灯站台", "倒流温室", "借月剧场", "鲸落图书馆", "钟摆海岸", "黎明邮局"]
ART_PREFIXES = ["station-daylight-", "greenhouse-painted-", "theatre-painted-",
                "library-painted-", "coast-painted-", "post-painted-"]


def verify_size(browser, origin, width, height, output):
    mobile = width < 900
    context = browser.new_context(viewport={"width": width, "height": height},
                                  has_touch=mobile, is_mobile=mobile, locale="zh-CN")
    page = context.new_page()
    page.set_default_timeout(12000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda res: errors.append(f"{res.status} {urlsplit(res.url).path}")
            if res.status >= 400 else None)
    page.on("console", lambda log: errors.append(log.text[:160]) if log.type == "error" else None)
    find = page.locator

    def click(selector):
        control = find(selector)
        control.tap() if mobile else control.click()

    def check_stage(path, selector):
        response = page.goto(urljoin(origin, path), wait_until="load", timeout=45000)
        assert response and response.status == 200 and page.title()
        expect(find('meta[name="application-version"]')).to_have_attribute("content", VERSION)
        expect(find("#game-launch")).to_have_count(0)
        expect(find(selector)).to_be_visible()
        expect(find(".shell-pause")).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
        assert not find("vite-error-overlay, .webpack-error").count()

    def visible_controls(selector):
        # 逐项命中中心，能发现跨容器的透明遮挡和超出屏幕边界的按钮。
        blocked = find(selector).evaluate_all("""items => items.filter(node => {
          const {x,y,width:w,height:h} = node.getBoundingClientRect();
          if (!w || !h || getComputedStyle(node).visibility === 'hidden') return false;
          return x < -1 || y < -1 || x+w > innerWidth+1 || y+h > innerHeight+1 ||
            !node.contains(document.elementFromPoint(x+w/2,y+h/2));
        }).map(node => node.id || node.dataset.shellAction || node.className)""")
        assert not blocked, (width, height, blocked)

    def capture(name):
        if output:
            page.screenshot(path=output / f"{width}x{height}-{name}.png")

    try:
        check_stage("index.html", "#game-canvas")
        visible_controls(".game-shell button,#roster-button,#hud-fold-btn,#dash-button,#skill-button")
        expect(find("#shrine-combo-hud")).to_be_visible()
        click("#hud-fold-btn")
        expect(find("#shrine-combo-hud")).to_be_hidden()
        expect(find("#shrine-detail-list")).to_be_visible()
        visible_controls("#hud-auto-btn,#drawer-auto-cfg-btn,#hud-fold-btn")
        check_battle_space(page)
        # 首次冲刺与战技能击败近身敌人。用游客的自动升级保持后续输入连续，避免升级弹窗截获点击。
        if find("#hud-auto-btn").get_attribute("aria-pressed") != "true":
            click("#hud-auto-btn")
        expect(find("#hud-auto-btn")).to_have_attribute("aria-pressed", "true")
        visible_controls("#hud-auto-btn,#drawer-auto-cfg-btn,#hud-fold-btn")
        capture("battle-details")
        click("#dash-button")
        expect(find("#hud-fold-drawer")).to_be_hidden()
        expect(find("#dash-label")).to_contain_text("s")
        click("#hud-fold-btn")
        click("#skill-button")
        expect(find("#hud-fold-drawer")).to_be_hidden()
        expect(find("#skill-label")).to_contain_text("s")
        click("#hud-fold-btn")
        if mobile:
            page.touchscreen.tap(width * .46, height * .66)
        else:
            page.keyboard.press("ArrowRight")
        expect(find("#hud-fold-drawer")).to_be_hidden()
        click("#hud-fold-btn")
        click("#hud-fold-btn")
        expect(find("#shrine-detail-list")).to_be_hidden()
        expect(find("#shrine-combo-hud")).to_be_visible()
        click("#roster-button")
        expect(find("[data-hero]")).to_have_count(12)
        for mode in MODES:
            click(f'[data-mode="{mode}"]')
            expect(find("[data-hero]:disabled")).to_have_count(11 if mode == "daily" else 0)
            expect(find("#mode-description")).not_to_be_empty()
        click('[data-mode="standard"]')
        click('[data-hero="witch"]')
        model = find("#hero-model")
        expect(model).to_have_attribute("data-portrait", "witch")
        model.press("ArrowLeft")
        model.press("Home")
        model.press("f")
        expect(find("#hero-preview-skill")).to_have_class("hero-preview-skill is-firing")
        expect(model).to_be_in_viewport()
        capture("showcase")
        click('[data-page="journal"]')
        all_ids = set(find(".enemy-card").evaluate_all("items => items.map(n=>n.dataset.enemyId)"))
        groups = find('[data-enemy-cat]:not([data-enemy-cat="all"])')
        filtered = []
        for button in groups.all():
            button.tap() if mobile else button.click()
            expect(button).to_have_attribute("aria-pressed", "true")
            group = find(".enemy-card:visible").evaluate_all("items => items.map(n=>n.dataset.enemyId)")
            assert group and len(group) == int(button.locator("small").inner_text())
            filtered += group
        assert len(all_ids) == len(filtered) == 36 and set(filtered) == all_ids
        click('[data-enemy-cat="all"]')
        forms = set()
        for stage in range(1, 8):
            selector = f'[data-boss-stage="{stage}"]'
            click(selector)
            expect(find(selector)).to_have_attribute("aria-pressed", "true")
            expect(find('.boss-preview canvas')).to_have_attribute("data-stage", str(stage))
            forms.add(find('.boss-preview-name').inner_text())
            expect(find('.boss-preview-counter')).not_to_be_empty()
        assert len(forms) == 7 and "Ⅶ · 破晓神罚天尊" in forms
        expect(find('.boss-preview-attack')).to_have_text("神罚护法星核阵")
        if mobile:
            targets = find("[data-boss-stage]").evaluate_all("""buttons => buttons.map(button => {
              const {width, height} = button.getBoundingClientRect();
              return Math.min(width, height);
            })""")
            assert len(targets) == 8 and min(targets) >= 44, (width, height, targets)
        visible_controls('.prep-nav button,[data-close="prep-dialog"]')
        assert find('#prep-dialog').evaluate("node=>node.scrollWidth <= node.clientWidth+1")
        capture("bestiary")
        click('[data-boss-stage="0"]')
        click('[data-page="workshop"]')
        click("#workshop-expand-all")
        expect(find("#page-workshop details.evolution-guide[open]")).to_have_count(17)
        page.keyboard.press("Escape")
        expect(find("#prep-dialog")).to_be_hidden()
        check_stage("survivor.html", "#game-canvas")
        click("#shell-fold-btn")
        click('[data-game-tab="dream"]')
        page.wait_for_url("**/dream.html")
        expect(find("#stage-chapter-title")).to_have_text("苔灯站台")
        visible_controls(".game-shell button,.game-shell a,#dream-stage button")
        capture("station")
        click('[data-shell-action="map"]')
        expect(find("#chapter-grid .chapter-card")).to_have_count(6)
        locked = find('button[data-locked-chapter="1"]')
        expect(locked).to_have_accessible_name("第二幕，倒流温室，未解锁，通关「苔灯站台」后开放")
        locked.tap() if mobile else locked.press("Enter")
        expect(find("#map-feedback")).to_have_text("先完成「苔灯站台」即可解锁")
        expect(find("#map-feedback")).to_be_in_viewport()
        expect(find("#stage-chapter-title")).to_have_text("苔灯站台")
        capture("map")
        click('[data-stop="borrow"]')
        expect(find("#stage-route")).to_be_visible()
        click("#stage-route")
        expect(find("#stage-interact")).to_be_visible()
        expect(find("#stage-jump")).to_have_attribute("aria-keyshortcuts", "Space")
        toggle_bounds = find("#stage-toggle").bounding_box()
        touch_bounds = [find(control).bounding_box() for control in ("#stage-interact", "#stage-jump")]
        click("#stage-toggle")
        expect(find("#stage-form-name")).to_contain_text("拾光")
        expect(find("#stage-interact")).to_be_hidden()
        expect(find("#stage-jump")).to_have_attribute("aria-keyshortcuts", "Space Q")
        expect(find("#stage-jump")).to_have_accessible_name("发出回声脉冲")
        visible_controls("#stage-toggle,#stage-jump")
        after = find("#stage-toggle").bounding_box()
        assert all(abs(toggle_bounds[axis] - after[axis]) <= 1 for axis in ("x", "y")), (toggle_bounds, after)
        for box in touch_bounds:
            assert find("#stage-jump").evaluate("""(button, b) => button.contains(
              document.elementFromPoint(b.x + b.width/2, b.y + b.height/2))""", box), box
        if width <= 640 and height > width:
            assert find("#stage-jump").bounding_box()["height"] >= 110
        capture("soul-action")
        click("#stage-jump")
        click("#stage-toggle")
        expect(find("#stage-form-name")).to_contain_text("阿拾")
        expect(find("#stage-interact")).to_be_visible()
        expect(find("#stage-jump")).to_have_accessible_name("跳跃")
        expect(find("#stage-jump")).to_have_attribute("aria-keyshortcuts", "Space")
        if mobile or height <= 760:
            expect(find("#dream-quick-items")).to_be_hidden()
            expect(find("#stage-pouch")).to_be_visible()
            click("#stage-pouch")
            expect(find("#hub-rewards .inventory-grid")).to_be_in_viewport()
            visible_controls(".hub-close")
            click(".hub-close")
        click('[data-shell-action="events"]')
        click('[data-hub-tab="wardrobe"]')
        click('[data-locked-outfit="christmas"]')
        expect(find("[data-return-outfit]")).to_be_visible()
        expect(find('[data-outfit="auto"]')).to_have_attribute("aria-pressed", "true")
        capture("wardrobe")
        click("[data-return-outfit]")
        click('[data-hub-tab="stories"]')
        expect(find("[data-festival-select]")).to_have_count(10)
        festivals = find("[data-festival-select]").evaluate_all("cards => cards.map(c=>c.dataset.festivalSelect)")
        assert len(set(festivals)) == 10
        for i, fid in enumerate(festivals if width in (390,667) else ["newyear"]):
            if i:
                click('[data-shell-action="events"]')
            click(f'[data-festival-select="{fid}"]')
            title = find("[data-festival-feature-title]").inner_text()
            click(f'[data-festival-enter="{fid}"]')
            expect(find("#stage-chapter-title")).to_have_text(title)
            if mobile:
                click("#stage-toggle")
                expect(find("#stage-form-name")).to_contain_text("拾光")
                click("#stage-toggle")
            visible_controls("#stage-toggle,#stage-jump,#stage-back-story,[data-direction]")
            assert find("#dream-stage").evaluate("s => !s.scrollLeft && !s.scrollTop")
            click("#stage-back-story")
            expect(find("#stage-chapter-title")).to_have_text("苔灯站台")
        click('[data-shell-action="pause"]')
        click("#stage-resume")
        expect(find("dialog[open]")).to_have_count(0)
        click('[data-game-tab="survivor"]')
        page.wait_for_url("**/index.html")
        expect(find("#game-canvas")).to_be_visible()
        assert not errors, errors
        print(f"PASS {width}x{height} {VERSION} 12 heroes, 36 creatures, {i+1} festival visits, no page or HTTP errors", flush=True)
    finally:
        context.close()


def check_battle_space(page):
    """面板的按钮能点到，仍可能遮住角色。另验战场中心、摇杆和右下方技能区。"""
    issues = page.evaluate("""() => {
      const collides = (a,b) => a.width && a.height && a.left < b.right && a.right > b.left &&
        a.top < b.bottom && a.bottom > b.top;
      const rect = s => document.querySelector(s).getBoundingClientRect();
      const mid = rect('#game-canvas');
      const clear = {left:mid.width*.43, right:mid.width*.57, top:mid.height*.4, bottom:mid.height*.6};
      const avoid = [clear, rect('#joystick'), rect('.battle-bottom')];
      return [...document.querySelectorAll('#hud-fold-drawer,.hud-signals>*')].filter(el => {
        const r=el.getBoundingClientRect();
        return r.width && r.height && (el.scrollWidth > el.clientWidth+2 ||
          avoid.some(b => collides(r,b)));
      }).map(el => el.id);
    }""")
    assert not issues, ("战局信息遮挡或溢出", issues)


def verify_portrait_motion(browser, origin):
    """在实际展台和图鉴中读取可见帧，不导入渲染器，不修改游戏时钟。"""
    context = browser.new_context(viewport={"width": 1280, "height": 800},
                                  locale="zh-CN", reduced_motion="no-preference")
    page = context.new_page()
    page.set_default_timeout(12000)
    errors, records = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda res: errors.append(f"{res.status} {urlsplit(res.url).path}")
            if res.status >= 400 else None)
    find = page.locator

    def check(canvas, key):
        canvas.scroll_into_view_if_needed()
        expect(canvas).to_be_in_viewport()
        expect(canvas).to_have_attribute("data-rendered", "3d")
        # 只统计不透明的模型边缘，不把透明辉光当作截断。要求两次实际换帧。
        frame = canvas.evaluate("""async c => {
          const ctx=c.getContext('2d');
          const w=c.width,h=c.height;
          const read=()=>ctx.getImageData(0,0,w,h).data;
          let previous=read(),changes=0,edge=0,opaque=0;
          const start=performance.now();
          do {
            await new Promise(requestAnimationFrame);
            const pixels=read();
            let diff=0,solid=0,touching=0;
            for(let k=3;k<pixels.length;k+=4) {
              if(pixels[k]>=210){
                solid++;
                const i=k>>>2;
                if(i<w || i>=w*(h-1) || i%w===0 || i%w===w-1) touching++;
              }
              if(pixels[k]!==previous[k] || pixels[k-1]!==previous[k-1] ||
                 pixels[k-2]!==previous[k-2] || pixels[k-3]!==previous[k-3]) diff++;
            }
            previous=pixels;
            if(diff>8) changes++;
            opaque=solid;
            edge=Math.max(edge,touching);
          } while(changes<2 && performance.now()-start<4200);
          return {changes,edge,opaque,area:w*h};
        }""")
        assert frame["changes"] >= 2 and frame["opaque"] > frame["area"] * .025 and frame["edge"] == 0, (key, frame)
        records.append(key)

    try:
        page.goto(urljoin(origin, "survivor.html"), wait_until="load", timeout=45000)
        expect(find('meta[name="application-version"]')).to_have_attribute("content", VERSION)
        find("#roster-button").click()
        expect(find("[data-hero]")).to_have_count(12)
        for button in find("[data-hero]").all():
            button.click()
            model = find("#hero-model")
            hero = button.get_attribute("data-hero")
            expect(model).to_have_attribute("data-portrait", hero)
            expect(model).to_have_attribute("data-rendered", "3d")
            model.press("f")
            expect(find("#hero-preview-skill")).to_have_class("hero-preview-skill is-firing")
            check(model, "hero-" + hero)
        print("PASS hero cast frames", len(records), flush=True)
        find('[data-page="journal"]').click()
        enemies = find('.enemy-card:not(.boss-preview) [data-enemy-portrait]')
        expect(enemies).to_have_count(35)
        for canvas in enemies.all():
            canvas.hover()
            check(canvas, "enemy-" + canvas.get_attribute("data-enemy-portrait"))
        print("PASS bestiary frames", len(records)-12, flush=True)
        for stage in range(1, 8):
            find(f'[data-boss-stage="{stage}"]').click()
            canvas = find('.boss-preview canvas')
            expect(canvas).to_have_attribute('data-stage', str(stage))
            canvas.hover()
            check(canvas, f"boss-{stage}")
        assert len(records) == len(set(records)) == 54
        assert not errors, errors
        print("PASS 54 animated portraits with opaque edges clear, including 7 boss forms", flush=True)
    finally:
        context.close()


def verify_boss(browser, origin, output):
    """在新的横屏游客窗口用英雄试玩和自动升级挑战首领，不写入账号或修改游戏时钟。"""
    context = browser.new_context(viewport={"width": 667, "height": 375},
                                  has_touch=True, is_mobile=True, locale="zh-CN")
    page = context.new_page()
    page.set_default_timeout(12000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda res: errors.append(f"{res.status} {urlsplit(res.url).path}")
            if res.status >= 400 else None)
    find = page.locator
    try:
        page.goto(urljoin(origin, "index.html"), wait_until="load", timeout=45000)
        expect(find('meta[name="application-version"]')).to_have_attribute("content", VERSION)
        find("#roster-button").tap()
        find('[data-mode="standard"]').tap()
        find('[data-hero="yaohua"]').tap()
        find("#play-button").tap()
        expect(find("#roster-button")).to_have_accessible_name("金葵姬·曜华 · 备战，选择角色与模式")
        expect(find("#camera-preset-btn")).to_be_visible()
        if find("#hud-auto-btn").get_attribute("aria-pressed") != "true":
            find("#hud-auto-btn").tap()
        expect(find("#hud-auto-btn")).to_have_attribute("aria-pressed", "true")
        for mark in range(10, 90, 10):
            page.wait_for_function("""target => {
              const [m,s] = document.querySelector('#time-label').textContent.split(':').map(Number);
              return m*60+s>=target || document.querySelector('dialog[open]');
            }""", arg=mark, timeout=60000)
            expect(find('dialog[open]')).to_have_count(0)
            if mark < 80 and find("#skill-button").evaluate("e => e.classList.contains('is-ready')"):
                find("#skill-button").tap()
            print("battle", find("#time-label").inner_text(), "HP", find("#health-label").inner_text(), flush=True)
        find("#hud-fold-btn").tap()
        find("#boss-hud").wait_for(timeout=60000)
        stats = page.evaluate("""() => {
          const hud = document.querySelector('#boss-hud');
          const head = hud.querySelector('.boss-hud-head').getBoundingClientRect();
          const bar = hud.querySelector('.boss-health-track');
          const labels = [...hud.querySelectorAll('#boss-name,#boss-phase,#boss-mechanic')];
          return {labels:labels.map(n=>n.innerText), value:Number(bar.getAttribute('aria-valuenow')),
            clear:labels.every(n=>{const r=n.getBoundingClientRect();
              return r.height>=10 && r.width>10 && r.top>=head.top-1 && r.bottom<=head.bottom+1 &&
                r.left>=head.left-1 && r.right<=head.right+1}) && head.bottom<=bar.getBoundingClientRect().top};
        }""")
        if output:
            page.screenshot(path=output / "667x375-boss.png")
        assert stats["clear"] and all(stats["labels"]) and 0 < stats["value"] <= 100, stats
        check_battle_space(page)
        find("#skill-button").tap()
        expect(find("#hud-fold-drawer")).to_be_hidden()
        expect(find("#skill-label")).to_contain_text("s")
        if output:
            page.screenshot(path=output / "667x375-boss-skill.png")
        assert not errors, errors
        print("PASS 667x375 first boss", stats, "open stats and cast", flush=True)
    finally:
        context.close()


def verify_earned_journey(browser, origin, journey, output, width, height):
    """只用游戏的导入和导出功能。验证取消导入、实际存档、读档、重访和结局回看。"""
    save = json.loads(journey.read_text(encoding="utf-8"))
    assert save["type"] == "tougaigu-journey" and save["version"] == 2
    story = save["story"]
    assert len(story["chapters"]) == 6 and all(entry["completed"] for entry in story["chapters"])
    assert story["discoveredEndings"]
    mobile = width < 900
    context = browser.new_context(viewport={"width": width, "height": height},
                                  has_touch=mobile, is_mobile=mobile, locale="zh-CN")
    page = context.new_page()
    page.set_default_timeout(12000)
    errors, imported = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda res: errors.append(f"{res.status} {urlsplit(res.url).path}")
            if res.status >= 400 else None)
    page.on("console", lambda log: errors.append(log.text[:160]) if log.type == "error" else None)
    find = page.locator

    def click(selector):
        control = find(selector)
        control.tap() if mobile else control.click()

    def handle_confirm(dialog):
        if dialog.type == "confirm" and "导入会替换当前故事进度" in dialog.message and "已完成 6 章" in dialog.message:
            imported.append(len(imported) == 1)
            if imported[-1]:
                dialog.accept()
            else:
                dialog.dismiss()
        else:
            errors.append("意外确认框")
            dialog.dismiss()

    page.on("dialog", handle_confirm)
    try:
        response = page.goto(urljoin(origin, "dream.html"), wait_until="load", timeout=45000)
        assert response and response.status == 200
        expect(find('meta[name="application-version"]')).to_have_attribute("content", VERSION)
        expect(find("#stage-chapter-title")).to_have_text(CHAPTERS[0])
        for confirmed in (False, True):
            click('[data-shell-action="settings"]')
            with page.expect_file_chooser() as request:
                click(".dream-file-label")
            request.value.set_files(journey)
            if confirmed:
                expect(find("#dream-save-message")).to_contain_text("故事接好了")
            click('[data-close="preferences-dialog"]')
            expect(find("#stage-chapter-title")).to_have_text(CHAPTERS[story["lastChapter"] if confirmed else 0])
        assert imported == [False, True]
        page.reload(wait_until="load")
        expect(find("#stage-chapter-title")).to_have_text(CHAPTERS[story["lastChapter"]])
        for index, name in enumerate(CHAPTERS):
            click('[data-shell-action="map"]')
            expect(find("#chapter-grid button[data-chapter]")).to_have_count(6)
            click(f'[data-chapter="{index}"]')
            expect(find("#stage-chapter-title")).to_have_text(name)
            expect(find("#map-dialog")).to_be_hidden()
            expect(find("#dream-stage.has-stereo-camera")).to_be_visible()
            # 在插画实际传输完成和淡入后采样。快速切章时应避免把第一帧的过渡底色误报为完成画面。
            page.wait_for_function("""prefix => performance.getEntriesByType('resource').some(r =>
              new URL(r.name).pathname.includes('/assets/' + prefix) &&
              performance.now() - r.responseEnd > 550) &&
              document.querySelector('#stage-time').textContent !== '00:00'
            """, arg=ART_PREFIXES[index], timeout=18000)
            stats = find("#dream-canvas").evaluate("""async canvas => {
              const sample = document.createElement('canvas');
              sample.width=72; sample.height=45;
              const ctx=sample.getContext('2d', {willReadFrequently:true});
              const frame=()=>{
                ctx.drawImage(canvas,0,0,72,45);
                return new Uint32Array(ctx.getImageData(0,0,72,45).data.buffer);
              };
              const a=frame();
              for(let i=0; i<10; i++) await new Promise(requestAnimationFrame);
              const b=frame();
              return [new Set(b).size,b.filter((value,i)=>a[i]!==value).length];
            }""")
            assert stats[0] > 60 and stats[1] > 0, (name, stats)
            if output:
                page.screenshot(path=output / f"{width}x{height}-story-{index+1}.png")
            if index == 2:
                click('[data-shell-action="map"]')
                click('[data-stop="moon"]')
                expect(find("#stage-route")).to_contain_text("借月追光")
                click("#stage-route")
            click("#stage-story")
            expect(find("#story-dialog")).to_be_visible()
            click("#story-skip")
            expect(find("#story-dialog")).to_be_hidden()
            click("#stage-toggle")
            expect(find("#stage-form-name")).to_contain_text("拾光")
            click("#stage-toggle")
            expect(find("#stage-form-name")).to_contain_text("阿拾")
            print("PASS", width, name, "3D", *stats, flush=True)
        click('[data-shell-action="profile"]')
        click('#journal-dialog [data-letter="5"]')
        click('#letter-chronicle summary')
        expect(find('#letter-chronicle p')).to_contain_text('黎明邮局')
        click("#letter-back")
        click('#journal-dialog [data-letter="0"]')
        expect(find('#letter-chronicle')).to_be_hidden()
        click("#letter-back")
        click("#journal-ending-open")
        expect(find("#ending-dialog")).to_be_visible()
        expect(find("#ending-title")).not_to_be_empty()
        click("#ending-home")
        expect(find("#map-dialog")).to_be_visible()
        click("#map-continue")
        click('[data-shell-action="settings"]')
        with page.expect_download() as request:
            click("#dream-export")
        loaded = json.loads(request.value.path().read_text(encoding="utf-8"))["story"]
        for key in ("chapters", "choices", "discoveredEndings"):
            assert loaded[key] == story[key], key
        assert not errors, errors
        print("PASS", width, "guest import, all six chapters and ending, unchanged chapter results", flush=True)
    finally:
        context.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="https://biu.tougaigu.cn/")
    parser.add_argument("--chromium")
    parser.add_argument("--output", type=Path)
    parser.add_argument("--boss", action="store_true", help="增加横屏实战到首领登场的验收")
    parser.add_argument("--portraits", action="store_true", help="检查全部 3D 展台和图鉴模型的连续帧与边缘")
    parser.add_argument("--journey", type=Path, help="本地回归自然通关后导出的 completed-journey.json")
    args = parser.parse_args()
    origin = urlsplit(args.url)
    if not (args.url == "https://biu.tougaigu.cn/" or
            (origin.scheme == "http" and origin.hostname in ("localhost", "127.0.0.1"))):
        parser.error("仅允许本地验收服务或正式游戏站")
    if args.output:
        args.output.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True, executable_path=args.chromium)
        try:
            for width, height in SIZES:
                verify_size(browser, args.url, width, height, args.output)
            if args.portraits:
                verify_portrait_motion(browser, args.url)
            if args.boss:
                verify_boss(browser, args.url, args.output)
            if args.journey:
                for width, height in SIZES[:2]:
                    verify_earned_journey(browser, args.url, args.journey, args.output, width, height)
        finally:
            browser.close()


if __name__ == "__main__":
    main()
