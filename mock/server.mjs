// API simulada para desarrollo: imita AuthCore (/api/auth) y el Domain Service (/api) con los mismos
// DTO, códigos de estado y reglas. Datos en memoria; se reinician al apagarlo.
// Uso: npm run mock   (puerto 8090)   Usuarios: admin / admin123 (ADMIN) · vendedor / vendedor123 (USER)
import http from "node:http";

const PUERTO = Number(process.env.PORT ?? 8090);
const HORA = 3600_000;

// ---------- datos ----------
const usuarios = [
  { id: 1, username: "admin", password: "admin123", roles: ["USER", "ADMIN"] },
  { id: 2, username: "vendedor", password: "vendedor123", roles: ["USER"] },
];
const productos = new Map([
  ["TOR-001", { codigo: "TOR-001", nombre: "Torta de chocolate", categoria: "Tortas", precio: 45000, stock: 8, activo: true }],
  ["TOR-020", { codigo: "TOR-020", nombre: "Torta de fresa", categoria: "Tortas", precio: 52000, stock: 12, activo: true }],
  ["TOR-030", { codigo: "TOR-030", nombre: "Torta tres leches", categoria: "Tortas", precio: 48000, stock: 2, activo: true }],
  ["CUP-001", { codigo: "CUP-001", nombre: "Cupcake de vainilla", categoria: "Cupcakes", precio: 6500, stock: 24, activo: true }],
  ["CUP-002", { codigo: "CUP-002", nombre: "Cupcake red velvet", categoria: "Cupcakes", precio: 7500, stock: 0, activo: true }],
  ["GAL-001", { codigo: "GAL-001", nombre: "Galleta de avena", categoria: "Galletas", precio: 2500, stock: 60, activo: true }],
  ["PAN-001", { codigo: "PAN-001", nombre: "Pan de yuca", categoria: "Panes", precio: 1500, stock: 3, activo: true }],
  ["PAN-002", { codigo: "PAN-002", nombre: "Croissant de mantequilla", categoria: "Panes", precio: 4200, stock: 18, activo: true }],
  ["POS-001", { codigo: "POS-001", nombre: "Postre de natas", categoria: "Postres", precio: 9800, stock: 6, activo: false }],
]);
const clientes = new Map([
  ["1090123456", { documento: "1090123456", nombre: "Ana Pérez", telefono: "3001234567", correo: "ana@correo.com" }],
  ["1094555123", { documento: "1094555123", nombre: "Carlos Gómez", telefono: "3109876543", correo: "carlos@correo.com" }],
  ["60321987", { documento: "60321987", nombre: "Luz Marina Rojas", telefono: null, correo: null }],
]);
const facturas = new Map();
let consecutivo = 0;

// ---------- utilidades ----------
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const firmar = (u) => {
  const ahora = Math.floor(Date.now() / 1000);
  return `${b64({ alg: "HS384" })}.${b64({ sub: u.username, uid: u.id, roles: u.roles, iat: ahora, exp: ahora + 3600 })}.firma-simulada`;
};
const leerToken = (req) => {
  const m = /^Bearer (.+)$/.exec(req.headers.authorization ?? "");
  if (!m) return null;
  try {
    const p = JSON.parse(Buffer.from(m[1].split(".")[1], "base64url").toString());
    return p.exp * 1000 > Date.now() ? p : null;
  } catch { return null; }
};
const enviar = (res, status, cuerpo) => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(cuerpo === undefined ? "" : JSON.stringify(cuerpo));
};
const error = (res, status, mensaje, detalles = []) =>
  enviar(res, status, { status, error: http.STATUS_CODES[status], mensaje, detalles });
const leerCuerpo = (req) => new Promise((ok) => {
  let d = ""; req.on("data", (c) => (d += c)); req.on("end", () => { try { ok(d ? JSON.parse(d) : {}); } catch { ok(null); } });
});
const isoLocal = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
const textoValido = (t, max) => typeof t === "string" && t.trim().length > 0 && t.trim().length <= max;

