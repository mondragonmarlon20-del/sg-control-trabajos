(function () {
  const STORAGE_KEYS = {
    empresa: "sg_empresa",
    clientes: "sg_clientes",
    trabajadores: "sg_trabajadores",
    horas: "sg_horas"
  };

  let empresa = {
    nombre: "S&G Remodelaciones y Soldadura",
    direccion: "",
    telefono: "8304430840",
    correo: "sauceda_marlon@yahoo.com",
    impuesto: 15
  };
  let clientes = [];
  let trabajadores = [];
  let horas = [];

  function loadAll() {
    try {
      const emp = localStorage.getItem(STORAGE_KEYS.empresa);
      const cli = localStorage.getItem(STORAGE_KEYS.clientes);
      const trab = localStorage.getItem(STORAGE_KEYS.trabajadores);
      const hor = localStorage.getItem(STORAGE_KEYS.horas);
      if (emp) empresa = JSON.parse(emp);
      if (cli) clientes = JSON.parse(cli);
      if (trab) trabajadores = JSON.parse(trab);
      if (hor) horas = JSON.parse(hor);
    } catch (e) {
      console.error("Error cargando datos", e);
    }
  }

  function saveAll() {
    localStorage.setItem(STORAGE_KEYS.empresa, JSON.stringify(empresa));
    localStorage.setItem(STORAGE_KEYS.clientes, JSON.stringify(clientes));
    localStorage.setItem(STORAGE_KEYS.trabajadores, JSON.stringify(trabajadores));
    localStorage.setItem(STORAGE_KEYS.horas, JSON.stringify(horas));
  }

  function uuid() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
  }

  // Renderizadores
  function renderEmpresa() {
    document.getElementById("emp-nombre").value = empresa.nombre || "";
    document.getElementById("emp-direccion").value = empresa.direccion || "";
    document.getElementById("emp-telefono").value = empresa.telefono || "";
    document.getElementById("emp-correo").value = empresa.correo || "";
    document.getElementById("emp-impuesto").value = empresa.impuesto ?? "";
  }

  function renderClientes() {
    const tbody = document.querySelector("#tabla-clientes tbody");
    tbody.innerHTML = "";
    clientes.forEach(c => {
      const tr = document.createElement("tr");
      tr.innerHTML = [
        `<td>${c.nombre || ""}</td>`,
        `<td>${c.proyecto || ""}</td>`,
        `<td>${c.telefono || ""}</td>`,
        `<td>${formatMoney(c.costoDiario || 0)}</td>`
      ].join("");
      tbody.appendChild(tr);
    });

    const sel = document.getElementById("hor-cliente");
    sel.innerHTML = '<option value="">Seleccionar…</option>';
    clientes.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.nombre + (c.proyecto ? " · " + c.proyecto : "");
      sel.appendChild(opt);
    });
  }

  function renderTrabajadores() {
    const tbody = document.querySelector("#tabla-trabajadores tbody");
    tbody.innerHTML = "";
    trabajadores.forEach(t => {
      const tr = document.createElement("tr");
      tr.innerHTML = [
        `<td>${t.nombre || ""}</td>`,
        `<td>${t.puesto || ""}</td>`,
        `<td>${formatMoney(t.pagoHora || 0)}</td>`
      ].join("");
      tbody.appendChild(tr);
    });

    const sel = document.getElementById("hor-trabajador");
    sel.innerHTML = '<option value="">Seleccionar…</option>';
    trabajadores.forEach(t => {
      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = t.nombre + (t.puesto ? " · " + t.puesto : "");
      sel.appendChild(opt);
    });
  }

  function renderHoras() {
    const tbody = document.querySelector("#tabla-horas tbody");
    tbody.innerHTML = "";
    const sorted = [...horas].sort((a, b) => b.fecha.localeCompare(a.fecha));
    sorted.slice(0, 50).forEach(h => {
      const tr = document.createElement("tr");
      const trab = trabajadores.find(t => t.id === h.trabajadorId);
      const cli = clientes.find(c => c.id === h.clienteId);
      tr.innerHTML = [
        `<td>${h.fecha}</td>`,
        `<td>${trab ? trab.nombre : ""}</td>`,
        `<td>${cli ? cli.nombre : ""}</td>`,
        `<td>${h.horas}</td>`
      ].join("");
      tbody.appendChild(tr);
    });
  }

  function formatMoney(n) {
    const num = Number(n) || 0;
    return "$" + num.toFixed(2);
  }

  // Formularios
  function setupForms() {
    document.getElementById("form-empresa").addEventListener("submit", function (e) {
      e.preventDefault();
      empresa.nombre = document.getElementById("emp-nombre").value.trim();
      empresa.direccion = document.getElementById("emp-direccion").value.trim();
      empresa.telefono = document.getElementById("emp-telefono").value.trim();
      empresa.correo = document.getElementById("emp-correo").value.trim();
      empresa.impuesto = Number(document.getElementById("emp-impuesto").value) || 0;
      saveAll();
      alert("Configuración guardada");
    });

    document.getElementById("form-cliente").addEventListener("submit", function (e) {
      e.preventDefault();
      const c = {
        id: uuid(),
        nombre: document.getElementById("cli-nombre").value.trim(),
        telefono: document.getElementById("cli-telefono").value.trim(),
        direccion: document.getElementById("cli-direccion").value.trim(),
        correo: document.getElementById("cli-correo").value.trim(),
        proyecto: document.getElementById("cli-proyecto").value.trim(),
        costoDiario: Number(document.getElementById("cli-costo-diario").value) || 0,
        notas: document.getElementById("cli-notas").value.trim()
      };
      if (!c.nombre) {
        alert("Nombre obligatorio");
        return;
      }
      clientes.push(c);
      saveAll();
      renderClientes();
      e.target.reset();
    });

    document.getElementById("form-trabajador").addEventListener("submit", function (e) {
      e.preventDefault();
      const t = {
        id: uuid(),
        nombre: document.getElementById("trab-nombre").value.trim(),
        telefono: document.getElementById("trab-telefono").value.trim(),
        puesto: document.getElementById("trab-puesto").value.trim(),
        pagoHora: Number(document.getElementById("trab-pago-hora").value) || 0
      };
      if (!t.nombre) {
        alert("Nombre obligatorio");
        return;
      }
      trabajadores.push(t);
      saveAll();
      renderTrabajadores();
      e.target.reset();
    });

    document.getElementById("form-horas").addEventListener("submit", function (e) {
      e.preventDefault();
      const fecha = document.getElementById("hor-fecha").value;
      const trabajadorId = document.getElementById("hor-trabajador").value;
      const clienteId = document.getElementById("hor-cliente").value;
      const horasTrab = Number(document.getElementById("hor-horas").value) || 0;
      if (!fecha || !trabajadorId || !clienteId || !horasTrab) {
        alert("Completa todos los campos");
        return;
      }
      horas.push({
        id: uuid(),
        fecha,
        trabajadorId,
        clienteId,
        horas: horasTrab
      });
      saveAll();
      renderHoras();
      e.target.reset();
    });

    document.getElementById("btn-calcular-resumen").addEventListener("click", calcularResumen);
  }

  function calcularResumen() {
    const inicioStr = document.getElementById("res-fecha-inicio").value;
    if (!inicioStr) {
      alert("Selecciona la fecha de inicio de la semana");
      return;
    }
    const inicio = new Date(inicioStr + "T00:00:00");
    const fin = new Date(inicio);
    fin.setDate(fin.getDate() + 6);

    function enRango(fechaStr) {
      const d = new Date(fechaStr + "T00:00:00");
      return d >= inicio && d <= fin;
    }

    let totalHoras = 0;
    let totalPagoTrab = 0;
    let totalCobroBase = 0;
    const impuestoFactor = 1 + (Number(empresa.impuesto) || 0) / 100;

    const mapa = {}; // clave: fecha|clienteId
    horas.forEach(h => {
      if (!enRango(h.fecha)) return;
      const trab = trabajadores.find(t => t.id === h.trabajadorId);
      const cli = clientes.find(c => c.id === h.clienteId);
      if (!trab || !cli) return;
      const base = (trab.pagoHora || 0) * h.horas;
      const key = h.fecha + "|" + cli.id;
      if (!mapa[key]) {
        mapa[key] = {
          fecha: h.fecha,
          clienteId: cli.id,
          clienteNombre: cli.nombre,
          horas: 0,
          cobroBase: 0
        };
      }
      mapa[key].horas += h.horas;
      mapa[key].cobroBase += base;
      totalHoras += h.horas;
      totalPagoTrab += base;
      totalCobroBase += base;
    });

    const totalImpuesto = totalCobroBase * ((Number(empresa.impuesto) || 0) / 100);
    const totalCobroTotal = totalCobroBase + totalImpuesto;

    document.getElementById("res-horas").textContent = totalHoras.toFixed(1);
    document.getElementById("res-pago-trab").textContent = formatMoney(totalPagoTrab);
    document.getElementById("res-cobro-base").textContent = formatMoney(totalCobroBase);
    document.getElementById("res-impuesto").textContent = formatMoney(totalImpuesto);
    document.getElementById("res-cobro-total").textContent = formatMoney(totalCobroTotal);

    const tbody = document.querySelector("#tabla-resumen tbody");
    tbody.innerHTML = "";
    Object.values(mapa)
      .sort((a, b) => a.fecha.localeCompare(b.fecha))
      .forEach(r => {
        const tr = document.createElement("tr");
        const cobroConImp = r.cobroBase * impuestoFactor;
        tr.innerHTML = [
          `<td>${r.fecha}</td>`,
          `<td>${r.clienteNombre}</td>`,
          `<td>${r.horas.toFixed(1)}</td>`,
          `<td>${formatMoney(r.cobroBase)}</td>`,
          `<td>${formatMoney(cobroConImp)}</td>`
        ].join("");
        tbody.appendChild(tr);
      });
  }

  function setupTabs() {
    const tabs = document.querySelectorAll(".tab");
    tabs.forEach(tab => {
      tab.addEventListener("click", () => {
        tabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        const viewName = tab.getAttribute("data-view");
        document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
        document.getElementById("view-" + viewName).classList.add("active");
      });
    });
  }

  function registerServiceWorker() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("service-worker.js").catch(() => {});
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    loadAll();
    setupTabs();
    setupForms();
    renderEmpresa();
    renderClientes();
    renderTrabajadores();
    renderHoras();
    registerServiceWorker();
  });
})();
