/*
 * Анимация пролёта спутников (МКС, TERRA) по траекториям.
 * Аналог Temporal Controller из QGIS-проекта ORBIT-L1:
 *   - шаг данных 30 с, частота 20 кадров/с (QGIS: timeStep=30 s, frameRate=20)
 *   - диапазон 2026-09-25 00:00:00 .. 23:59:30 UTC
 *   - маркер: satellite_icon.svg (ISS, поворот 18°), satellite_icon_dark_green.svg (TERRA)
 * Подключается ПОСЛЕ qgis2web.js. Данные: layers/ORBIT_anim.js.
 */
(function () {
    'use strict';
    if (typeof map === 'undefined' || typeof orbit_anim === 'undefined') {
        console.error('orbit-animation: нет map или orbit_anim');
        return;
    }

    var D = orbit_anim;
    var T0 = Date.parse(D.start);               // начало, мс (UTC)
    var STEP = D.stepSec * 1000;                // шаг данных, мс
    var N = D.satellites[0].lon.length;         // число точек
    var LAST = N - 1;                           // индекс последнего кадра
    var ICON_PX = 38;                           // 10 мм в QGIS ≈ 38 px
    var ICON_SRC_PX = 124;                      // размер SVG

    // ---------- состояние ----------
    var state = {
        pos: 0,            // дробный индекс кадра (0..LAST)
        playing: false,
        fps: 20,           // кадров данных в секунду (как frameRate в QGIS)
        smooth: true,      // интерполяция между точками
        loop: false,
        follow: ''         // id спутника, за которым следит карта
    };

    // ---------- слой с маркерами ----------
    var markerSource = new ol.source.Vector();
    var sats = D.satellites.map(function (s) {
        var f = new ol.Feature({ geometry: new ol.geom.Point([0, 0]) });
        f.set('satId', s.id);
        f.setStyle(new ol.style.Style({
            image: new ol.style.Icon({
                src: s.icon,
                scale: ICON_PX / ICON_SRC_PX,
                rotation: s.rotation * Math.PI / 180,
                rotateWithView: false,
                anchor: [0.5, 0.5]
            }),
            zIndex: 10
        }));
        markerSource.addFeature(f);
        return { data: s, feature: f };
    });

    var markerLayer = new ol.layer.Vector({
        source: markerSource,
        interactive: false,            // чтобы не мешать popup-логике qgis2web
        updateWhileAnimating: true,
        updateWhileInteracting: true
    });
    var animGroup = new ol.layer.Group({
        layers: [markerLayer],
        fold: 'open',
        title: 'Анимация спутников'
    });
    map.addLayer(animGroup);
    if (typeof layerSwitcher !== 'undefined' && layerSwitcher.renderPanel) {
        layerSwitcher.renderPanel();
    }

    // ---------- вычисление положения ----------
    function lerpLon(a, b, k) {
        var d = b - a;
        if (d > 180) d -= 360; else if (d < -180) d += 360;   // переход через 180°
        var r = a + d * k;
        if (r > 180) r -= 360; else if (r < -180) r += 360;
        return r;
    }

    function update() {
        var i = Math.floor(state.pos);
        if (i >= LAST) i = LAST;
        var k = state.smooth && i < LAST ? state.pos - i : 0;
        var j = Math.min(i + 1, LAST);

        sats.forEach(function (s) {
            var d = s.data;
            var lon = k ? lerpLon(d.lon[i], d.lon[j], k) : d.lon[i];
            var lat = k ? d.lat[i] + (d.lat[j] - d.lat[i]) * k : d.lat[i];
            var c = ol.proj.fromLonLat([lon, lat]);
            s.feature.getGeometry().setCoordinates(c);
            s.coord = c;
            s.idx = i;
        });

        if (state.follow) {
            var t = sats.filter(function (s) { return s.data.id === state.follow; })[0];
            if (t) map.getView().setCenter(t.coord);
        }
        renderUI();
    }

    // ---------- интерфейс ----------
    var box = document.createElement('div');
    box.id = 'orbit-anim-panel';
    box.className = 'orbit-anim-panel';
    box.innerHTML =
        '<div class="oa-row oa-top">' +
        '  <button type="button" id="oa-play" title="Старт / пауза">&#9654;</button>' +
        '  <button type="button" id="oa-stop" title="В начало">&#9632;</button>' +
        '  <span id="oa-time" class="oa-time"></span>' +
        '</div>' +
        '<input type="range" id="oa-slider" min="0" max="' + LAST + '" step="any" value="0">' +
        '<div id="oa-info" class="oa-info"></div>' +
        '<div class="oa-row oa-opts">' +
        '  <label>Скорость <select id="oa-fps">' +
        '    <option value="5">5 кадр/с</option><option value="10">10 кадр/с</option>' +
        '    <option value="20" selected>20 кадр/с</option><option value="40">40 кадр/с</option>' +
        '    <option value="80">80 кадр/с</option></select></label>' +
        '  <label><input type="checkbox" id="oa-smooth" checked> плавно</label>' +
        '  <label><input type="checkbox" id="oa-loop"> повтор</label>' +
        '  <label>Следить <select id="oa-follow"><option value="">нет</option>' +
        D.satellites.map(function (s) { return '<option value="' + s.id + '">' + s.id + '</option>'; }).join('') +
        '  </select></label>' +
        '</div>';
    map.getTargetElement().appendChild(box);
    // не давать карте реагировать на действия внутри панели
    ['mousedown', 'dblclick', 'wheel', 'touchstart', 'pointerdown'].forEach(function (ev) {
        box.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });

    var el = {
        play: box.querySelector('#oa-play'), stop: box.querySelector('#oa-stop'),
        time: box.querySelector('#oa-time'), slider: box.querySelector('#oa-slider'),
        info: box.querySelector('#oa-info'), fps: box.querySelector('#oa-fps'),
        smooth: box.querySelector('#oa-smooth'), loop: box.querySelector('#oa-loop'),
        follow: box.querySelector('#oa-follow')
    };

    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function fmt(ms) {
        var d = new Date(ms);
        return pad(d.getUTCDate()) + '.' + pad(d.getUTCMonth() + 1) + '.' + d.getUTCFullYear() + ' ' +
               pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds()) + ' UTC';
    }

    function renderUI() {
        el.time.textContent = fmt(T0 + Math.round(state.pos * STEP));
        if (document.activeElement !== el.slider || state.playing) el.slider.value = state.pos;
        el.info.innerHTML = sats.map(function (s) {
            var d = s.data, i = s.idx || 0;
            return '<span class="oa-sat"><i style="background:' + d.color + '"></i><b>' + d.id + '</b> ' +
                   d.alt[i].toFixed(0) + ' км · ' + d.vel[i].toFixed(2) + ' км/с · виток ' + d.orbit[i] + '</span>';
        }).join('');
        el.play.innerHTML = state.playing ? '&#10074;&#10074;' : '&#9654;';
    }

    // ---------- цикл анимации ----------
    var last = null;
    function tick(ts) {
        if (!state.playing) { last = null; return; }
        if (last !== null) {
            state.pos += (ts - last) / 1000 * state.fps;
            if (state.pos >= LAST) {
                if (state.loop) { state.pos = 0; }
                else { state.pos = LAST; state.playing = false; }
            }
            update();
        }
        last = ts;
        if (state.playing) requestAnimationFrame(tick);
    }

    function play() {
        if (state.pos >= LAST) state.pos = 0;
        state.playing = true; last = null;
        requestAnimationFrame(tick);
        renderUI();
    }
    function pause() { state.playing = false; renderUI(); }

    el.play.onclick = function () { state.playing ? pause() : play(); };
    el.stop.onclick = function () { pause(); state.pos = 0; update(); };
    el.slider.oninput = function () { state.pos = parseFloat(el.slider.value); update(); };
    el.fps.onchange = function () { state.fps = parseFloat(el.fps.value); };
    el.smooth.onchange = function () { state.smooth = el.smooth.checked; update(); };
    el.loop.onchange = function () { state.loop = el.loop.checked; };
    el.follow.onchange = function () { state.follow = el.follow.value; update(); };

    // управление с клавиатуры: пробел — старт/пауза (если фокус не в поле ввода)
    document.addEventListener('keydown', function (e) {
        var tag = (e.target.tagName || '').toLowerCase();
        if (e.code === 'Space' && tag !== 'input' && tag !== 'select' && tag !== 'button') {
            e.preventDefault(); state.playing ? pause() : play();
        }
    });

    // панель и слой связаны: выключили слой анимации — панель скрывается и анимация встаёт
    animGroup.on('change:visible', function () {
        var v = animGroup.getVisible();
        box.style.display = v ? '' : 'none';
        if (!v) pause();
    });

    update();

    // для отладки / внешнего управления
    window.orbitAnimation = { play: play, pause: pause, state: state, update: update };
})();