function emitir(clienteDocumento, lineas, fecha = new Date()) {
  consecutivo += 1;
  const numero = `FAC-${fecha.getFullYear()}-${String(consecutivo).padStart(6, "0")}`;
  const filas = lineas.map(({ codigoProducto, cantidad }) => {
    const p = productos.get(codigoProducto);
    p.stock -= cantidad;
    return { codigoProducto, nombreProducto: p.nombre, precioUnitario: p.precio, cantidad, subtotal: p.precio * cantidad };
  });
  const f = { numero, fechaEmision: isoLocal(fecha), clienteDocumento, estado: "EMITIDA", lineas: filas, total: filas.reduce((s, l) => s + l.subtotal, 0) };
  facturas.set(numero, f);
  return f;
}

// Historial de ejemplo: ventas de los últimos días.
[[40, "1094555123", [["TOR-001", 2], ["GAL-001", 24]]], [33, "60321987", [["CUP-001", 12], ["PAN-001", 20]]],
 [26, "1090123456", [["TOR-020", 2], ["POS-001", 4]]], [21, "1094555123", [["PAN-002", 10], ["CUP-002", 6]]],
 [12, "60321987", [["TOR-001", 1], ["GAL-001", 18]]], [9, "1090123456", [["CUP-001", 12], ["POS-001", 3]]],
 [6, "1094555123", [["TOR-020", 1], ["PAN-001", 15]]], [5, "60321987", [["CUP-002", 8], ["PAN-002", 6]]],
 [3, "1090123456", [["TOR-001", 1], ["CUP-001", 6]]], [2, "1094555123", [["GAL-001", 12]]],
 [1, "60321987", [["TOR-020", 1], ["PAN-002", 4]]], [0, "1090123456", [["PAN-001", 10]]]]
  .forEach(([dias, doc, ls]) => {
    const fecha = new Date(Date.now() - dias * 24 * HORA - 2 * HORA);
    ls.forEach(([c, n]) => (productos.get(c).stock += n));
    emitir(doc, ls.map(([codigoProducto, cantidad]) => ({ codigoProducto, cantidad })), fecha);
  });

