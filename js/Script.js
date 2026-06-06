const menuToggle = document.getElementById("menuToggle");
const navPrincipal = document.querySelector(".nav-principal");

menuToggle.addEventListener("click", function () {
  navPrincipal.classList.toggle("abierto");
});

navPrincipal.querySelectorAll("a").forEach(function (enlace) {
  enlace.addEventListener("click", function () {
    navPrincipal.classList.remove("abierto");
  });
});

function calcularSimulacion() {

  var reservaInicial    = parseFloat(document.getElementById("reservaInicial").value);
  var consumoDiario     = parseFloat(document.getElementById("consumoDiario").value);
  var reabastecimiento  = parseFloat(document.getElementById("reabastecimiento").value);
  var nivelCritico      = parseFloat(document.getElementById("nivelCritico").value);
  var consumoAlto       = parseFloat(document.getElementById("consumoAlto").value);

  var mensajeError = document.getElementById("mensajeError");

  if (isNaN(reservaInicial) || isNaN(consumoDiario) || isNaN(reabastecimiento) || isNaN(nivelCritico)) {
    mensajeError.textContent = "⚠ Por favor, completa todos los campos obligatorios antes de calcular.";
    mensajeError.classList.remove("oculto");
    return;
  }

  if (reservaInicial < 0 || consumoDiario < 0 || reabastecimiento < 0 || nivelCritico < 0) {
    mensajeError.textContent = "⚠ Los valores no pueden ser negativos.";
    mensajeError.classList.remove("oculto");
    return;
  }

  if (reservaInicial <= nivelCritico) {
    mensajeError.textContent = "⚠ La reserva inicial debe ser mayor al nivel crítico.";
    mensajeError.classList.remove("oculto");
    return;
  }
  mensajeError.classList.add("oculto");

  var balanceNeto = reabastecimiento - consumoDiario; 
  var proyeccion  = [];  
  var reservaActual = reservaInicial;
  var diaLimite = 60;    

  for (var dia = 1; dia <= diaLimite; dia++) {

    var reservaAntesDel = reservaActual;

    var nuevaReserva = reservaActual + reabastecimiento - consumoDiario;

    var estado = determinarEstado(nuevaReserva, nivelCritico, reservaInicial);

    proyeccion.push({
      dia:              dia,
      reservaInicio:    reservaAntesDel,
      reabastecimiento: reabastecimiento,
      consumo:          consumoDiario,
      reservaFinal:     nuevaReserva,
      estado:           estado
    });

    reservaActual = nuevaReserva;

    if (nuevaReserva <= nivelCritico) {
      break;
    }

    if (balanceNeto >= 0 && dia >= 30) {
      break;
    }
  }

  var ultimoDia         = proyeccion[proyeccion.length - 1];
  var diasHastaCritico  = proyeccion.length;
  var reservaAlFinal    = Math.max(ultimoDia.reservaFinal, 0).toFixed(0);
  var estadoFinal       = determinarEstado(ultimoDia.reservaFinal, nivelCritico, reservaInicial);

  var diasConsumoAlto = null;
  if (!isNaN(consumoAlto) && consumoAlto > 0) {
    diasConsumoAlto = calcularDiasConsumoAlto(reservaInicial, consumoAlto, reabastecimiento, nivelCritico);
  }

  actualizarHero(reservaActual, diasHastaCritico, estadoFinal);

  actualizarMetricas(diasHastaCritico, reservaAlFinal, balanceNeto, estadoFinal);

  actualizarBarra(reservaInicial, ultimoDia.reservaFinal, nivelCritico);

  generarTabla(proyeccion);

  actualizarResumen(reservaInicial, consumoDiario, reabastecimiento, nivelCritico, balanceNeto, diasHastaCritico, estadoFinal);

  if (diasConsumoAlto !== null) {
    mostrarComparacion(diasHastaCritico, diasConsumoAlto, consumoDiario, consumoAlto);
  } else {
    document.getElementById("comparacionPanel").innerHTML = "";
  }

  document.getElementById("resultados").scrollIntoView({ behavior: "smooth" });
}

