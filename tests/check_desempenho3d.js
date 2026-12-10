/* Testa window.ExatasDesempenho3D em Node vm: perfil, monitor (histerese/reset), visibilidade e movimentoReduzido. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const SOURCE = fs.readFileSync(path.join(ROOT, 'src', 'lab_scene_desempenho3d.js'), 'utf8');

function carregarModulo(env = {}) {
  const ctx = {
    Number,
    Math,
    Float64Array,
    Array,
    Boolean,
    String,
    RegExp,
    Error,
    window: env.window !== undefined ? env.window : {}
  };
  if (env.navigator !== undefined) ctx.navigator = env.navigator;
  if (env.document !== undefined) ctx.document = env.document;
  if (env.IntersectionObserver !== undefined) ctx.IntersectionObserver = env.IntersectionObserver;
  if (env.matchMedia !== undefined) ctx.matchMedia = env.matchMedia;
  vm.createContext(ctx);
  vm.runInContext(SOURCE, ctx, { filename: 'src/lab_scene_desempenho3d.js' });
  return { ctx, api: ctx.window ? ctx.window.ExatasDesempenho3D : ctx.ExatasDesempenho3D };
}

function plain(obj) {
  return { ...obj };
}

function testarPerfil() {
  // 1. Desktop forte (DPR 3 -> limitado a 2)
  {
    const { api } = carregarModulo({
      window: {
        devicePixelRatio: 3,
        navigator: {
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0',
          maxTouchPoints: 0,
          hardwareConcurrency: 8,
          deviceMemory: 16
        },
        matchMedia: () => ({ matches: false })
      }
    });
    assert.deepEqual(plain(api.perfil()), { celular: false, fraco: false, pixelRatio: 2 });
  }

  // 2. Desktop forte com DPR 1
  {
    const { api } = carregarModulo({
      window: {
        devicePixelRatio: 1,
        navigator: {
          userAgent: 'Mozilla/5.0 (X11; Linux x86_64)',
          maxTouchPoints: 0,
          hardwareConcurrency: 12,
          deviceMemory: 32
        },
        matchMedia: () => ({ matches: false })
      }
    });
    assert.deepEqual(plain(api.perfil()), { celular: false, fraco: false, pixelRatio: 1 });
  }

  // 3. Celular bom (via UA, DPR 3 -> limitado a 1.5)
  {
    const { api } = carregarModulo({
      window: {
        devicePixelRatio: 3,
        navigator: {
          userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
          maxTouchPoints: 5,
          hardwareConcurrency: 6,
          deviceMemory: 6
        },
        matchMedia: (q) => ({ matches: q === '(pointer: coarse)' })
      }
    });
    assert.deepEqual(plain(api.perfil()), { celular: true, fraco: false, pixelRatio: 1.5 });
  }

  // 4. Celular/toque via maxTouchPoints e via matchMedia pointer: coarse
  {
    const { api } = carregarModulo({
      window: {
        devicePixelRatio: 1.25,
        navigator: {
          userAgent: 'Mozilla/5.0 (Windows NT 10.0)',
          maxTouchPoints: 5,
          hardwareConcurrency: 8,
          deviceMemory: 8
        },
        matchMedia: () => ({ matches: false })
      }
    });
    assert.deepEqual(plain(api.perfil()), { celular: true, fraco: false, pixelRatio: 1.25 });

    const { api: apiCoarse } = carregarModulo({
      window: {
        devicePixelRatio: 2,
        navigator: {
          userAgent: 'CustomBrowser/1.0',
          maxTouchPoints: 0,
          hardwareConcurrency: 8,
          deviceMemory: 8
        },
        matchMedia: (q) => ({ matches: q === '(pointer: coarse)' })
      }
    });
    assert.deepEqual(plain(apiCoarse.perfil()), { celular: true, fraco: false, pixelRatio: 1.5 });
  }

  // 5. Dispositivo fraco (poucos núcleos ou pouca memória -> DPR limitado a 1)
  {
    const { api: poucosNucleos } = carregarModulo({
      window: {
        devicePixelRatio: 2,
        navigator: {
          userAgent: 'Mozilla/5.0 (Windows NT 10.0)',
          maxTouchPoints: 0,
          hardwareConcurrency: 4,
          deviceMemory: 8
        },
        matchMedia: () => ({ matches: false })
      }
    });
    assert.deepEqual(plain(poucosNucleos.perfil()), { celular: false, fraco: true, pixelRatio: 1 });

    const { api: poucaMemoria } = carregarModulo({
      window: {
        devicePixelRatio: 3,
        navigator: {
          userAgent: 'Mozilla/5.0 (Linux; Android 13)',
          maxTouchPoints: 5,
          hardwareConcurrency: 8,
          deviceMemory: 4
        },
        matchMedia: () => ({ matches: true })
      }
    });
    assert.deepEqual(plain(poucaMemoria.perfil()), { celular: true, fraco: true, pixelRatio: 1 });
  }

  // 6. Ausência de APIs do navegador
  {
    const { api } = carregarModulo({ window: {} });
    assert.deepEqual(plain(api.perfil()), { celular: false, fraco: false, pixelRatio: 1 });

    const { api: semWindow } = carregarModulo({ window: undefined });
    assert.deepEqual(plain(semWindow.perfil()), { celular: false, fraco: false, pixelRatio: 1 });
  }
}

function testarMonitor() {
  const { api } = carregarModulo();
  let lentos = 0;
  let recuperacoes = 0;
  const mon = api.monitor({
    aoFicarLento: () => { lentos += 1; },
    aoRecuperar: () => { recuperacoes += 1; }
  });

  // Quadros normais (16 ms por 3 s) não disparam nada
  for (let i = 0; i < 188; i++) mon.quadro(16);
  assert.equal(lentos, 0);
  assert.equal(recuperacoes, 0);

  // Outlier isolado de pausa de aba não dispara aoFicarLento
  mon.quadro(5000);
  for (let i = 0; i < 20; i++) mon.quadro(12);
  assert.equal(lentos, 0);

  // Valores inválidos são ignorados
  mon.quadro(-10);
  mon.quadro(0);
  mon.quadro(NaN);
  mon.quadro(Infinity);
  mon.quadro('25');
  assert.equal(lentos, 0);

  // Quadros lentos (25 ms): por ~1.5 s ainda não deve disparar
  for (let i = 0; i < 60; i++) mon.quadro(25); // 1500 ms
  assert.equal(lentos, 0);

  // Mais quadros lentos até completar >= 2 s acima de ~20 ms
  for (let i = 0; i < 40; i++) mon.quadro(25); // +1000 ms
  assert.equal(lentos, 1, 'deve chamar aoFicarLento uma vez após >= 2s acima de ~20ms');
  assert.equal(recuperacoes, 0);

  // Continuar lento não dispara aoFicarLento novamente
  for (let i = 0; i < 120; i++) mon.quadro(25);
  assert.equal(lentos, 1);

  // Histerese: faixa intermediária (~16 ms por 8 s) não recupera
  for (let i = 0; i < 500; i++) mon.quadro(16);
  assert.equal(recuperacoes, 0, 'faixa intermediária não deve disparar aoRecuperar');

  // Quadros rápidos (10 ms) por 3 s (< 5 s) ainda não recupera
  for (let i = 0; i < 300; i++) mon.quadro(10); // 3000 ms
  assert.equal(recuperacoes, 0, 'não deve recuperar antes de ~5s');

  // Mais quadros rápidos (10 ms) até passar de 5 s abaixo de ~14 ms
  for (let i = 0; i < 250; i++) mon.quadro(10); // +2500 ms
  assert.equal(recuperacoes, 1, 'deve chamar aoRecuperar uma vez após >= 5s abaixo de ~14ms');

  // Continuar rápido não dispara aoRecuperar novamente
  for (let i = 0; i < 600; i++) mon.quadro(10);
  assert.equal(recuperacoes, 1);

  // Teste de reset(): acumula 1.8 s lento, reseta, e garante que precisa de 2 s completos depois
  for (let i = 0; i < 72; i++) mon.quadro(25); // 1800 ms
  assert.equal(lentos, 1);
  mon.reset();
  for (let i = 0; i < 20; i++) mon.quadro(25); // 500 ms (se não tivesse resetado, já teria passado de 2000 ms)
  assert.equal(lentos, 1, 'reset() deve zerar acumulador de lentidão');
  for (let i = 0; i < 70; i++) mon.quadro(25); // +1750 ms -> 2250 ms após reset
  assert.equal(lentos, 2, 'após reset(), novo ciclo lento de >= 2s deve disparar novamente');

  // Reset quando já estava lento volta ao estado inicial
  mon.reset();
  for (let i = 0; i < 600; i++) mon.quadro(10);
  assert.equal(recuperacoes, 1, 'após reset(), estado volta a não-lento e não chama aoRecuperar');
}

function testarVigiarVisibilidade() {
  // 1. Com IntersectionObserver + visibilitychange
  {
    let ioCallback = null;
    let observado = null;
    let desconectado = false;
    const listeners = {};
    const doc = {
      hidden: false,
      addEventListener(ev, fn) {
        listeners[ev] = listeners[ev] || [];
        listeners[ev].push(fn);
      },
      removeEventListener(ev, fn) {
        if (!listeners[ev]) return;
        listeners[ev] = listeners[ev].filter((f) => f !== fn);
      }
    };
    function MockIO(cb) {
      ioCallback = cb;
      return {
        observe(el) { observado = el; },
        disconnect() { desconectado = true; }
      };
    }

    const { api } = carregarModulo({
      window: {
        document: doc,
        IntersectionObserver: MockIO
      }
    });

    const elemento = { id: 'palco' };
    const eventos = [];
    const vigia = api.vigiarVisibilidade(elemento, (v) => eventos.push(v));

    assert.equal(observado, elemento);
    assert.equal(listeners.visibilitychange.length, 1);

    // Sai da tela
    ioCallback([{ isIntersecting: false }]);
    assert.deepEqual(eventos, [false]);

    // Aba fica oculta enquanto fora da tela -> sem evento duplicado
    doc.hidden = true;
    listeners.visibilitychange.forEach((fn) => fn());
    assert.deepEqual(eventos, [false]);

    // Volta para a tela enquanto aba ainda está oculta -> continua invisível
    ioCallback([{ isIntersecting: true }]);
    assert.deepEqual(eventos, [false]);

    // Aba volta a ficar visível -> agora está visível
    doc.hidden = false;
    listeners.visibilitychange.forEach((fn) => fn());
    assert.deepEqual(eventos, [false, true]);

    // Aba oculta novamente -> false; aba visível -> true
    doc.hidden = true;
    listeners.visibilitychange.forEach((fn) => fn());
    doc.hidden = false;
    listeners.visibilitychange.forEach((fn) => fn());
    assert.deepEqual(eventos, [false, true, false, true]);

    // parar() desconecta IO e remove listener
    vigia.parar();
    assert.equal(desconectado, true);
    assert.equal(listeners.visibilitychange.length, 0);

    // Chamada tardia do IO após parar() é ignorada
    ioCallback([{ isIntersecting: false }]);
    assert.deepEqual(eventos, [false, true, false, true]);
  }

  // 2. Sem IntersectionObserver: considera visível na tela, mas respeita visibilitychange
  {
    const listeners = {};
    const doc = {
      hidden: false,
      addEventListener(ev, fn) {
        listeners[ev] = listeners[ev] || [];
        listeners[ev].push(fn);
      },
      removeEventListener(ev, fn) {
        if (!listeners[ev]) return;
        listeners[ev] = listeners[ev].filter((f) => f !== fn);
      }
    };
    const { api } = carregarModulo({
      window: { document: doc }
    });
    const eventos = [];
    const vigia = api.vigiarVisibilidade({ id: 'palco' }, (v) => eventos.push(v));
    assert.equal(listeners.visibilitychange.length, 1);

    doc.hidden = true;
    listeners.visibilitychange.forEach((fn) => fn());
    doc.hidden = false;
    listeners.visibilitychange.forEach((fn) => fn());
    assert.deepEqual(eventos, [false, true]);

    vigia.parar();
    assert.equal(listeners.visibilitychange.length, 0);
  }

  // 3. Sem IntersectionObserver e sem document
  {
    const { api } = carregarModulo({ window: {} });
    const vigia = api.vigiarVisibilidade(null, () => {});
    assert.equal(typeof vigia.parar, 'function');
    vigia.parar();
  }
}

function testarMovimentoReduzido() {
  {
    const { api } = carregarModulo({
      window: {
        matchMedia: (q) => ({ matches: q === '(prefers-reduced-motion: reduce)' })
      }
    });
    assert.equal(api.movimentoReduzido(), true);
  }

  {
    const { api } = carregarModulo({
      window: {
        matchMedia: () => ({ matches: false })
      }
    });
    assert.equal(api.movimentoReduzido(), false);
  }

  {
    const { api } = carregarModulo({ window: {} });
    assert.equal(api.movimentoReduzido(), false);
  }

  {
    const { api } = carregarModulo({
      window: {
        matchMedia: () => { throw new Error('falha'); }
      }
    });
    assert.equal(api.movimentoReduzido(), false);
  }
}

testarPerfil();
testarMonitor();
testarVigiarVisibilidade();
testarMovimentoReduzido();
console.log('check_desempenho3d: OK (perfil, monitor, vigiarVisibilidade, movimentoReduzido)');
