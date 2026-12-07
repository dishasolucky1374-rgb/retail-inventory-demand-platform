const defaultProducts = [
  {name:"Wireless Headphones",sku:"ELE-2048",category:"Electronics",stock:46,reorder:15,cost:39.99,emoji:"🎧"},
  {name:"Cotton Crew T-Shirt",sku:"APP-1092",category:"Apparel",stock:18,reorder:20,cost:12.50,emoji:"👕"},
  {name:"Organic Almonds",sku:"GRO-8821",category:"Grocery",stock:8,reorder:25,cost:8.75,emoji:"🥜"},
  {name:"Vitamin C Serum",sku:"BEA-3410",category:"Health & Beauty",stock:64,reorder:18,cost:14.20,emoji:"🧴"},
  {name:"Ceramic Coffee Mug",sku:"HOM-7734",category:"Home & Garden",stock:0,reorder:12,cost:6.40,emoji:"☕"},
  {name:"USB-C Charging Cable",sku:"ELE-2201",category:"Electronics",stock:27,reorder:30,cost:9.90,emoji:"🔌"},
  {name:"Organic Bananas",sku:"GRO-4401",category:"Grocery",stock:74,reorder:30,cost:1.25,emoji:"🍌"},
  {name:"Garden Tool Set",sku:"HOM-2188",category:"Home & Garden",stock:12,reorder:15,cost:18.60,emoji:"🧰"}
];
let products;
try {
  const saved = JSON.parse(localStorage.getItem("retailiq-products"));
  products = Array.isArray(saved) ? saved : [...defaultProducts];
} catch {
  products = [...defaultProducts];
}
let editingSku = null;

function saveProducts() {
  localStorage.setItem("retailiq-products", JSON.stringify(products));
}

const categoryColors = ["#6558d9","#4778df","#36ad79","#efad55","#a9b2c3"];
const viewTitles = {
  dashboard:"Good morning",inventory:"Inventory",demand:"Demand Forecast",
  orders:"Purchase Orders",suppliers:"Suppliers",analytics:"Analytics",settings:"Settings"
};

function statusOf(p) {
  if (p.stock === 0) return "Out of Stock";
  if (p.stock <= p.reorder) return "Low Stock";
  return "Healthy";
}

function money(n) { return "$"+n.toLocaleString(undefined,{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2}); }

function renderAlerts() {
  const list = document.querySelector("#alertList");
  list.innerHTML = products.filter(p=>p.stock <= p.reorder).slice(0,4).map(p=>{
    const status=statusOf(p);
    return `<div class="alert-row"><div class="product-thumb">${p.emoji}</div><div class="alert-info"><strong>${p.name}</strong><small>${p.sku} • ${p.stock} units left</small></div><span class="stock-badge ${status==="Low Stock"?"warning":""}">${status}</span></div>`;
  }).join("");
  document.querySelector("#lowStockCount").textContent = products.filter(p=>statusOf(p)!=="Healthy").length;
}

function renderRecommendations() {
  document.querySelector("#recommendationList").innerHTML = `
    <div class="recommendation-row"><div class="recommendation-icon">↗</div><div><strong>Restock Organic Almonds</strong><p>Demand is predicted to rise 32% this week.</p></div><button data-recommend="Organic Almonds">Create PO</button></div>
    <div class="recommendation-row"><div class="recommendation-icon">↯</div><div><strong>Promote Cotton Crew T-Shirts</strong><p>18 units remain; run a 10% weekend promotion.</p></div><button data-recommend="T-Shirts">View offer</button></div>
    <div class="recommendation-row"><div class="recommendation-icon">◎</div><div><strong>Rebalance stock</strong><p>Move 12 units from Downtown to Riverside.</p></div><button data-recommend="Rebalance">Review</button></div>`;
}

