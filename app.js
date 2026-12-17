/* MotoTrack - Inventory and sales application
   Data is stored in this browser using localStorage. */
const STORAGE_KEY = "mototrack_products_v1";
const SALES_KEY = "mototrack_sales_v1";
const starterProducts = [
  {id:"p1",name:"Front Brake Pad",sku:"BRK-001",category:"Brakes",price:2500,quantity:45,reorder:8},
  {id:"p2",name:"Premium Engine Oil",sku:"ENG-014",category:"Engine",price:3200,quantity:32,reorder:8},
  {id:"p3",name:"LED Headlight Bulb",sku:"ELE-008",category:"Electrical",price:1200,quantity:5,reorder:8},
  {id:"p4",name:"Motorcycle Chain Set",sku:"TRN-021",category:"Transmission",price:4500,quantity:18,reorder:5},
  {id:"p5",name:"Air Filter",sku:"ENG-019",category:"Engine",price:1800,quantity:4,reorder:6},
  {id:"p6",name:"Clutch Cable",sku:"TRN-011",category:"Transmission",price:950,quantity:3,reorder:5},
  {id:"p7",name:"Rear View Mirror",sku:"ACC-005",category:"Accessories",price:1600,quantity:21,reorder:5},
  {id:"p8",name:"Tubeless Tyre",sku:"TYR-003",category:"Tyres & Wheels",price:8900,quantity:12,reorder:4}
];
let products = load(STORAGE_KEY, starterProducts);
let sales = load(SALES_KEY, []);

function load(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : structuredClone(fallback);
  } catch (error) {
    console.warn("Could not load saved data:", error);
    return structuredClone(fallback);
  }
}
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  localStorage.setItem(SALES_KEY, JSON.stringify(sales));
}
const money = value => "Rs. " + Number(value || 0).toLocaleString("en-LK", {maximumFractionDigits:2});
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const isLow = product => product.quantity <= product.reorder;
const stockStatus = product => product.quantity === 0 ? ["Out of stock","status-out"] : isLow(product) ? ["Low stock","status-low"] : ["In stock","status-ok"];
const icons = {Engine:"⚙",Brakes:"◉",Electrical:"ϟ",Transmission:"⛓","Tyres & Wheels":"◌",Accessories:"✦",Other:"▣"};