function determinarEstado(reserva, nivelCritico, reservaInicial) {
  if (reserva <= 0) {
    return "agotado";
  } else if (reserva <= nivelCritico) {
    return "critico";
  } else if (reserva <= nivelCritico * 1.5) {
    return "precaucion";
  } else {
    return "normal";
  }
}

function calcularDiasConsumoAlto(reservaInicial, consumoAlto, reabastecimiento, nivelCritico) {
  var reserva = reservaInicial;
  var dias    = 0;
  var limite  = 60;

  while (reserva > nivelCritico && dias < limite) {
    reserva = reserva + reabastecimiento - consumoAlto;
    dias++;
    if (reserva <= nivelCritico) break;
  }

  return dias;
}

function actualizarHero(reserva, dias, estado) {
  var estadoHero   = document.getElementById("estadoHero");
  var reservaHero  = document.getElementById("reservaHero");
  var diasHero     = document.getElementById("diasHero");

  reservaHero.textContent = Math.max(reserva, 0).toLocaleString() + " L";
  diasHero.textContent    = dias + " días";

  estadoHero.className = "ind-valor";
  if (estado === "normal") {
    estadoHero.textContent  = "NORMAL";
    estadoHero.classList.add("verde");
  } else if (estado === "precaucion") {
    estadoHero.textContent  = "PRECAUCIÓN";
    estadoHero.classList.add("amarillo");
  } else if (estado === "critico") {
    estadoHero.textContent  = "CRÍTICO";
    estadoHero.classList.add("rojo");
    estadoHero.classList.add("parpadeando");
  } else {
    estadoHero.textContent  = "AGOTADO";
    estadoHero.classList.add("rojo");
    estadoHero.classList.add("parpadeando");
  }
}

function actualizarMetricas(dias, reservaFinal, balanceNeto, estado) {
  // Días hasta crítico
  document.getElementById("valorDias").textContent = dias + " días";

  document.getElementById("valorReservaFinal").textContent = Number(reservaFinal).toLocaleString() + " L";

  var signo = balanceNeto >= 0 ? "+" : "";
  document.getElementById("valorNeto").textContent = signo + balanceNeto + " L/día";

  var textoEstado = {
    normal:     "✅ NORMAL",
    precaucion: "⚠️ PRECAUCIÓN",
    critico:    "🚨 CRÍTICO",
    agotado:    "❌ AGOTADO"
  };
  document.getElementById("valorEstado").textContent = textoEstado[estado] || "—";

  var metricaNeto = document.getElementById("valorNeto");
  if (balanceNeto >= 0) {
    metricaNeto.style.color = "var(--color-verde)";
  } else {
    metricaNeto.style.color = "var(--color-rojo)";
  }
}

function actualizarBarra(reservaInicial, reservaFinal, nivelCritico) {
  var barra     = document.getElementById("barraRelleno");
  var porcentaje = document.getElementById("porcentajeReserva");
  var leyendaMax = document.getElementById("leyendaMax");
  var barraCritico  = document.getElementById("barraCritico");
  var leyendaCritico = document.getElementById("leyendaCritico");

  var pct = Math.max((reservaFinal / reservaInicial) * 100, 0);

  barra.style.width = pct + "%";

  if (pct > 40) {
    barra.style.background = "linear-gradient(90deg, var(--color-verde), #27ae60)";
  } else if (pct > 20) {
    barra.style.background = "linear-gradient(90deg, var(--color-amarillo), #e67e22)";
  } else {
    barra.style.background = "linear-gradient(90deg, var(--color-rojo), var(--color-acento-2))";
  }

  porcentaje.textContent = pct.toFixed(1) + "%";

  var pctCritico = (nivelCritico / reservaInicial) * 100;
  barraCritico.style.left = pctCritico + "%";

  leyendaMax.textContent = reservaInicial.toLocaleString() + " L";
  leyendaCritico.textContent = "⚠ " + nivelCritico.toLocaleString() + " L";
}