// ---------- rutas ----------
async function manejar(req, res) {
  const url = new URL(req.url, "http://x");
  const ruta = url.pathname;
  const m = req.method;
  await new Promise((r) => setTimeout(r, 180)); // latencia realista

  // AuthCore
  if (ruta === "/api/auth/login" && m === "POST") {
    const { username, password } = (await leerCuerpo(req)) ?? {};
    const u = usuarios.find((x) => x.username === username && x.password === password);
    return u ? enviar(res, 200, { token: firmar(u) }) : error(res, 401, "Credenciales inválidas");
  }
  if (ruta === "/api/auth/register" && m === "POST") {
    const { username, password } = (await leerCuerpo(req)) ?? {};
    if (!textoValido(username, 50)) return error(res, 400, "username es obligatorio");
    if (!password || password.length < 6) return error(res, 400, "password debe tener al menos 6 caracteres");
    if (usuarios.some((x) => x.username === username)) return error(res, 409, "El usuario ya existe");
    const u = { id: usuarios.length + 1, username, password, roles: ["USER"] };
    usuarios.push(u);
    return enviar(res, 201, { id: u.id, username });
  }

  const sesion = leerToken(req);
  if (!sesion) return error(res, 401, "No autenticado: falta un token válido");
  const admin = sesion.roles.includes("ADMIN");
  const soloAdmin = () => { if (!admin) { error(res, 403, "No tiene permisos para esta operación"); return true; } return false; };

  if (ruta === "/api/auth/users" && m === "GET") {
    if (soloAdmin()) return;
    return enviar(res, 200, usuarios.map(({ id, username, roles }) => ({ id, username, roles })));
  }
  let r = /^\/api\/auth\/users\/(\d+)\/roles$/.exec(ruta);
  if (r && m === "POST") {
    if (soloAdmin()) return;
    const u = usuarios.find((x) => x.id === Number(r[1]));
    if (!u) return error(res, 404, "Usuario no encontrado");
    const { role } = (await leerCuerpo(req)) ?? {};
    if (!["ADMIN", "USER"].includes(role)) return error(res, 400, "role es obligatorio");
    if (!u.roles.includes(role)) u.roles.push(role);
    return enviar(res, 204);
  }

  // Productos
  if (ruta === "/api/productos" && m === "GET") {
    const solo = url.searchParams.get("soloActivos") === "true";
    return enviar(res, 200, [...productos.values()].filter((p) => !solo || p.activo));
  }
  if (ruta === "/api/productos" && m === "POST") {
    if (soloAdmin()) return;
    const b = await leerCuerpo(req);
    const codigo = String(b?.codigo ?? "").trim().toUpperCase();
    if (!/^[A-Z0-9][A-Z0-9-]{1,19}$/.test(codigo)) return error(res, 400, "Código de producto inválido: use de 2 a 20 caracteres entre letras, números y guion");
    if (!textoValido(b.nombre, 120)) return error(res, 400, "El nombre es obligatorio");
    if (!textoValido(b.categoria, 60)) return error(res, 400, "La categoría es obligatoria");
    if (!(Number(b.precio) > 0)) return error(res, 400, "El precio debe ser mayor que cero");
    if (!(Number(b.stock) >= 0)) return error(res, 400, "El stock no puede ser negativo");
    if (productos.has(codigo)) return error(res, 409, `Ya existe un producto con el código ${codigo}`);
    const p = { codigo, nombre: b.nombre.trim(), categoria: b.categoria.trim(), precio: Number(b.precio), stock: Number(b.stock), activo: true };
    productos.set(codigo, p);
    return enviar(res, 201, p);
  }
  r = /^\/api\/productos\/([^/]+)(\/desactivar)?$/.exec(ruta);
  if (r) {
    const p = productos.get(decodeURIComponent(r[1]).toUpperCase());
    if (!p) return error(res, 404, `No existe el producto ${r[1]}`);
    if (!r[2] && m === "GET") return enviar(res, 200, p);
    if (!r[2] && m === "PUT") {
      if (soloAdmin()) return;
      const b = await leerCuerpo(req);
      if (!textoValido(b?.nombre, 120)) return error(res, 400, "El nombre es obligatorio");
      if (!textoValido(b.categoria, 60)) return error(res, 400, "La categoría es obligatoria");
      if (!(Number(b.precio) > 0)) return error(res, 400, "El precio debe ser mayor que cero");
      Object.assign(p, { nombre: b.nombre.trim(), categoria: b.categoria.trim(), precio: Number(b.precio) });
      return enviar(res, 200, p);
    }
    if (r[2] && m === "PATCH") {
      if (soloAdmin()) return;
      p.activo = false;
      return enviar(res, 200, p);
    }
  }

  // Clientes
  if (ruta === "/api/clientes" && m === "GET") {
    const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
    const lista = [...clientes.values()]
      .filter((c) => !q || c.nombre.toLowerCase().includes(q) || c.documento.toLowerCase().includes(q))
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
    return enviar(res, 200, lista);
  }
  if (ruta === "/api/clientes" && m === "POST") {
    const b = await leerCuerpo(req);
    const documento = String(b?.documento ?? "").trim().toUpperCase();
    if (!/^[A-Z0-9]{5,20}$/.test(documento)) return error(res, 400, "Documento inválido: use de 5 a 20 letras o números, sin espacios");
    if (!textoValido(b.nombre, 120)) return error(res, 400, "El nombre del cliente es obligatorio");
    if (b.telefono && !/^[0-9+()\-\s]{7,20}$/.test(b.telefono)) return error(res, 400, "Teléfono inválido");
    if (b.correo && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.correo)) return error(res, 400, "Correo electrónico inválido");
    if (clientes.has(documento)) return error(res, 409, `Ya existe un cliente con el documento ${documento}`);
    const c = { documento, nombre: b.nombre.trim(), telefono: b.telefono || null, correo: b.correo || null };
    clientes.set(documento, c);
    return enviar(res, 201, c);
  }
  r = /^\/api\/clientes\/([^/]+)$/.exec(ruta);
  if (r) {
    const c = clientes.get(decodeURIComponent(r[1]).toUpperCase());
    if (!c) return error(res, 404, `No existe un cliente con el documento ${r[1]}`);
    if (m === "GET") return enviar(res, 200, c);
    if (m === "PUT") {
      const b = await leerCuerpo(req);
      if (!textoValido(b?.nombre, 120)) return error(res, 400, "El nombre del cliente es obligatorio");
      if (b.telefono && !/^[0-9+()\-\s]{7,20}$/.test(b.telefono)) return error(res, 400, "Teléfono inválido");
      if (b.correo && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.correo)) return error(res, 400, "Correo electrónico inválido");
      Object.assign(c, { nombre: b.nombre.trim(), telefono: b.telefono || null, correo: b.correo || null });
      return enviar(res, 200, c);
    }
  }

  // Facturas
  if (ruta === "/api/facturas" && m === "GET") {
    const hasta = url.searchParams.get("hasta") ?? isoLocal(new Date()).slice(0, 10);
    const desde = url.searchParams.get("desde") ?? isoLocal(new Date(Date.parse(hasta) - 30 * 24 * HORA)).slice(0, 10);
    if (desde > hasta) return error(res, 400, "La fecha inicial no puede ser posterior a la final");
    const lista = [...facturas.values()]
      .filter((f) => f.fechaEmision.slice(0, 10) >= desde && f.fechaEmision.slice(0, 10) <= hasta)
      .sort((a, b) => b.fechaEmision.localeCompare(a.fechaEmision));
    return enviar(res, 200, lista);
  }
  if (ruta === "/api/facturas" && m === "POST") {
    const b = await leerCuerpo(req);
    const doc = String(b?.clienteDocumento ?? "").toUpperCase();
    if (!clientes.has(doc)) return error(res, 404, `No existe un cliente con el documento ${doc}`);
    const lineas = (b.lineas ?? []).filter((l) => l?.cantidad > 0);
    if (!lineas.length) return error(res, 400, "La factura debe tener al menos una línea");
    const faltantes = [];
    for (const l of lineas) {
      const p = productos.get(String(l.codigoProducto).toUpperCase());
      if (!p) return error(res, 404, `No existe el producto ${l.codigoProducto}`);
      if (!p.activo) return error(res, 409, `El producto ${p.codigo} está inactivo y no se puede vender`);
      if (p.stock < l.cantidad) faltantes.push(`${p.codigo} (${p.nombre}): disponible ${p.stock}, solicitado ${l.cantidad}`);
    }
    if (faltantes.length) return error(res, 409, "Stock insuficiente", faltantes);
    return enviar(res, 201, emitir(doc, lineas.map((l) => ({ codigoProducto: String(l.codigoProducto).toUpperCase(), cantidad: l.cantidad }))));
  }
  r = /^\/api\/facturas\/([^/]+)(\/anulacion)?$/.exec(ruta);
  if (r) {
    const f = facturas.get(decodeURIComponent(r[1]).toUpperCase());
    if (!f) return error(res, 404, `No existe la factura ${r[1]}`);
    if (!r[2] && m === "GET") return enviar(res, 200, f);
    if (r[2] && m === "POST") {
      if (soloAdmin()) return;
      if (f.estado === "ANULADA") return error(res, 409, `La factura ${f.numero} ya está anulada`);
      f.estado = "ANULADA";
      f.lineas.forEach((l) => (productos.get(l.codigoProducto).stock += l.cantidad));
      return enviar(res, 200, f);
    }
  }

  // Reporte mensual
  if (ruta === "/api/reportes/ventas-mensuales" && m === "GET") {
    if (soloAdmin()) return;
    const anio = Number(url.searchParams.get("anio")), mes = Number(url.searchParams.get("mes"));
    if (!anio || !(mes >= 1 && mes <= 12)) return error(res, 400, "La petición está mal formada o le faltan datos");
    const periodo = `${anio}-${String(mes).padStart(2, "0")}`;
    const acumulado = new Map();
    for (const f of facturas.values()) {
      if (f.estado === "ANULADA" || !f.fechaEmision.startsWith(periodo)) continue;
      for (const l of f.lineas) {
        const a = acumulado.get(l.codigoProducto) ?? { codigo: l.codigoProducto, nombre: l.nombreProducto, cantidadVendida: 0, ingresos: 0 };
        a.cantidadVendida += l.cantidad; a.ingresos += l.subtotal;
        acumulado.set(l.codigoProducto, a);
      }
    }
    const filas = [...acumulado.values()].sort((a, b) => b.cantidadVendida - a.cantidadVendida);
    return enviar(res, 200, {
      periodo, productos: filas,
      totalUnidades: filas.reduce((s, f) => s + f.cantidadVendida, 0),
      totalIngresos: filas.reduce((s, f) => s + f.ingresos, 0),
    });
  }

  return error(res, 404, `Ruta no encontrada: ${m} ${ruta}`);
}

http.createServer((req, res) => manejar(req, res).catch((e) => { console.error(e); error(res, 500, "Error interno del servidor"); }))
  .listen(PUERTO, () => console.log(`API simulada en http://localhost:${PUERTO}  (admin/admin123, vendedor/vendedor123)`));
