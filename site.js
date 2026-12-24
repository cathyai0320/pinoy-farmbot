// Palitan dito kapag nagbago ang page o presyo.
const FB_PAGE = "61582849326065", FB_CHAT = "821850614350105";
const PHONE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
const EMAIL = "farmbotapp@gmail.com";
const PRICE_ONE = 69, PRICE_FIVE = 249, PRICE_ALL = 899;
// Ang presyo ng bawat printed na libro ay nasa index.html, sa BOOKS ("p").

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const TOTAL = Object.keys(BOOKS).length;
const peso = n => "₱" + n.toLocaleString("en-US");
const price = n => n === TOTAL ? PRICE_ALL : Math.min(PRICE_ALL, Math.floor(n / 5) * PRICE_FIVE + Math.min(n % 5 * PRICE_ONE, PRICE_FIVE));

// Ang dahon
function problem(p) {
  $$(".chip").forEach(b => b.setAttribute("aria-pressed", b.dataset.p === p));
  $$(".spot").forEach(b => b.classList.toggle("on", b.dataset.p === p));
  $$(".ans").forEach(a => a.hidden = a.id !== "a-" + p);
}
$$("[data-p]").forEach(b => b.addEventListener("click", () => problem(b.dataset.p)));
problem("butas");

// Ang order. Bawat item ay "libro:pdf" o "libro:print".
const okItem = x => { const [k, f] = String(x).split(":"); return BOOKS[k] && (f === "pdf" || f === "print" && BOOKS[k].p); };
let cart = new Set();
try { cart = new Set(JSON.parse(localStorage.getItem("order") || "[]").map(x => x.includes(":") ? x : x + ":pdf").filter(okItem)); } catch (e) {}
const of = f => [...cart].filter(x => x.endsWith(":" + f)).map(x => x.split(":")[0]);
const printTotal = a => a.reduce((t, k) => t + BOOKS[k].p, 0);
let open = null;
function label(b, item, title) {
  const on = cart.has(item), kind = item.endsWith(":pdf") ? "PDF" : "printed";
  b.setAttribute("aria-pressed", on); b.textContent = on ? (kind === "PDF" ? "PDF added" : "Printed added") : "Add " + kind;
  b.setAttribute("aria-label", b.textContent + ": " + title);
}
function totals() {
  const d = of("pdf").length, r = of("print").length, out = [];
  if (d) out.push(d + (d === 1 ? " PDF, " : " PDFs, ") + peso(price(d)));
  if (r) out.push(r + " printed, " + peso(printTotal(of("print"))) + " plus shipping");
  return out;
}
function draw() {
  try { localStorage.setItem("order", JSON.stringify([...cart])); } catch (e) {}
  $$("[data-a]").forEach(b => label(b, b.dataset.a, b.dataset.t));
  if (open) { label($("#da"), open + ":pdf", BOOKS[open].t); label($("#dr"), open + ":print", BOOKS[open].t); $("#dr").hidden = !BOOKS[open].p; }
  $("#bar").hidden = !cart.size; document.body.classList.toggle("has", !!cart.size);
  if (!cart.size) return;
  $("#go").href = chatLink();
  $("#em").href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Book order") + "&body=" + encodeURIComponent(orderText(true).replace(/\n/g, "\r\n"));
  const d = of("pdf").length;
  $("#tot").textContent = totals().join(". ");
  $("#hint").textContent = d < TOTAL && d && price(d) === PRICE_ALL ? "At this price you can have all 26 PDFs." :
    d % 5 === 4 && d + 1 < TOTAL ? "Add one more PDF for the same price." : "Send your order on Messenger or by email.";
}
const flip = x => { cart.has(x) ? cart.delete(x) : cart.add(x); draw(); };
$$("[data-a]").forEach(b => b.addEventListener("click", () => flip(b.dataset.a)));
$$("[data-g]").forEach(b => b.addEventListener("click", () => { b.dataset.g.split(" ").forEach(k => cart.add(k + ":pdf")); draw(); }));
$("#clr").addEventListener("click", () => { cart.clear(); draw(); });
function orderText(byEmail) {
  const d = of("pdf"), r = of("print"), list = a => a.map(k => "- " + BOOKS[k].t).join("\n");
  return "Hi! I would like to order:\n" +
    (d.length ? "\nPDF\n" + (d.length === TOTAL ? "- All " + TOTAL + " books" : list(d)) + "\nPDF total: " + peso(price(d.length)) + "\n" + (byEmail ? "Please send the PDFs to this email address.\n" : "My email: \n") : "") +
    (r.length ? "\nPrinted\n" + list(r) + "\nPrinted total: " + peso(printTotal(r)) + " plus shipping" + "\nName: \nAddress: \nPhone: \n" : "");
}
function copy(text) {   // copies at once, so the tap can still open the app
  const t = document.createElement("textarea"); t.value = text; t.style.cssText = "position:fixed;top:0;opacity:0"; t.readOnly = true;
  document.body.append(t); t.select(); t.setSelectionRange(0, text.length);
  let ok = false; try { ok = document.execCommand("copy"); } catch (e) {} t.remove();
  if (!ok && navigator.clipboard) { navigator.clipboard.writeText(text).catch(() => {}); ok = true; }
  return ok;
}
// Phones open the Messenger app with the order typed in. Computers use Facebook, because messenger.com closed in April 2026.
function chatLink() {
  const base = PHONE ? "https://m.me/" + FB_PAGE : "https://www.facebook.com/messages/t/" + FB_CHAT + "/";
  const url = base + "?text=" + encodeURIComponent(orderText(false));
  return url.length < 2000 ? url : base;   // Facebook's limit; a longer order is pasted
}
$("#go").addEventListener("click", e => {
  const text = orderText(false), ok = copy(text);
  if (!PHONE) {
    e.preventDefault();
    $("#ot").textContent = ok ? "Your order is copied" : "Copy your order";
    $("#ox").textContent = text.trim(); $("#og").href = chatLink(); $("#odr").showModal(); return;
  }
  const a = document.createElement("a");
  a.href = "https://www.facebook.com/profile.php?id=" + FB_PAGE; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Message us from our Facebook page";
  $("#hint").replaceChildren("If the chat is empty, press and hold the message box, then tap Paste. Chat did not open? ", a, ".");
});
$("#oc").addEventListener("click", () => $("#odr").close());
$("#odr").addEventListener("click", e => { if (e.target === $("#odr")) $("#odr").close(); });
$("#em").addEventListener("click", () => {
  const ok = copy(orderText(true)); $("#hint").textContent = "Email did not open? " + (ok ? "Your order is copied. Paste it in an email to " : "Send the titles to ") + EMAIL;
});

