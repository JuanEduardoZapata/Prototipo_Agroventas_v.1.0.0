/*!
 * Agroventas guided tour — vanilla JS, offline, no external libs.
 * Persists current step across files via localStorage.
 */
(function(){
  'use strict';

  var STORAGE_STEP = 'agroventas_tour_step';
  var STORAGE_DONE = 'agroventas_tour_completed';

  var TOUR_STEPS = [
    // ── Vista General (0–3) ──
    { page:'Vista general.html', elementId:null, side:'center',
      badge:'Bienvenido', title:'👋 PRESENTACIÓN AGROVENTAS',
      body:'Este tour muestra las 4 vistas principales del sistema: Vista General, Nueva Pedido, Despacho y Auditoría. Prototivo V.1.0.0' },
    { page:'Vista general.html', elementId:'tour-metricas', side:'bottom',
      badge:'Vista General', title:'📊 Métricas del día',
      body:'Aquí se ve el pulso operativo en tiempo real: cuántos pedidos se crearon hoy, cuántos están en pasarela esperando ser procesados por Oceanic, cuántos están bloqueados por falta de stock y cuántos se entregaron esta semana. (Se pueden agregar + metricas)' },
    { page:'Vista general.html', elementId:'tour-tabla-pedidos', side:'top',
      badge:'Vista General', title:'📋 Tabla de pedidos',
      body:'Todos los pedidos del sistema en una vista densa. Cada fila muestra el vendedor, las fechas clave, el cliente, el destino y el estado actual. Se puede filtrar por estado, grupo de producto o vendedor y exportar a CSV.' },
    { page:'Vista general.html', elementId:'tour-estados-badge', side:'left',
      badge:'Vista General', title:'🏷️ Estados del pedido',
      body:'Cada pedido tiene un estado que refleja exactamente en qué punto del flujo está: desde Requiere validación hasta Entregado. Los badges en naranja o rojo indican situaciones que requieren atención.' },

    // ── Nueva Orden (4–8) ──
    { page:'Pedido.html', elementId:'tour-cliente-selector', side:'bottom',
      badge:'Nueva Orden', title:'🔍 Selección de cliente',
      body:'El vendedor busca el cliente por nombre o NIT. Los clientes son compartidos entre todos los vendedores. Al seleccionar un cliente, el sistema carga sus destinos disponibles y sus demas datos. Tambien esta el selector de fecha' },
    { page:'Pedido.html', elementId:'tour-tabla-productos', side:'top',
      badge:'Nueva Orden', title:'📦 Productos del pedido',
      body:'El vendedor agrega productos buscando por nombre o grupo. Para cada ítem el sistema muestra el stock proyectado disponible, el precio base actual y el precio con oferta si existe alguna activa. Las cantidades se editan directamente en la tabla.' },
    { page:'Pedido.html', elementId:'tour-alerta-precio', side:'right',
      badge:'Nueva Orden', title:'⚠️ Precio especial',
      body:'Cuando un vendedor ingresa un precio por debajo del precio base sin una oferta activa que lo justifique, el sistema lo marca como "Precio especial". El pedido no se bloquea — simplemente entra a una cola de validación donde facturación aprueba o rechaza el ajuste.' },
    { page:'Pedido.html', elementId:'tour-alerta-stock', side:'right',
      badge:'Nueva Orden', title:'🔴 Sin stock — cola FIFO',
      body:'Si el stock proyectado no alcanza para cubrir la cantidad pedida, el sistema lo señala pero no bloquea la creación del pedido. El ítem entra a una cola FIFO: cuando llegue inventario suficiente, el sistema factura automáticamente en orden de llegada.' },
    { page:'Pedido.html', elementId:'tour-panel-resumen', side:'top',
      badge:'Nueva Orden', title:'🧾 Panel de resumen',
      body:'El sistema consolida todo en tiempo real: subtotal, IVA, descuento por contado y total. También resalta las alertas activas del pedido — validación de precio, stock insuficiente u oferta aplicada — para que el vendedor tenga contexto completo antes de confirmar.' },

    // ── Despacho (9–12) ──
    { page:'Despacho.html', elementId:'tour-mapa-ruta', side:'right',
      badge:'Despacho', title:'🗺️ Mapa de pedidos pendientes',
      body:'El despachador ve todos los pedidos procesados por Oceanic agrupados geográficamente en el mapa. Los colores indican urgencia: verde si el pedido es reciente, ámbar si lleva varios días esperando, rojo si ya venció la fecha solicitada. El despachador decide comopreparar los cargues y sus despachos.' },
    { page:'Despacho.html', elementId:'tour-panel-pedidos', side:'left',
      badge:'Despacho', title:'📋 Pedidos listos para despachar',
      body:'El panel lateral lista todos los pedidos disponibles con su urgencia, cliente, destino y valor. El despachador los selecciona para construir la ruta del camión — puede agregar, quitar y asignar pedidos en cargues y dejar los programados.' },
    { page:'Despacho.html', elementId:'tour-tabla-carga', side:'top',
      badge:'Despacho', title:'🚛 Pedidos en esta carga',
      body:'Una vez armada la ruta, la tabla muestra todos los pedidos que viajan en ese camión con su stop, cliente, destino, productos y consecutivo de factura en Oceanic. Cuando el camión regresa, el despachador usa el botón "Registrar retorno" para confirmar las entregas de forma masiva.' },
    { page:'Despacho.html', elementId:'tour-registrar-retorno', side:'top',
      badge:'Despacho', title:'✅ Registrar retorno del camión',
      body:'Al regresar el vehículo, el despachador confirma todas las entregas en un solo paso. El sistema muestra todos los pedidos del cargue marcados como entregados por defecto — solo hay que desmarcar los que no pudieron entregarse. Los desmarcados vuelven automáticamente al pool de pedidos pendientes.' },

    // ── Auditoría (13–15) ──
    { page:'Auditoria.html', elementId:'tour-tabla-movimientos', side:'top',
      badge:'Auditoría', title:'📒 Logs de inventario',
      body:'Cada movimiento de inventario confirmado queda registrado aquí de forma permanente: entradas de proveedores, salidas por pedidos facturados, anulaciones y ajustes detectados en el XLS. Este historial es read-only — ningún registro puede modificarse ni eliminarse y solo lo pueden ver usuarios con permiso especial.' },
    { page:'Auditoria.html', elementId:'tour-discrepancias', side:'left',
      badge:'Auditoría', title:'⚠️ Discrepancias XLS',
      body:'Semanalmente se importa un XLS de Oceanic para detectar movimientos que no pasaron por Agroventas. El sistema no corrige automáticamente — muestra las diferencias y el administrador decide caso por caso. Esta regla de negocio garantiza que Agroventas sea la fuente de verdad operativa de todo el inventario.' },
    { page:'Auditoria.html', elementId:null, side:'center',
      badge:'¡Listo!', title:'🎉 Tour completado',
      body:'Estos son los 4 módulos principales de Agroventas. El sistema está diseñado para que cada rol — vendedor, facturación, despacho y administrador — tenga exactamente la información y las acciones que necesita, sin ruido adicional.' }
  ];

  var STYLE = [
    '#tour-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,0.55);pointer-events:none;transition:opacity 0.25s ease;display:none;}',
    '#tour-highlight{position:fixed;z-index:9001;box-shadow:0 0 0 4px #3b82f6,0 0 0 9999px rgba(0,0,0,0.55);border-radius:6px;pointer-events:none;transition:all 0.3s ease;display:none;}',
    '#tour-tooltip{position:fixed;z-index:9002;background:#1e2533;color:#f1f5f9;border-radius:10px;padding:20px 22px;width:320px;box-shadow:0 8px 32px rgba(0,0,0,0.4);font-family:inherit;transition:left .25s ease,top .25s ease;display:none;}',
    '#tour-tooltip .tour-badge{display:inline-block;font-size:11px;font-weight:600;background:#3b82f6;color:#fff;border-radius:20px;padding:2px 10px;margin-bottom:10px;letter-spacing:0.04em;}',
    '#tour-tooltip .tour-title{font-size:15px;font-weight:700;margin-bottom:6px;color:#fff;}',
    '#tour-tooltip .tour-body{font-size:13px;line-height:1.6;color:#94a3b8;}',
    '#tour-tooltip .tour-progress-bar{height:3px;background:#1e3a5f;border-radius:2px;margin-top:14px;width:100%;overflow:hidden;}',
    '#tour-tooltip .tour-progress-fill{height:100%;background:#3b82f6;border-radius:2px;transition:width 0.3s ease;}',
    '#tour-tooltip .tour-footer{display:flex;align-items:center;justify-content:space-between;margin-top:14px;padding-top:14px;border-top:1px solid rgba(255,255,255,0.08);}',
    '#tour-tooltip .tour-progress{font-size:12px;color:#64748b;}',
    '#tour-tooltip .tour-actions{display:flex;gap:8px;align-items:center;}',
    '.tour-btn{padding:7px 14px;border-radius:6px;font-size:13px;font-weight:500;cursor:pointer;border:none;font-family:inherit;}',
    '.tour-btn-primary{background:#3b82f6;color:#fff;}',
    '.tour-btn-primary:hover{background:#2563eb;}',
    '.tour-btn-ghost{background:transparent;color:#94a3b8;border:1px solid rgba(255,255,255,0.12);}',
    '.tour-btn-ghost:hover{background:rgba(255,255,255,0.06);color:#cbd5e1;}',
    '.tour-skip{font-size:11px;color:#475569;cursor:pointer;background:none;border:none;text-decoration:underline;font-family:inherit;}',
    '.tour-skip:hover{color:#64748b;}',
    '#tour-start-btn{position:fixed;bottom:24px;right:24px;z-index:8999;background:#3b82f6;color:#fff;border:none;border-radius:24px;padding:10px 20px;font-size:13px;font-weight:600;cursor:pointer;box-shadow:0 4px 16px rgba(59,130,246,0.4);display:flex;align-items:center;gap:8px;font-family:inherit;}',
    '#tour-start-btn:hover{background:#2563eb;}'
  ].join('\n');

  function injectStyles(){
    if (document.getElementById('tour-styles')) return;
    var s = document.createElement('style');
    s.id = 'tour-styles';
    s.textContent = STYLE;
    document.head.appendChild(s);
  }

  function getCurrentPage(){
    try {
      var p = decodeURIComponent(window.location.pathname || '');
      var name = p.split('/').pop() || '';
      // also try search/hash for safety
      if (!name) name = decodeURIComponent(window.location.href).split('/').pop().split('?')[0].split('#')[0];
      return name;
    } catch(e){
      return (window.location.pathname.split('/').pop() || '');
    }
  }

  function ensureNodes(){
    var overlay = document.getElementById('tour-overlay');
    if (!overlay){ overlay = document.createElement('div'); overlay.id = 'tour-overlay'; document.body.appendChild(overlay); }
    var hl = document.getElementById('tour-highlight');
    if (!hl){ hl = document.createElement('div'); hl.id = 'tour-highlight'; document.body.appendChild(hl); }
    var tt = document.getElementById('tour-tooltip');
    if (!tt){ tt = document.createElement('div'); tt.id = 'tour-tooltip'; document.body.appendChild(tt); }
    return { overlay: overlay, highlight: hl, tooltip: tt };
  }

  function clamp(val, lo, hi){ return Math.max(lo, Math.min(hi, val)); }

  function positionTooltip(tooltip, rect, side){
    var tw = tooltip.offsetWidth || 320;
    var th = tooltip.offsetHeight || 180;
    var vw = window.innerWidth, vh = window.innerHeight;
    var margin = 16;
    var left, top;
    if (side === 'center' || !rect){
      left = (vw - tw) / 2;
      top  = (vh - th) / 2;
    } else if (side === 'right'){
      left = rect.right + margin;
      top  = rect.top;
    } else if (side === 'left'){
      left = rect.left - tw - margin;
      top  = rect.top;
    } else if (side === 'top'){
      left = rect.left;
      top  = rect.top - th - margin;
    } else { // bottom (default)
      left = rect.left;
      top  = rect.bottom + margin;
    }
    left = clamp(left, margin, vw - tw - margin);
    top  = clamp(top,  margin, vh - th - margin);
    tooltip.style.left = left + 'px';
    tooltip.style.top  = top  + 'px';
  }

  function showStep(idx){
    if (idx < 0) idx = 0;
    if (idx >= TOUR_STEPS.length){ endTour(); return; }
    var step = TOUR_STEPS[idx];
    try { localStorage.setItem(STORAGE_STEP, String(idx)); } catch(e){}
    if (step.page && step.page !== getCurrentPage()){
      // Navigate; the new page's tour.js will resume from STORAGE_STEP
      window.location.href = encodeURI(step.page);
      return;
    }
    injectStyles();
    var nodes = ensureNodes();
    var overlay = nodes.overlay, highlight = nodes.highlight, tooltip = nodes.tooltip;
    overlay.style.display = 'block';
    overlay.style.opacity = '1';
    var sb = document.getElementById('tour-start-btn');
    if (sb) sb.style.display = 'none';

    var rect = null;
    if (step.elementId){
      var el = document.querySelector('[data-tour="'+step.elementId+'"]');
      if (el){
        // Gentle, manual scroll using closest scrollable ancestor —
        // does NOT use scrollIntoView.
        try {
          var r0 = el.getBoundingClientRect();
          if (r0.top < 60 || r0.bottom > window.innerHeight - 60){
            var ancestor = el.parentElement;
            while (ancestor && ancestor !== document.body){
              var cs = getComputedStyle(ancestor);
              if (/auto|scroll/.test(cs.overflowY) && ancestor.scrollHeight > ancestor.clientHeight){
                var ar = ancestor.getBoundingClientRect();
                var delta = r0.top - ar.top - ar.height/2 + el.offsetHeight/2;
                ancestor.scrollTop += delta;
                break;
              }
              ancestor = ancestor.parentElement;
            }
          }
        } catch(e){}
        rect = el.getBoundingClientRect();
        var pad = 6;
        highlight.style.display = 'block';
        highlight.style.left = (rect.left - pad) + 'px';
        highlight.style.top  = (rect.top  - pad) + 'px';
        highlight.style.width  = (rect.width  + pad*2) + 'px';
        highlight.style.height = (rect.height + pad*2) + 'px';
      } else {
        highlight.style.display = 'none';
      }
    } else {
      highlight.style.display = 'none';
    }

    var n = TOUR_STEPS.length;
    var num = idx + 1;
    var pct = Math.round((num / n) * 100);
    var isLast = idx === n - 1;
    var prevBtn = idx > 0
      ? '<button type="button" class="tour-btn tour-btn-ghost" data-tour-prev>Atrás</button>'
      : '<button type="button" class="tour-skip" data-tour-skip>Saltar tour</button>';
    var nextLabel = isLast ? 'Finalizar' : 'Siguiente →';

    tooltip.innerHTML =
      '<span class="tour-badge">'+step.badge+'</span>' +
      '<div class="tour-title">'+step.title+'</div>' +
      '<div class="tour-body">'+step.body+'</div>' +
      '<div class="tour-progress-bar"><div class="tour-progress-fill" style="width:'+pct+'%"></div></div>' +
      '<div class="tour-footer">' +
        '<div class="tour-progress">Paso '+num+' de '+n+'</div>' +
        '<div class="tour-actions">' +
          prevBtn +
          '<button type="button" class="tour-btn tour-btn-primary" data-tour-next>'+nextLabel+'</button>' +
        '</div>' +
      '</div>';
    tooltip.style.display = 'block';

    // Position after content has dimensions
    requestAnimationFrame(function(){ positionTooltip(tooltip, rect, step.side); });

    var nextBtn = tooltip.querySelector('[data-tour-next]');
    var prevBtnEl = tooltip.querySelector('[data-tour-prev]');
    var skipBtn = tooltip.querySelector('[data-tour-skip]');
    if (nextBtn) nextBtn.addEventListener('click', function(){
      if (isLast) endTour(); else showStep(idx + 1);
    });
    if (prevBtnEl) prevBtnEl.addEventListener('click', function(){
      showStep(idx - 1);
    });
    if (skipBtn) skipBtn.addEventListener('click', endTour);
  }

  function endTour(){
    var overlay = document.getElementById('tour-overlay');
    var hl = document.getElementById('tour-highlight');
    var tt = document.getElementById('tour-tooltip');
    if (overlay) overlay.style.display = 'none';
    if (hl) hl.style.display = 'none';
    if (tt) tt.style.display = 'none';
    try {
      localStorage.setItem(STORAGE_DONE, 'true');
      localStorage.removeItem(STORAGE_STEP);
    } catch(e){}
    var sb = document.getElementById('tour-start-btn') || createStartBtn();
    sb.innerHTML = '↩ Repetir tour';
    sb.style.display = 'flex';
  }

  function createStartBtn(){
    var sb = document.getElementById('tour-start-btn');
    if (sb) return sb;
    sb = document.createElement('button');
    sb.id = 'tour-start-btn';
    sb.type = 'button';
    sb.innerHTML = '▶ Iniciar tour';
    sb.addEventListener('click', function(){
      try { localStorage.removeItem(STORAGE_STEP); } catch(e){}
      showStep(0);
    });
    document.body.appendChild(sb);
    return sb;
  }

  function initTour(){
    injectStyles();
    createStartBtn();
    var savedStr = null, savedI = null;
    try { savedStr = localStorage.getItem(STORAGE_STEP); } catch(e){}
    if (savedStr !== null){
      savedI = parseInt(savedStr, 10);
      if (!isNaN(savedI) && savedI >= 0 && savedI < TOUR_STEPS.length){
        // Resume — wait a tick so target elements are laid out
        setTimeout(function(){ showStep(savedI); }, 150);
        return;
      }
    }
    var done = false;
    try { done = localStorage.getItem(STORAGE_DONE) === 'true'; } catch(e){}
    var sb = document.getElementById('tour-start-btn');
    if (sb) sb.innerHTML = done ? '↩ Repetir tour' : '▶ Iniciar tour';
  }

  // Keyboard support — only when tooltip is visible
  document.addEventListener('keydown', function(e){
    var tt = document.getElementById('tour-tooltip');
    if (!tt || tt.style.display === 'none' || tt.style.display === '') return;
    var saved = parseInt(localStorage.getItem(STORAGE_STEP) || '-1', 10);
    if (saved < 0) return;
    if (e.key === 'ArrowRight' || e.key === ' '){
      e.preventDefault();
      if (saved === TOUR_STEPS.length - 1) endTour(); else showStep(saved + 1);
    } else if (e.key === 'ArrowLeft'){
      e.preventDefault();
      if (saved > 0) showStep(saved - 1);
    } else if (e.key === 'Escape'){
      e.preventDefault();
      endTour();
    }
  });

  // Reposition on resize/scroll
  function reflow(){
    var saved = parseInt(localStorage.getItem(STORAGE_STEP) || '-1', 10);
    if (saved < 0) return;
    var tt = document.getElementById('tour-tooltip');
    if (!tt || tt.style.display === 'none' || tt.style.display === '') return;
    showStep(saved);
  }
  window.addEventListener('resize', reflow);
  window.addEventListener('scroll', reflow, { passive: true });

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', initTour);
  } else {
    initTour();
  }
})();