function drawSalesChart(range="Last 7 days") {
  const canvas=document.querySelector("#salesChart"),ctx=canvas.getContext("2d");
  const dpr=Math.min(window.devicePixelRatio||1,2), rect=canvas.getBoundingClientRect(); canvas.width=rect.width*dpr;canvas.height=270*dpr;ctx.scale(dpr,dpr);
  const w=rect.width,h=270,p={l:38,r:12,t:12,b:30},pw=w-p.l-p.r,ph=h-p.t-p.b;
  ctx.clearRect(0,0,w,h);ctx.font="11px Segoe UI,Arial";ctx.textAlign="right";ctx.fillStyle="#a0a6b3";
  for(let i=0;i<=4;i++){let y=p.t+ph*i/4;ctx.beginPath();ctx.moveTo(p.l,y);ctx.lineTo(w-p.r,y);ctx.strokeStyle="#edf0f5";ctx.stroke();ctx.fillText("$"+(12-i*3)+"k",p.l-8,y+4);}
  const points=[36,41,38,55,51,68,74], forecast=[42,45,49,58,61,70,78];
  function line(arr,color,dash=[]){ctx.beginPath();ctx.setLineDash(dash);arr.forEach((v,i)=>{let x=p.l+i*pw/(arr.length-1),y=p.t+ph-(v/80)*ph;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle=color;ctx.lineWidth=2.3;ctx.stroke();ctx.setLineDash([])}
  line(points,"#6558d9");line(forecast,"#9fb0df",[5,5]);
  const labels=range==="Last 7 days"?["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]:range==="Last 30 days"?["Week 1","Week 2","Week 3","Week 4","Week 5"]:["Apr","May","Jun","Jul","Aug","Sep","Oct"];
  ctx.textAlign="center";ctx.fillStyle="#929aaa";labels.forEach((l,i)=>{let x=p.l+i*pw/(labels.length-1);ctx.fillText(l,x,h-8)});
  ctx.beginPath();points.forEach((v,i)=>{let x=p.l+i*pw/(points.length-1),y=p.t+ph-(v/80)*ph;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.lineTo(p.l+pw,p.t+ph);ctx.lineTo(p.l,p.t+ph);ctx.closePath();const grad=ctx.createLinearGradient(0,p.t,0,h);grad.addColorStop(0,"rgba(101,88,217,.16)");grad.addColorStop(1,"rgba(101,88,217,0)");ctx.fillStyle=grad;ctx.fill();
}

function drawCategoryChart() {
  const canvas=document.querySelector("#categoryChart"),ctx=canvas.getContext("2d"),dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=230*dpr;canvas.height=230*dpr;ctx.scale(dpr,dpr);
  const values=[38,24,18,12,8],total=values.reduce((a,b)=>a+b,0);let angle=-Math.PI/2;
  values.forEach((v,i)=>{const end=angle+(v/total)*Math.PI*2;ctx.beginPath();ctx.arc(115,115,78,angle,end);ctx.arc(115,115,58,end,angle,true);ctx.closePath();ctx.fillStyle=categoryColors[i];ctx.fill();angle=end});
  document.querySelector("#categoryList").innerHTML=["Electronics","Grocery","Apparel","Health & Beauty","Home & Garden"].map((n,i)=>`<div class="category-item"><span class="category-name"><i style="background:${categoryColors[i]}"></i>${n}</span><strong>${values[i]}%</strong></div>`).join("");
}

function drawForecastChart(canvasId="forecastChart") {
  const canvas=document.querySelector("#"+canvasId); if(!canvas) return;
  const ctx=canvas.getContext("2d"),dpr=Math.min(window.devicePixelRatio||1,2),rect=canvas.getBoundingClientRect();canvas.width=rect.width*dpr;canvas.height=380*dpr;ctx.scale(dpr,dpr);
  const w=rect.width,h=380,p={l:45,r:20,t:20,b:35},pw=w-p.l-p.r,ph=h-p.t-p.b;
  ctx.clearRect(0,0,w,h);ctx.font="11px Segoe UI,Arial";ctx.fillStyle="#929aaa";ctx.textAlign="right";
  for(let i=0;i<=4;i++){let y=p.t+ph*i/4;ctx.beginPath();ctx.moveTo(p.l,y);ctx.lineTo(w-p.r,y);ctx.strokeStyle="#edf0f5";ctx.stroke();ctx.fillText((500-i*100)+"",p.l-8,y+4)}
  const actual=[250,280,270,330,320,390,420,410,470,450,490,520],forecast=[470,500,530,510,560,590,620];
  function plot(arr,color,start=0,dash=[]){ctx.beginPath();ctx.setLineDash(dash);arr.forEach((v,i)=>{let x=p.l+(start+i)*pw/31,y=p.t+ph-(v/500)*ph;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.stroke();ctx.setLineDash([])}
  plot(actual,"#6558d9",0);plot(forecast,"#36ad79",25,[6,5]);ctx.textAlign="center";
  for(let i=0;i<=6;i++){let x=p.l+i*pw/6;ctx.fillText(["Dec 8","Dec 12","Dec 16","Dec 20","Dec 24","Dec 28","Jan 1"][i],x,h-10)}
}

function renderInventory() {
  const category=document.querySelector("#categoryFilter").value,status=document.querySelector("#statusFilter").value,q=document.querySelector("#globalSearch").value.toLowerCase();
  const filtered=products.filter(p=>(category==="all"||p.category===category)&&(status==="all"||statusOf(p)===status)&&(!q||Object.values(p).join(" ").toLowerCase().includes(q)));
  document.querySelector("#tableCaption").textContent=`${filtered.length} products across your store`;
  document.querySelector("#inventoryTable").innerHTML=filtered.map(p=>`<tr><td><div class="table-product"><div class="product-thumb">${p.emoji}</div><strong>${p.name}</strong></div></td><td>${p.sku}</td><td>${p.category}</td><td><strong>${p.stock}</strong></td><td>${p.reorder}</td><td><span class="status-pill ${statusOf(p)==="Healthy"?"healthy":statusOf(p)==="Low Stock"?"low":"out"}">${statusOf(p)}</span></td><td>${money(p.cost)}</td><td><div class="row-actions"><button type="button" data-edit="${p.sku}" title="Edit product">✎</button><button type="button" data-delete="${p.sku}" title="Delete product">×</button></div></td></tr>`).join("")||`<tr><td colspan="8" style="text-align:center;padding:30px;color:#969dac">No products match your filters</td></tr>`;
  document.querySelector("#stockCount").textContent=products.reduce((sum,p)=>sum+p.stock,0).toLocaleString();
  document.querySelector("#inventoryValue").textContent=money(products.reduce((sum,p)=>sum+p.stock*p.cost,0));
}

function renderOrders() {
  document.querySelector("#ordersList").innerHTML=[
    ["PO-1048","Metro Foods Supply","Organic Almonds","120 units","In Transit","transit","Dec 10"],
    ["PO-1047","Urban Apparel Co.","Cotton Crew T-Shirts","80 units","Processing","pending","Dec 12"],
    ["PO-1046","TechSource Inc.","Wireless Headphones","40 units","In Transit","transit","Dec 13"],
    ["PO-1045","HomeStyle Goods","Ceramic Coffee Mug","100 units","Pending","pending","Dec 15"]
  ].map(o=>`<div class="order-row"><div><strong>${o[0]}</strong><small>Created ${o[6]}</small></div><div><strong>${o[1]}</strong><small>Supplier</small></div><div><strong>${o[2]}</strong><small>${o[3]}</small></div><div><strong>${o[6]}</strong><small>Expected</small></div><span class="order-state ${o[5]}">${o[4]}</span></div>`).join("");
}

function renderSuppliers() {
  document.querySelector("#suppliersGrid").innerHTML=[
    ["Metro Foods Supply","Grocery","98.4%","2.1 days"],["Urban Apparel Co.","Apparel","96.8%","3.4 days"],["TechSource Inc.","Electronics","94.2%","4.0 days"],["Beauty Depot","Health & Beauty","97.5%","2.8 days"],["HomeStyle Goods","Home & Garden","92.1%","5.2 days"],["Fresh Market Co.","Grocery","99.1%","1.6 days"]
  ].map(s=>`<div class="supplier-card"><strong>${s[0]}</strong><small>${s[1]}</small><div class="supplier-stats"><div><span>On-time rate</span><b>${s[2]}</b></div><div><span>Avg. lead time</span><b>${s[3]}</b></div></div></div>`).join("");
}

function switchView(view) {
  document.querySelectorAll(".alternate-view").forEach(el=>el.hidden=true);
  document.querySelector("#dashboardView").hidden=view!=="dashboard";
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  document.querySelector("#pageTitle").textContent=viewTitles[view];
  if(view!=="dashboard") document.querySelector("#"+view+"View").hidden=false;
  if(view==="inventory") renderInventory();
  if(view==="demand") setTimeout(()=>drawForecastChart("forecastChart"),30);
  if(view==="analytics") setTimeout(()=>drawForecastChart("analyticsChart"),30);
  document.querySelector(".sidebar").classList.remove("open");
}

function showToast(message) {
  const toast=document.querySelector("#toast");toast.textContent=message;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2600);
}

document.querySelectorAll(".nav-item[data-view]").forEach(button=>button.addEventListener("click",()=>switchView(button.dataset.view)));
document.querySelectorAll("[data-view-jump]").forEach(button=>button.addEventListener("click",()=>switchView(button.dataset.viewJump)));
document.querySelector("#mobileMenu").addEventListener("click",()=>document.querySelector(".sidebar").classList.toggle("open"));
document.querySelector("#categoryFilter").addEventListener("change",renderInventory);
document.querySelector("#statusFilter").addEventListener("change",renderInventory);
document.querySelector("#globalSearch").addEventListener("input",()=>{if(!document.querySelector("#dashboardView").hidden&&document.querySelector("#globalSearch").value){switchView("inventory")}renderInventory()});
document.addEventListener("keydown",event=>{
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k"){event.preventDefault();document.querySelector("#globalSearch").focus();}
  if(event.key==="Escape")document.querySelector("#modalBackdrop").hidden=true;
});
document.querySelector("#chartRange").addEventListener("change",e=>drawSalesChart(e.target.value));
function openProductModal(product=null) {
  editingSku=product?.sku||null;
  document.querySelector(".modal-head h2").textContent=product?"Edit Product":"Add Product";
  document.querySelector("#productForm button[type=submit]").textContent=product?"Save Changes":"Add Product";
  if(product){
    const form=document.querySelector("#productForm");
    form.elements.name.value=product.name;
    form.elements.sku.value=product.sku;
    form.elements.category.value=product.category;
    form.elements.stock.value=product.stock;
    form.elements.reorder.value=product.reorder;
    form.elements.cost.value=product.cost;
  }else{
    document.querySelector("#productForm").reset();
  }
  document.querySelector("#modalBackdrop").hidden=false;
  document.querySelector("#productForm").elements.name.focus();
}
document.querySelector("#addProductBtn").addEventListener("click",()=>openProductModal());
document.querySelector("#closeModal").addEventListener("click",()=>document.querySelector("#modalBackdrop").hidden=true);
document.querySelector("#cancelModal").addEventListener("click",()=>document.querySelector("#modalBackdrop").hidden=true);
document.querySelector("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")e.currentTarget.hidden=true});
document.querySelector("#productForm").addEventListener("submit",e=>{
  e.preventDefault();const data=new FormData(e.target),p={name:data.get("name"),sku:data.get("sku"),category:data.get("category"),stock:Number(data.get("stock")),reorder:Number(data.get("reorder")),cost:Number(data.get("cost")),emoji:"📦"};
  const wasEditing=editingSku!==null;
  if(wasEditing){
    const index=products.findIndex(item=>item.sku===editingSku);
    if(index>=0)products[index]={...products[index],...p,emoji:products[index].emoji};
  }else{
    products.unshift(p);
  }
  saveProducts();editingSku=null;e.target.reset();document.querySelector("#modalBackdrop").hidden=true;renderInventory();renderAlerts();renderRecommendations();showToast(`${p.name} ${wasEditing?"updated":"added"} to inventory`);
});
document.querySelector("#newOrderBtn").addEventListener("click",()=>showToast("Purchase order workflow opened"));
document.querySelector("#saveSettingsBtn").addEventListener("click",()=>{
  localStorage.setItem("retailiq-settings",JSON.stringify({
    storeName:document.querySelector("#storeNameSetting").value,
    horizon:document.querySelector("#forecastHorizonSetting").value,
    threshold:Number(document.querySelector("#stockThresholdSetting").value)
  }));
  showToast("Settings saved");
});
document.addEventListener("click",e=>{
  const recommendation=e.target.closest("[data-recommend]");
  if(recommendation)showToast(`${recommendation.dataset.recommend}: action added to your queue`);
  const edit=e.target.closest("[data-edit]");
  if(edit){
    const product=products.find(item=>item.sku===edit.dataset.edit);
    if(product)openProductModal(product);
  }
  const remove=e.target.closest("[data-delete]");
  if(remove){
    const product=products.find(item=>item.sku===remove.dataset.delete);
    if(product&&confirm(`Delete ${product.name}?`)){
      products=products.filter(item=>item.sku!==product.sku);
      saveProducts();renderInventory();renderAlerts();showToast(`${product.name} deleted`);
    }
  }
});

const categories=[...new Set(products.map(p=>p.category))];
document.querySelector("#categoryFilter").insertAdjacentHTML("beforeend",categories.map(c=>`<option>${c}</option>`).join(""));
try {
  const settings=JSON.parse(localStorage.getItem("retailiq-settings"));
  if(settings){
    document.querySelector("#storeNameSetting").value=settings.storeName||"Downtown Store";
    document.querySelector("#forecastHorizonSetting").value=settings.horizon||"30 days";
    document.querySelector("#stockThresholdSetting").value=settings.threshold||20;
  }
} catch {}
document.querySelector("#todayLabel").textContent=new Intl.DateTimeFormat("en-US",{weekday:"long",month:"long",day:"numeric"}).format(new Date()).toUpperCase();
renderAlerts();renderRecommendations();renderOrders();renderSuppliers();renderInventory();
drawSalesChart();drawCategoryChart();
let resizeFrame;
window.addEventListener("resize",()=>{
  cancelAnimationFrame(resizeFrame);
  resizeFrame=requestAnimationFrame(()=>{
    drawSalesChart(document.querySelector("#chartRange").value);
    drawCategoryChart();
    if(!document.querySelector("#demandView").hidden)drawForecastChart("forecastChart");
    if(!document.querySelector("#analyticsView").hidden)drawForecastChart("analyticsChart");
  });
});