function generarTabla(proyeccion) {
  var tbody = document.getElementById("tablaBody");

  tbody.innerHTML = "";

  for (var i = 0; i < proyeccion.length; i++) {
    var fila = proyeccion[i];
    var tr   = document.createElement("tr");

    tr.className = "fila-" + fila.estado + " animacion-entrada";
    tr.style.animationDelay = (i * 30) + "ms"; // Entrada escalonada

    var textosBadge = {
      normal:     '<span class="badge-estado badge-normal">✓ Normal</span>',
      precaucion: '<span class="badge-estado badge-precaucion">⚠ Precaución</span>',
      critico:    '<span class="badge-estado badge-critico">🚨 Crítico</span>',
      agotado:    '<span class="badge-estado badge-agotado">✕ Agotado</span>'
    };

    tr.innerHTML =
      "<td>Día " + fila.dia + "</td>" +
      "<td>" + Math.max(fila.reservaInicio, 0).toLocaleString() + " L</td>" +
      "<td>+" + fila.reabastecimiento.toLocaleString() + " L</td>" +
      "<td>-" + fila.consumo.toLocaleString() + " L</td>" +
      "<td><strong>" + Math.max(fila.reservaFinal, 0).toLocaleString() + " L</strong></td>" +
      "<td>" + (textosBadge[fila.estado] || fila.estado) + "</td>";

    tbody.appendChild(tr);
  }
}

function actualizarResumen(reservaInicial, consumo, reabaste, nivelCritico, balanceNeto, dias, estado) {
  var contenedor = document.getElementById("resumenContenido");

  var mensajeAlerta = {
    normal: {
      clase: "alerta-normal",
      texto: "✅ Sistema en estado NORMAL. La reserva se mantiene por encima del nivel crítico."
    },
    precaucion: {
      clase: "alerta-precaucion",
      texto: "⚠️ PRECAUCIÓN. La reserva se acerca al nivel crítico. Se recomienda gestionar el abastecimiento."
    },
    critico: {
      clase: "alerta-critico",
      texto: "🚨 ¡ALERTA CRÍTICA! La reserva ha alcanzado el nivel mínimo. Se requiere abastecimiento urgente."
    },
    agotado: {
      clase: "alerta-agotado",
      texto: "❌ ¡RESERVA AGOTADA! Sin carburante disponible. La estación debe cerrar."
    }
  };

  var info = mensajeAlerta[estado] || mensajeAlerta.normal;

  contenedor.innerHTML =
    '<div class="resumen-item">' +
      '<span class="resumen-label">Reserva inicial</span>' +
      '<span class="resumen-valor">' + reservaInicial.toLocaleString() + ' L</span>' +
    '</div>' +
    '<div class="resumen-item">' +
      '<span class="resumen-label">Consumo diario</span>' +
      '<span class="resumen-valor">' + consumo.toLocaleString() + ' L/día</span>' +
    '</div>' +
    '<div class="resumen-item">' +
      '<span class="resumen-label">Reabastecimiento</span>' +
      '<span class="resumen-valor">+' + reabaste.toLocaleString() + ' L/día</span>' +
    '</div>' +
    '<div class="resumen-item">' +
      '<span class="resumen-label">Nivel crítico</span>' +
      '<span class="resumen-valor">' + nivelCritico.toLocaleString() + ' L</span>' +
    '</div>' +
    '<div class="resumen-item">' +
      '<span class="resumen-label">Balance neto</span>' +
      '<span class="resumen-valor" style="color:' + (balanceNeto >= 0 ? 'var(--color-verde)' : 'var(--color-rojo)') + '">' +
        (balanceNeto >= 0 ? '+' : '') + balanceNeto + ' L/día' +
      '</span>' +
    '</div>' +
    '<div class="resumen-item">' +
      '<span class="resumen-label">Días hasta nivel crítico</span>' +
      '<span class="resumen-valor">' + dias + ' días</span>' +
    '</div>' +
    '<div class="resumen-alerta ' + info.clase + '">' +
      info.texto +
    '</div>';
}