// Silip sa loob ng libro
const dlg = $("#dlg");
function peek(k) {
  const b = BOOKS[k]; if (!b) return;
  open = k; $("#dt").textContent = b.t;
  $("#dm").textContent = b.m + " PDF " + peso(PRICE_ONE) + "." + (b.p ? " Printed: " + peso(b.p) + " plus shipping." : "");
  $("#db").replaceChildren(...b.d.map(t => Object.assign(document.createElement("p"), { textContent: t })));
  $("#dp").className = "dp" + (b.w ? " wd" : "");
  $("#dp").replaceChildren(...["", "-1", "-2"].map((s, i) => Object.assign(new Image(), { src: "img/" + k + s + ".webp", alt: i ? "Pahina sa loob ng " + b.t : "Cover ng " + b.t })));
  draw(); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; $("#dp").scrollLeft = 0;
}
$$("[data-b]").forEach(b => b.addEventListener("click", () => peek(b.dataset.b)));
$("#da").addEventListener("click", () => flip(open + ":pdf"));
$("#dr").addEventListener("click", () => flip(open + ":print"));
$("#dx").addEventListener("click", () => dlg.close());
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener("close", () => { open = null; });

// Paano mag-isip si Luntian. Totoong resulta ng AI ang DEMO, sa index.html.
const COLORS = ["#FFE08A", "#C4E7FF", "#FFCBD9", "#D3EBCD", "#DCD0F7"];
function think(n, move) {
  const d = DEMO[n], sure = d.p >= 80;
  $$("[data-q]").forEach((b, i) => b.setAttribute("aria-pressed", i === n));
  $("#pcs").replaceChildren(...d.k.map((t, i) => { const s = document.createElement("span"); s.textContent = t; s.style.cssText = "--k:" + COLORS[i % 5] + ";--n:" + i; return s; }));
  $$("#dots i").forEach((x, i) => x.className = i === d.i ? (sure ? "on" : "may") : "");
  $("#bar2").className = sure ? "" : "lo"; $("#bar2").style.width = d.p + "%"; $("#pct").textContent = d.p + "%";
  const b = document.createElement("b"); b.textContent = sure ? "Topic found: " + d.t : "Not sure enough";
  $("#out").replaceChildren(b, d.a);
  $("#think").classList.remove("go"); if (move) { void $("#think").offsetWidth; $("#think").classList.add("go"); }
}
$$("[data-q]").forEach((b, i) => b.addEventListener("click", () => think(i, true)));
$$("[data-w]").forEach(b => b.addEventListener("click", () => {
  $$("[data-w]").forEach(x => x.setAttribute("aria-pressed", x === b));
  $$(".th .kid").forEach(p => p.hidden = b.dataset.w !== "kid"); $$(".th .big").forEach(p => p.hidden = b.dataset.w !== "big");
}));
think(0, false);

// Mga pahina: home, app, books, plants, order
function route() {
  const h = location.hash.slice(1).replace(/^libro/, "books"), book = h.startsWith("books-") ? h.slice(6) : "";
  const at = book ? null : document.getElementById(h);
  const view = book ? "books" : /^(books|app|order|plants)$/.test(h) ? h : at && at.closest(".view") ? at.closest(".view").id.slice(2) : "home";
  if (dlg.open) dlg.close();
  $$(".view").forEach(v => v.hidden = v.id !== "v-" + view);
  $$(".top nav a").forEach(a => a.hash === "#" + view ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  document.title = { home: "Pinoy Farmbot: garden app and garden books", books: "The books | Pinoy Farmbot", plants: "Plant check | Pinoy Farmbot", app: "The app | Pinoy Farmbot", order: "How to order | Pinoy Farmbot" }[view];
  if (at && at.matches(".shelf, .ai, .data")) at.scrollIntoView(); else scrollTo(0, 0);
  if (book) peek(book);
}
addEventListener("hashchange", route);
$$('a[href^="#"]').forEach(a => a.addEventListener("click", () => { if (a.hash === location.hash) route(); }));
draw(); route();
