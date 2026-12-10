/* Desempenho 3D: perfil de hardware, monitor adaptativo de quadros, visibilidade e movimento reduzido. */
(function (root) {
  'use strict';

  var PADRAO_MOVEL = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i;

  function obterWindow() {
    return typeof window !== 'undefined' ? window : null;
  }

  function obterNavigator(win) {
    if (win && win.navigator) return win.navigator;
    return typeof navigator !== 'undefined' ? navigator : null;
  }

  function obterDocument(win) {
    if (win && win.document) return win.document;
    return typeof document !== 'undefined' ? document : null;
  }

  function testarMedia(query) {
    try {
      var win = obterWindow();
      if (win && typeof win.matchMedia === 'function') {
        var r = win.matchMedia(query);
        return !!(r && r.matches);
      }
      if (typeof matchMedia === 'function') {
        var r2 = matchMedia(query);
        return !!(r2 && r2.matches);
      }
      return false;
    } catch (e) {
      return false;
    }
  }

  function perfil() {
    var win = obterWindow();
    var nav = obterNavigator(win);

    var ua = nav && typeof nav.userAgent === 'string' ? nav.userAgent : '';
    var toque = !!(nav && typeof nav.maxTouchPoints === 'number' && nav.maxTouchPoints > 0);
    var ponteiroGrosseiro = testarMedia('(pointer: coarse)');
    var celular = !!(PADRAO_MOVEL.test(ua) || toque || ponteiroGrosseiro);

    var nucleos = nav && typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : null;
    var memoria = nav && typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null;
    var poucosNucleos = nucleos !== null && Number.isFinite(nucleos) && nucleos > 0 && nucleos <= 4;
    var poucaMemoria = memoria !== null && Number.isFinite(memoria) && memoria > 0 && memoria <= 4;
    var fraco = poucosNucleos || poucaMemoria;

    var dprBruto = win && typeof win.devicePixelRatio === 'number' && Number.isFinite(win.devicePixelRatio) && win.devicePixelRatio > 0
      ? win.devicePixelRatio
      : 1;
    var limite = fraco ? 1 : (celular ? 1.5 : 2);
    var pixelRatio = Math.min(dprBruto, limite);

    return {
      celular: celular,
      fraco: fraco,
      pixelRatio: pixelRatio
    };
  }

  function monitor(opcoes) {
    var cfg = opcoes || {};
    var aoFicarLento = typeof cfg.aoFicarLento === 'function' ? cfg.aoFicarLento : null;
    var aoRecuperar = typeof cfg.aoRecuperar === 'function' ? cfg.aoRecuperar : null;

    var TAMANHO_JANELA = 12;
    var LIMITE_LENTO_MS = 20;
    var LIMITE_RAPIDO_MS = 14;
    var DURACAO_LENTO_MS = 2000;
    var DURACAO_RAPIDO_MS = 5000;
    var MAX_QUADRO_MS = 500;

    var janela = typeof Float64Array === 'function'
      ? new Float64Array(TAMANHO_JANELA)
      : new Array(TAMANHO_JANELA).fill(0);
    var indice = 0;
    var quantidade = 0;
    var soma = 0;
    var lento = false;
    var tempoLento = 0;
    var tempoRapido = 0;

    function quadro(ms) {
      if (typeof ms !== 'number' || !Number.isFinite(ms) || ms <= 0) return;
      var dt = ms > MAX_QUADRO_MS ? MAX_QUADRO_MS : ms;

      if (quantidade < TAMANHO_JANELA) {
        janela[indice] = dt;
        soma += dt;
        quantidade += 1;
      } else {
        soma -= janela[indice];
        janela[indice] = dt;
        soma += dt;
      }
      indice += 1;
      if (indice >= TAMANHO_JANELA) indice = 0;

      var media = soma / quantidade;

      if (!lento) {
        if (media > LIMITE_LENTO_MS) {
          tempoLento += dt;
          if (tempoLento >= DURACAO_LENTO_MS) {
            lento = true;
            tempoLento = 0;
            tempoRapido = 0;
            if (aoFicarLento) aoFicarLento();
          }
        } else {
          tempoLento = 0;
        }
      } else {
        if (media < LIMITE_RAPIDO_MS) {
          tempoRapido += dt;
          if (tempoRapido >= DURACAO_RAPIDO_MS) {
            lento = false;
            tempoRapido = 0;
            tempoLento = 0;
            if (aoRecuperar) aoRecuperar();
          }
        } else {
          tempoRapido = 0;
        }
      }
    }

    function reset() {
      indice = 0;
      quantidade = 0;
      soma = 0;
      lento = false;
      tempoLento = 0;
      tempoRapido = 0;
      for (var i = 0; i < TAMANHO_JANELA; i++) {
        janela[i] = 0;
      }
    }

    return {
      quadro: quadro,
      reset: reset
    };
  }

  function vigiarVisibilidade(elemento, aoMudar) {
    var callback = typeof aoMudar === 'function' ? aoMudar : null;
    if (!callback) {
      return { parar: function () {} };
    }

    var win = obterWindow();
    var doc = obterDocument(win);
    var IO = (win && typeof win.IntersectionObserver === 'function')
      ? win.IntersectionObserver
      : (typeof IntersectionObserver === 'function' ? IntersectionObserver : null);

    function lerAbaVisivel() {
      if (!doc) return true;
      if (typeof doc.hidden === 'boolean') return !doc.hidden;
      if (typeof doc.visibilityState === 'string') return doc.visibilityState !== 'hidden';
      return true;
    }

    var ativo = true;
    var naTela = true;
    var abaVisivel = lerAbaVisivel();
    var ultimoVisivel = naTela && abaVisivel;
    var observador = null;

    function atualizar() {
      if (!ativo) return;
      var visivel = naTela && abaVisivel;
      if (visivel !== ultimoVisivel) {
        ultimoVisivel = visivel;
        callback(visivel);
      }
    }

    function aoMudarAba() {
      abaVisivel = lerAbaVisivel();
      atualizar();
    }

    if (IO && elemento) {
      try {
        observador = new IO(function (entradas) {
          if (!ativo || !entradas || !entradas.length) return;
          var ultima = entradas[entradas.length - 1];
          if (ultima && typeof ultima.isIntersecting === 'boolean') {
            naTela = ultima.isIntersecting;
            atualizar();
          }
        });
        observador.observe(elemento);
      } catch (e) {
        observador = null;
        naTela = true;
      }
    }

    if (doc && typeof doc.addEventListener === 'function') {
      doc.addEventListener('visibilitychange', aoMudarAba);
    }

    return {
      parar: function () {
        if (!ativo) return;
        ativo = false;
        if (observador && typeof observador.disconnect === 'function') {
          try { observador.disconnect(); } catch (e) {}
        }
        observador = null;
        if (doc && typeof doc.removeEventListener === 'function') {
          try { doc.removeEventListener('visibilitychange', aoMudarAba); } catch (e) {}
        }
      }
    };
  }

  function movimentoReduzido() {
    return testarMedia('(prefers-reduced-motion: reduce)');
  }

  root.ExatasDesempenho3D = {
    perfil: perfil,
    monitor: monitor,
    vigiarVisibilidade: vigiarVisibilidade,
    movimentoReduzido: movimentoReduzido
  };
})(typeof window !== 'undefined' ? window : globalThis);
