"""Run deterministic machine regressions against the development modules in Chromium."""

from playwright.sync_api import sync_playwright

from smoke_test import LAUNCH_ARGS, start_server


def main():
    server, base = start_server()
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(args=LAUNCH_ARGS)
            page = browser.new_page(locale='en-US')
            page.goto(base + '/src/index.html', wait_until='networkidle')
            page.wait_for_selector('#log li', state='attached')
            results = page.evaluate("""async () => {
              const [{S}, stock, {frame}, {R3}, {sync3D}, motion, controls, feed, dial, dro, {Vector3}] =
                await Promise.all([
                  './js/sim/state.js', './js/sim/workpiece.js', './js/app/loop.js',
                  './js/render/three/machine.js', './js/render/three/workpiece-mesh.js',
                  './js/sim/motion.js', './js/ui/controls.js', './js/input/pointer.js',
                  './js/sim/thread-dial.js', './js/ui/dro.js', 'three'
                ].map(path => import(path)));
              window.requestAnimationFrame = () => 0;
              let now = performance.now();
              const step = () => frame(now += 50);
              const check = (ok, label) => { if (!ok) throw new Error(label); };
              const near = (a, b) => Math.abs(a - b) < 1e-6;
              const click = id => document.querySelector('#' + id).click();
              const done = [];
              check(R3, 'WebGL scene');

              click('bPower');
              controls.setSpindle(1);
              check(S.spindle === 0, 'installed chuck key blocks startup');
              click('bKey');
              controls.setSpindle(1);
              check(S.spindle === 0, 'open guard blocks startup');
              click('bGuard');
              controls.setSpindle(1);
              S.angle = 0;
              step();
              sync3D();
              const inFront = new Vector3(0, 0, 1);
              check(inFront.clone().applyQuaternion(R3.chuckG.quaternion).y < 0,
                    'forward surface moves down toward front tool');
              check(R3.workG.parent === R3.chuckG, 'work and chuck share rotation');
              controls.setSpindle(-1);
              S.angle = 0;
              S.rpm = -100;
              step();
              sync3D();
              check(inFront.clone().applyQuaternion(R3.chuckG.quaternion).y > 0,
                    'reverse surface moves up');
              done.push('forward/reverse mesh and shared chuck rotation');

              controls.setSpindle(0);
              click('bKey');
              check(!S.keyIn && S.rpm !== 0, 'coasting spindle rejects chuck key');
              while (S.rpm !== 0) step();
              click('bKey');
              check(S.keyIn, 'fully stopped spindle accepts chuck key');
              click('bKey');
              controls.setSpindle(1);
              step();
              click('bGuard');
              click('bGuard');
              check(S.spindle === 0, 'closing guard does not restart spindle');
              controls.setSpindle(1);
              step();
              controls.estop();
              check(S.estop && S.spindle === 0 && !S.halfNut && !S.autoFeed,
                    'emergency stop disengages motion');
              done.push('key, guard and emergency-stop interlocks');

              Object.assign(S, {estop:false, power:true, guard:true, spindle:0, rpm:0, N:450, sim:1});
              S.tx = stock.ST.R0 + 2;
              S.tz = stock.ST.L0 - 10;
              const cutX = stock.ST.R0 - 0.5;
              const index = Math.round((S.tz + 1) / stock.ST.dz);
              const original = stock.ST.r[index];
              check(!motion.moveTool(cutX, S.tz) && stock.ST.r[index] === original,
                    'stopped tool contact cannot remove material');
              Object.assign(S, {spindle:1, rpm:-100});
              check(!motion.moveTool(cutX, S.tz) && stock.ST.r[index] === original,
                    'forward lever during physical reverse cannot remove material');
              S.rpm = 100;
              stock.ST.dirty = false;
              check(!motion.moveTool(cutX, 0) && stock.ST.r.some(r => r < original) && stock.ST.dirty,
                    'cut before jaw collision is retained and marked for rebuild');
              done.push('material removal gated by rotation and partial cut retained');

              stock.homeTool();
              S.rpm = 50;
              feed.setAutoFeed(1);
              feed.setHalfNut(true);
              check(!S.hnWait, 'feed blocks half-nut');
              let z = S.tz;
              let rev = S.rev;
              step();
              check(near(z - S.tz, S.f * (S.rev - rev)), 'longitudinal feed per actual revolution');
              feed.setAutoFeed(2);
              const x = S.tx;
              rev = S.rev;
              step();
              check(near(x - S.tx, S.f * (S.rev - rev)), 'cross feed per actual revolution');
              feed.setAutoFeed(0);
              S.halfNut = true;
              feed.setAutoFeed(1);
              check(!S.autoFeed, 'half-nut blocks power feed');
              z = S.tz;
              rev = S.rev;
              step();
              check(near(z - S.tz, S.pitch * (S.rev - rev)), 'thread lead in forward');
              const pitch = S.pitch;
              const pitchSelect = document.querySelector('#selP');
              pitchSelect.value = '2.5';
              pitchSelect.dispatchEvent(new Event('change'));
              check(S.pitch === pitch && Number(pitchSelect.value) === pitch, 'pitch shift is interlocked');
              controls.setSpindle(-1);
              S.rpm = -100;
              z = S.tz;
              rev = S.rev;
              step();
              check(S.tz > z && near(z - S.tz, S.pitch * (S.rev - rev)), 'reverse return with half-nut');
              S.halfNut = false;
              S.hnWait = true;
              S.hnA = 20.9;
              S.ls = 23.1 * 6 - S.tz;
              S.rev = S.ls / S.pitch;
              dial.nutCheck();
              check(S.halfNut && near(dial.alignA(), 21), 'first alignment is used when crossing several marks');
              done.push('power feeds, half-nut interlock, pitch and thread dial');

              S.tx = 12.7;
              S.tz = 60;
              dro.droKey('x0');
              dro.droKey('z0');
              check(dro.droVals().x === '0.000' && dro.droVals().z === '0.000', 'independent X and Z zero');
              S.tx += 12.7;
              S.tz -= 25.4;
              dro.droKey('abs');
              dro.droKey('abs');
              dro.droKey('unit');
              check(dro.droVals().x === '1.0000' && dro.droVals().z === '-1.0000', 'INC offsets and Z sign');
              dro.droKey('rd');
              check(dro.droVals().x === '0.5000', 'radius is half of diameter');
              done.push('DRO offsets, ABS/INC, signs, radius/diameter and inch conversion');
              return done;
            }""")
            for result in results:
                print(f'ok  {result}')
            browser.close()
    finally:
        server.shutdown()


if __name__ == '__main__':
    main()