function mostrarComparacion(diasNormal, diasAlto, consumoNormal, consumoAlto) {
  var panel = document.getElementById("comparacionPanel");

  panel.innerHTML =
    '<h3 class="comparacion-titulo">⚖️ Comparación: Consumo Normal vs. Consumo Alto</h3>' +
    '<div class="comparacion-filas">' +
      '<div class="comp-bloque normal-bloque">' +
        '<span class="comp-etiqueta">🟢 Consumo normal</span>' +
        '<span class="comp-valor">' + diasNormal + '</span>' +
        '<span class="comp-sub">días hasta nivel crítico</span>' +
        '<span class="comp-sub" style="margin-top:6px; display:block;">' + consumoNormal.toLocaleString() + ' L/día</span>' +
      '</div>' +
      '<div class="comp-bloque alto-bloque">' +
        '<span class="comp-etiqueta">🔴 Consumo alto</span>' +
        '<span class="comp-valor">' + diasAlto + '</span>' +
        '<span class="comp-sub">días hasta nivel crítico</span>' +
        '<span class="comp-sub" style="margin-top:6px; display:block;">' + consumoAlto.toLocaleString() + ' L/día</span>' +
      '</div>' +
    '</div>' +
    '<p style="font-family:var(--fuente-mono); font-size:0.8rem; color:var(--texto-secundario); margin-top:18px; padding: 14px; background: rgba(255,255,255,0.03); border-radius: var(--radio); border: 1px solid var(--color-borde);">' +
      '📌 Con consumo alto de <strong>' + consumoAlto.toLocaleString() + ' L/día</strong>, ' +
      'la reserva llega al nivel crítico <strong>' + Math.abs(diasNormal - diasAlto) + ' días antes</strong> ' +
      'que con el consumo normal de <strong>' + consumoNormal.toLocaleString() + ' L/día</strong>.' +
    '</p>';
}

function limpiarFormulario() {
  document.getElementById("reservaInicial").value    = "";
  document.getElementById("consumoDiario").value     = "";
  document.getElementById("reabastecimiento").value  = "";
  document.getElementById("nivelCritico").value      = "";
  document.getElementById("consumoAlto").value       = "";

  document.getElementById("mensajeError").classList.add("oculto");

  document.getElementById("resumenContenido").innerHTML =
    '<p>⬅️ Ingresa los datos y presiona<br/><strong>Calcular simulación</strong></p>';
  document.getElementById("resumenContenido").classList.add("resumen-placeholder");

  document.getElementById("valorDias").textContent          = "—";
  document.getElementById("valorReservaFinal").textContent  = "—";
  document.getElementById("valorNeto").textContent          = "—";
  document.getElementById("valorEstado").textContent        = "—";

  document.getElementById("barraRelleno").style.width       = "0%";
  document.getElementById("porcentajeReserva").textContent  = "—%";

  document.getElementById("tablaBody").innerHTML =
    '<tr><td colspan="6" class="tabla-vacia">Los resultados aparecerán aquí después de calcular</td></tr>';

  document.getElementById("comparacionPanel").innerHTML = "";

  document.getElementById("estadoHero").textContent  = "NORMAL";
  document.getElementById("estadoHero").className   = "ind-valor verde";
  document.getElementById("reservaHero").textContent = "— litros";
  document.getElementById("diasHero").textContent   = "—";
}

function cargarCaso(numeroCaso) {

  // Definir los datos de cada caso
  var casos = {
    1: {
      reservaInicial:   10000,
      consumoDiario:    1200,
      reabastecimiento: 300,
      nivelCritico:     2000,
      consumoAlto:      1800
    },
    2: {
      reservaInicial:   5000,
      consumoDiario:    800,
      reabastecimiento: 0,
      nivelCritico:     1000,
      consumoAlto:      1200
    },
    3: {
      reservaInicial:   8000,
      consumoDiario:    1000,
      reabastecimiento: 950,
      nivelCritico:     1500,
      consumoAlto:      1500
    }
  };

  var caso = casos[numeroCaso];
  if (!caso) return;

  document.getElementById("reservaInicial").value    = caso.reservaInicial;
  document.getElementById("consumoDiario").value     = caso.consumoDiario;
  document.getElementById("reabastecimiento").value  = caso.reabastecimiento;
  document.getElementById("nivelCritico").value      = caso.nivelCritico;
  document.getElementById("consumoAlto").value       = caso.consumoAlto;

  document.getElementById("simulador").scrollIntoView({ behavior: "smooth" });

  setTimeout(function () {
    calcularSimulacion();
  }, 600); 
}