function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2600);
}
function showModal(id) {
  document.getElementById(id).classList.add("open");
  document.getElementById(id).setAttribute("aria-hidden","false");
}
function closeModal(id) {
  document.getElementById(id).classList.remove("open");
  document.getElementById(id).setAttribute("aria-hidden","true");
}
function navigate(page) {
  document.querySelectorAll(".page").forEach(section => section.classList.toggle("active-page", section.id === `page-${page}`));
  document.querySelectorAll(".nav-link").forEach(link => link.classList.toggle("active", link.dataset.page === page));
  const names = {dashboard:"Dashboard",inventory:"Inventory",sales:"Sales",reports:"Reports"};
  document.getElementById("pageHeading").textContent = names[page] || "Dashboard";
  document.getElementById("sidebar").classList.remove("open");
  if (page === "inventory") renderInventory();
  if (page === "sales") renderSales();
  if (page === "reports") renderReports();
}
function renderDashboard() {
  const inventoryValue = products.reduce((sum,p) => sum + p.price*p.quantity,0);
  const lowItems = products.filter(isLow);
  document.getElementById("statProducts").textContent = products.length;
  document.getElementById("statValue").textContent = money(inventoryValue);
  document.getElementById("statSales").textContent = sales.length;
  document.getElementById("statLow").textContent = lowItems.length;
  document.getElementById("recentProducts").innerHTML = products.slice(-5).reverse().map(p => {
    const [status,cls] = stockStatus(p);
    return `<tr><td><div class="product-cell"><span class="product-thumb">${icons[p.category] || "▣"}</span><span><b>${escapeHTML(p.name)}</b><small>${escapeHTML(p.sku)}</small></span></div></td><td>${escapeHTML(p.category)}</td><td>${money(p.price)}</td><td><span class="status ${cls}">${p.quantity} units</span></td></tr>`;
  }).join("") || `<tr><td colspan="4" class="no-data">No products yet. Add your first product.</td></tr>`;
  document.getElementById("alertCount").textContent = `${lowItems.length} alert${lowItems.length===1?"":"s"}`;
  document.getElementById("stockAlerts").innerHTML = lowItems.slice(0,5).map(p => `<div class="alert-item"><span class="alert-symbol">!</span><span><b>${escapeHTML(p.name)}</b><small>${p.quantity} units remaining · Reorder at ${p.reorder}</small></span></div>`).join("") || `<div class="empty-state">All products have healthy stock levels.</div>`;
}
function renderCategoryOptions() {
  const categories = [...new Set(products.map(p=>p.category))].sort();
  const filter = document.getElementById("categoryFilter");
  const current = filter.value;
  filter.innerHTML = `<option value="">All categories</option>` + categories.map(c=>`<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");
  filter.value = categories.includes(current) ? current : "";
}
function renderInventory() {
  renderCategoryOptions();
  const query = document.getElementById("productSearch").value.trim().toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const stock = document.getElementById("stockFilter").value;
  const filtered = products.filter(p => {
    const matchesText = `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(query);
    const matchesCategory = !category || p.category === category;
    const matchesStock = !stock || (stock === "low" ? isLow(p) : p.quantity > p.reorder);
    return matchesText && matchesCategory && matchesStock;
  });
  document.getElementById("inventoryTable").innerHTML = filtered.map(p => {
    const [status,cls] = stockStatus(p);
    return `<tr><td><div class="product-cell"><span class="product-thumb">${icons[p.category] || "▣"}</span><span><b>${escapeHTML(p.name)}</b><small>${escapeHTML(p.sku)}</small></span></div></td><td>${escapeHTML(p.category)}</td><td>${money(p.price)}</td><td>${p.quantity}</td><td><span class="status ${cls}">${status}</span></td><td><div class="action-buttons"><button class="mini-action" data-edit="${p.id}">Edit</button><button class="mini-action delete" data-delete="${p.id}">Delete</button></div></td></tr>`;
  }).join("") || `<tr><td colspan="6" class="no-data">No matching products found.</td></tr>`;
  document.getElementById("inventorySummary").textContent = `Showing ${filtered.length} of ${products.length} products`;
}
function openProductModal(product=null) {
  document.getElementById("productForm").reset();
  document.getElementById("productId").value = product?.id || "";
  document.getElementById("productModalTitle").textContent = product ? "Edit product" : "Add new product";
  document.getElementById("productName").value = product?.name || "";
  document.getElementById("productSku").value = product?.sku || "";
  document.getElementById("productCategory").value = product?.category || "";
  document.getElementById("productPrice").value = product?.price ?? "";
  document.getElementById("productQuantity").value = product?.quantity ?? "";
  document.getElementById("productReorder").value = product?.reorder ?? 5;
  showModal("productModal");
}
function handleProductSubmit(event) {
  event.preventDefault();
  const id = document.getElementById("productId").value;
  const sku = document.getElementById("productSku").value.trim();
  if (products.some(p => p.sku.toLowerCase() === sku.toLowerCase() && p.id !== id)) {
    toast("That SKU already exists. Use a unique part number."); return;
  }
  const item = {
    id: id || "p"+Date.now(),
    name: document.getElementById("productName").value.trim(),
    sku,
    category: document.getElementById("productCategory").value,
    price: Number(document.getElementById("productPrice").value),
    quantity: Number(document.getElementById("productQuantity").value),
    reorder: Number(document.getElementById("productReorder").value)
  };
  if (id) products = products.map(p => p.id === id ? item : p);
  else products.push(item);
  saveData(); closeModal("productModal"); renderAll(); toast(id ? "Product updated successfully." : "Product added successfully.");
}
function deleteProduct(id) {
  const product = products.find(p=>p.id===id);
  if (!product) return;
  if (!confirm(`Delete "${product.name}" from inventory?`)) return;
  products = products.filter(p=>p.id!==id);
  saveData(); renderAll(); toast("Product deleted.");
}
function openSaleModal() {
  const select = document.getElementById("saleProduct");
  const available = products.filter(p=>p.quantity>0);
  select.innerHTML = `<option value="">Choose a product</option>` + available.map(p=>`<option value="${p.id}">${escapeHTML(p.name)} — ${p.quantity} available (${money(p.price)})</option>`).join("");
  document.getElementById("saleForm").reset();
  updateSalePreview(); showModal("saleModal");
}
function updateSalePreview() {
  const p = products.find(item=>item.id===document.getElementById("saleProduct").value);
  const qty = Number(document.getElementById("saleQuantity").value || 0);
  const preview = document.getElementById("salePreview");
  if (!p) { preview.textContent = "Select a product to see the total."; return; }
  preview.innerHTML = `Available: <strong>${p.quantity}</strong> units · Sale total: <strong>${money(p.price*qty)}</strong>`;
}
function handleSaleSubmit(event) {
  event.preventDefault();
  const product = products.find(p=>p.id===document.getElementById("saleProduct").value);
  const quantity = Number(document.getElementById("saleQuantity").value);
  if (!product) { toast("Please select a product."); return; }
  if (!Number.isInteger(quantity) || quantity < 1) { toast("Enter a valid quantity."); return; }
  if (quantity > product.quantity) { toast(`Only ${product.quantity} units are available.`); return; }
  product.quantity -= quantity;
  sales.unshift({id:"s"+Date.now(),date:new Date().toISOString(),productName:product.name,sku:product.sku,quantity,unitPrice:product.price,total:product.price*quantity});
  saveData(); closeModal("saleModal"); renderAll(); toast("Sale recorded and stock updated.");
}
function renderSales() {
  const revenue = sales.reduce((sum,s)=>sum+s.total,0);
  document.getElementById("salesRevenue").textContent = money(revenue);
  document.getElementById("salesCount").textContent = sales.length;
  document.getElementById("salesTable").innerHTML = sales.map(s=>`<tr><td>${new Date(s.date).toLocaleDateString()}</td><td><div class="product-cell"><span class="product-thumb">↗</span><span><b>${escapeHTML(s.productName)}</b><small>${escapeHTML(s.sku)}</small></span></div></td><td>${s.quantity}</td><td>${money(s.unitPrice)}</td><td><b>${money(s.total)}</b></td></tr>`).join("") || `<tr><td colspan="5" class="no-data">No sales recorded yet.</td></tr>`;
}
function renderReports() {
  const units = products.reduce((sum,p)=>sum+p.quantity,0);
  const value = products.reduce((sum,p)=>sum+p.quantity*p.price,0);
  const revenue = sales.reduce((sum,s)=>sum+s.total,0);
  const categories = [...new Set(products.map(p=>p.category))];
  document.getElementById("reportUnits").textContent = units.toLocaleString();
  document.getElementById("reportValue").textContent = money(value);
  document.getElementById("reportRevenue").textContent = money(revenue);
  document.getElementById("reportCategories").textContent = categories.length;
  const totals = categories.map(c=>({name:c,qty:products.filter(p=>p.category===c).reduce((sum,p)=>sum+p.quantity,0)})).sort((a,b)=>b.qty-a.qty);
  const max = Math.max(1,...totals.map(x=>x.qty));
  document.getElementById("categoryBreakdown").innerHTML = totals.map(c=>`<div class="category-row"><div class="category-row-head"><span>${escapeHTML(c.name)}</span><span>${c.qty} units</span></div><div class="progress-track"><div class="progress-fill" style="width:${c.qty/max*100}%"></div></div></div>`).join("") || `<div class="empty-state">Add products to see category data.</div>`;
  const low = products.filter(isLow).length, healthy = products.length-low, out = products.filter(p=>p.quantity===0).length;
  document.getElementById("inventoryHealth").innerHTML = `<div class="health-item"><span>Healthy stock</span><b>${healthy}</b></div><div class="health-item"><span>Low stock</span><b>${low}</b></div><div class="health-item"><span>Out of stock</span><b>${out}</b></div><div class="health-item"><span>Total products</span><b>${products.length}</b></div>`;
}
function exportCSV() {
  const rows = [["Product","SKU","Category","Unit Price (LKR)","Quantity","Reorder Level"],...products.map(p=>[p.name,p.sku,p.category,p.price,p.quantity,p.reorder])];
  const csv = rows.map(row=>row.map(value=>`"${String(value).replace(/"/g,'""')}"`).join(",")).join("\n");
  const blob = new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href=url; a.download="mototrack-inventory.csv"; a.click(); URL.revokeObjectURL(url);
}
function renderAll() { renderDashboard(); renderInventory(); renderSales(); renderReports(); }
document.querySelectorAll(".nav-link").forEach(link=>link.addEventListener("click",()=>navigate(link.dataset.page)));
document.querySelectorAll("[data-goto]").forEach(btn=>btn.addEventListener("click",()=>navigate(btn.dataset.goto)));
document.getElementById("mobileMenu").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("addProductBtn").addEventListener("click",()=>openProductModal());
document.getElementById("newSaleBtn").addEventListener("click",openSaleModal);
document.querySelectorAll("[data-action='add-product']").forEach(btn=>btn.addEventListener("click",()=>openProductModal()));
document.querySelectorAll("[data-action='record-sale']").forEach(btn=>btn.addEventListener("click",openSaleModal));
document.getElementById("productForm").addEventListener("submit",handleProductSubmit);
document.getElementById("saleForm").addEventListener("submit",handleSaleSubmit);
document.getElementById("saleProduct").addEventListener("change",updateSalePreview);
document.getElementById("saleQuantity").addEventListener("input",updateSalePreview);
["productSearch","categoryFilter","stockFilter"].forEach(id=>document.getElementById(id).addEventListener(id==="productSearch"?"input":"change",renderInventory));
document.getElementById("inventoryTable").addEventListener("click",event=>{
  const edit=event.target.closest("[data-edit]"), del=event.target.closest("[data-delete]");
  if(edit) openProductModal(products.find(p=>p.id===edit.dataset.edit));
  if(del) deleteProduct(del.dataset.delete);
});
document.getElementById("exportBtn").addEventListener("click",exportCSV);
document.querySelectorAll("[data-close]").forEach(btn=>btn.addEventListener("click",()=>closeModal(btn.dataset.close)));
document.querySelectorAll(".modal-backdrop").forEach(backdrop=>backdrop.addEventListener("click",event=>{if(event.target===backdrop)closeModal(backdrop.id)}));
document.addEventListener("keydown",event=>{if(event.key==="Escape")document.querySelectorAll(".modal-backdrop.open").forEach(m=>closeModal(m.id))});
document.getElementById("todayDate").textContent = new Date().toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric",year:"numeric"});
renderAll();
