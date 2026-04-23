const RATE = 6.5;
const CO2  = 0.82;

let appliances = [
  { name: 'Air conditioner', watts: 1500, hours: 8 },
  { name: 'Refrigerator',    watts: 150,  hours: 24 },
  { name: 'Washing machine', watts: 500,  hours: 1 },
  { name: 'LED TV',          watts: 80,   hours: 5 },
  { name: 'Water heater',    watts: 2000, hours: 1 },
];

let barChart = null, pieChart = null, lineChart = null;

const PRODUCTS = [
  { name:'Split AC',       model:'Daikin FTKG35',         cat:'cooling',  watts:900,  stars:5, annualKwh:810,  cost:45000, badge:'best' },
  { name:'Split AC',       model:'LG PS-Q18YNZE',         cat:'cooling',  watts:1100, stars:4, annualKwh:990,  cost:38000, badge:'good' },
  { name:'Split AC',       model:'Voltas 183 CZP',        cat:'cooling',  watts:1500, stars:3, annualKwh:1350, cost:30000, badge:'avg'  },
  { name:'Refrigerator',   model:'Samsung RT28T3032S8',   cat:'kitchen',  watts:80,   stars:5, annualKwh:175,  cost:28000, badge:'best' },
  { name:'Refrigerator',   model:'Haier HRB-2764PSG',     cat:'kitchen',  watts:110,  stars:4, annualKwh:240,  cost:22000, badge:'good' },
  { name:'Refrigerator',   model:'Godrej RD EDGE 221',    cat:'kitchen',  watts:150,  stars:3, annualKwh:328,  cost:17000, badge:'avg'  },
  { name:'Washing machine',model:'IFB Senator WXS',       cat:'laundry',  watts:200,  stars:5, annualKwh:73,   cost:42000, badge:'best' },
  { name:'Washing machine',model:'LG FHM1207SDL',         cat:'laundry',  watts:280,  stars:4, annualKwh:102,  cost:32000, badge:'good' },
  { name:'LED bulbs (6pk)',model:'Philips 9W LED set',    cat:'lighting', watts:54,   stars:5, annualKwh:30,   cost:1200,  badge:'best' },
  { name:'LED bulbs (6pk)',model:'Syska SSK-SRL-9W set',  cat:'lighting', watts:60,   stars:4, annualKwh:33,   cost:900,   badge:'good' },
  { name:'LED bulbs (6pk)',model:'Wipro Tejas 9W set',    cat:'lighting', watts:72,   stars:3, annualKwh:40,   cost:750,   badge:'avg'  },
];

function kwh(w,h){ return w * h * 30 / 1000; }
function fmt(n)  { return Math.round(n).toLocaleString('en-IN'); }

function addRow(a){ appliances.push(a || {name:'',watts:100,hours:1}); renderAudit(); }
function removeRow(i){ appliances.splice(i,1); renderAudit(); }

function renderAudit(){
  const list = document.getElementById('appliance-list');
  list.innerHTML = '';
  let totalKwh = 0, totalCost = 0, dailyKwh = 0;
  appliances.forEach((a,i) => {
    const k = kwh(a.watts, a.hours);
    totalKwh  += k;
    totalCost += k * RATE;
    dailyKwh  += a.watts * a.hours / 1000;
    const row = document.createElement('div');
    row.className = 'appliance-row';
    row.innerHTML = `
      <div class="field-wrap">
        <label>Name</label>
        <input type="text" value="${a.name}" placeholder="e.g. Ceiling fan"
          onchange="appliances[${i}].name=this.value; updateSummary()">
      </div>
      <div class="field-wrap">
        <label>Watts</label>
        <input type="number" value="${a.watts}" min="1"
          onchange="appliances[${i}].watts=+this.value; renderAudit()">
      </div>
      <div class="field-wrap">
        <label>Hours/day</label>
        <input type="number" value="${a.hours}" min="0.1" step="0.5"
          onchange="appliances[${i}].hours=+this.value; renderAudit()">
      </div>
      <div class="field-wrap">
        <label>kWh/month</label>
        <input type="text" value="${k.toFixed(1)}" readonly>
      </div>
      <button class="del-btn" onclick="removeRow(${i})">&#x2715;</button>`;
    list.appendChild(row);
  });
  updateMetrics(dailyKwh, totalCost, totalKwh);
  updateCharts(totalKwh);
  updateReport();
}

function updateMetrics(daily, totalCost, totalKwh){
  document.getElementById('m-daily').textContent   = daily.toFixed(1) + ' kWh';
  document.getElementById('m-monthly').textContent = '₹' + fmt(totalCost);
  document.getElementById('m-yearly').textContent  = '₹' + fmt(totalCost * 12);
  document.getElementById('m-co2').textContent     = fmt(totalKwh * 12 * CO2) + ' kg';
  document.getElementById('hs-monthly').textContent = '₹' + fmt(totalCost);
  document.getElementById('hs-kwh').textContent     = totalKwh.toFixed(0);
  document.getElementById('hs-co2').textContent     = fmt(totalKwh * 12 * CO2);
}

function updateSummary(){
  let totalKwh=0, totalCost=0, daily=0;
  appliances.forEach(a => {
    const k = kwh(a.watts,a.hours);
    totalKwh += k; totalCost += k*RATE; daily += a.watts*a.hours/1000;
  });
  updateMetrics(daily, totalCost, totalKwh);
}

function updateCharts(totalKwh){
  const labels = appliances.map((a,i)=>a.name||'Appliance '+(i+1));
  const data   = appliances.map(a=>parseFloat(kwh(a.watts,a.hours).toFixed(1)));
  const maxV   = Math.max(...data,1);
  const barColors = data.map(v => v/maxV>0.6?'#D85A30':v/maxV>0.3?'#BA7517':'#1D9E75');
  const pieColors = ['#1D9E75','#185FA5','#D85A30','#BA7517','#5DCAA5','#7F77DD','#D4537E','#639922','#888780','#EF9F27'];

  if(barChart) barChart.destroy();
  barChart = new Chart(document.getElementById('barChart'),{
    type:'bar',
    data:{ labels, datasets:[{ label:'kWh/month', data, backgroundColor:barColors, borderRadius:5, borderSkipped:false }]},
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{display:false} },
      scales:{
        x:{ ticks:{font:{size:10},maxRotation:30,autoSkip:false}, grid:{display:false} },
        y:{ ticks:{font:{size:10},callback:v=>v+' kWh'}, grid:{color:'rgba(0,0,0,0.04)'} }
      }
    }
  });

  if(pieChart) pieChart.destroy();
  pieChart = new Chart(document.getElementById('pieChart'),{
    type:'doughnut',
    data:{ labels, datasets:[{ data, backgroundColor:pieColors, borderWidth:2, borderColor:'#fff', hoverOffset:6 }]},
    options:{
      responsive:true, maintainAspectRatio:false,
      cutout:'62%',
      plugins:{
        legend:{ position:'right', labels:{ font:{size:10}, padding:10, boxWidth:10 } }
      }
    }
  });
}

function renderCompare(){
  const cat  = document.getElementById('cat-filter').value;
  const sort = document.getElementById('sort-filter').value;
  let list = cat==='all' ? [...PRODUCTS] : PRODUCTS.filter(p=>p.cat===cat);
  if(sort==='efficiency') list.sort((a,b)=>a.watts-b.watts);
  else if(sort==='cost')  list.sort((a,b)=>a.annualKwh-b.annualKwh);
  else                    list.sort((a,b)=>b.stars-a.stars);

  const grid = document.getElementById('compare-grid');
  grid.innerHTML = '';
  list.forEach(p => {
    const annualCost = Math.round(p.annualKwh * RATE);
    const stars = Array.from({length:5},(_,j)=>`<div class="star${j<p.stars?'':' off'}"></div>`).join('');
    const card  = document.createElement('div');
    card.className = 'comp-card' + (p.badge==='best'?' top':'');
    card.innerHTML = `
      <span class="badge ${p.badge}">${p.badge==='best'?'Top rated':p.badge==='good'?'Good pick':'Budget'}</span>
      <div class="comp-name">${p.name}</div>
      <div class="comp-model">${p.model}</div>
      <div class="star-row">${stars}</div>
      <div class="comp-stat"><span>Rated power</span><span>${p.watts} W</span></div>
      <div class="comp-stat"><span>Annual energy</span><span>${p.annualKwh} kWh</span></div>
      <div class="comp-stat"><span>Annual running cost</span><span>₹${fmt(annualCost)}</span></div>
      <div class="comp-stat"><span>Purchase price</span><span>₹${fmt(p.cost)}</span></div>
      <button class="pick-btn" onclick='showSavings(${PRODUCTS.indexOf(p)})'>See savings vs your audit</button>`;
    grid.appendChild(card);
  });
}

function showSavings(idx){
  const p   = PRODUCTS[idx];
  const box = document.getElementById('savings-box');
  const keywords = { cooling:'air', kitchen:'refrig', laundry:'wash', lighting:'light' };
  const kw  = keywords[p.cat] || '';
  const match = appliances.find(a => a.name.toLowerCase().includes(kw));
  let rows = '';
  if(match){
    const curKwh  = kwh(match.watts, match.hours) * 12;
    const saved   = Math.max(0, curKwh - p.annualKwh);
    const saveCost = Math.round(saved * RATE);
    const saveCo2  = Math.round(saved * CO2);
    const payback  = saveCost > 0 ? Math.ceil(p.cost / saveCost) : '—';
    rows = `
      <div class="saving-item"><div class="saving-item-val">${saved.toFixed(0)} kWh</div><div class="saving-item-label">Energy saved / year</div></div>
      <div class="saving-item"><div class="saving-item-val">₹${fmt(saveCost)}</div><div class="saving-item-label">Money saved / year</div></div>
      <div class="saving-item"><div class="saving-item-val">${saveCo2} kg</div><div class="saving-item-label">CO₂ reduced / year</div></div>
      <div class="saving-item"><div class="saving-item-val">${payback} yrs</div><div class="saving-item-label">Payback period</div></div>`;
  } else {
    rows = `
      <div class="saving-item"><div class="saving-item-val">${p.annualKwh} kWh</div><div class="saving-item-label">Annual energy use</div></div>
      <div class="saving-item"><div class="saving-item-val">₹${fmt(p.annualKwh*RATE)}</div><div class="saving-item-label">Annual running cost</div></div>
      <div class="saving-item"><div class="saving-item-val">${Math.round(p.annualKwh*CO2)} kg</div><div class="saving-item-label">CO₂ / year</div></div>
      <div class="saving-item"><div class="saving-item-val">5 &#9733;</div><div class="saving-item-label">Energy star rating</div></div>`;
  }
  box.style.display = 'block';
  box.innerHTML = `<div class="savings-title">Savings estimate — ${p.name} · ${p.model}</div><div class="savings-grid">${rows}</div>`;
  box.scrollIntoView({ behavior:'smooth', block:'nearest' });
}

function updateReport(){
  const tbody = document.getElementById('report-body');
  let totalKwh = 0, totalCost = 0;
  appliances.forEach(a => { totalKwh += kwh(a.watts,a.hours); totalCost += kwh(a.watts,a.hours)*RATE; });

  tbody.innerHTML = '';
  appliances.forEach(a => {
    const k    = kwh(a.watts,a.hours);
    const c    = Math.round(k * RATE);
    const pct  = totalKwh > 0 ? Math.round(k/totalKwh*100) : 0;
    const cls  = a.watts>1000?'hi':a.watts>400?'md':'';
    const pill = a.watts>1000?'<span class="pill high">High draw</span>':a.watts>400?'<span class="pill med">Medium</span>':'<span class="pill eff">Efficient</span>';
    const rec  = a.watts>1000?'Consider upgrade':'Performing well';
    const tr   = document.createElement('tr');
    tr.innerHTML=`
      <td><strong>${a.name||'Appliance'}</strong></td>
      <td>${a.watts} W</td>
      <td>₹${fmt(c)}</td>
      <td><span class="bar-track"><span class="bar-fill ${cls}" style="width:${pct}%"></span></span>${pct}%</td>
      <td>${pill}</td>
      <td style="font-size:12px;color:#5F5E5A">${rec}</td>`;
    tbody.appendChild(tr);
  });

  const potSave = Math.round(totalCost * 0.28);
  document.getElementById('r-count').textContent   = appliances.length;
  document.getElementById('r-monthly').textContent = '₹' + fmt(totalCost);
  document.getElementById('r-save').textContent    = '₹' + fmt(potSave);
  document.getElementById('r-co2').textContent     = fmt(totalKwh * 12 * CO2 * 0.28) + ' kg';

  updateLineChart(totalCost);
}

function updateLineChart(monthlyCost){
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const seasonal = [1.0,0.95,1.0,1.1,1.2,1.35,1.3,1.25,1.1,1.0,0.9,0.95];
  const data = seasonal.map(f => Math.round(monthlyCost * f));
  if(lineChart) lineChart.destroy();
  lineChart = new Chart(document.getElementById('lineChart'),{
    type:'line',
    data:{
      labels: months,
      datasets:[{
        label:'Monthly cost (₹)',
        data,
        borderColor:'#1D9E75',
        backgroundColor:'rgba(29,158,117,0.08)',
        borderWidth:2,
        tension:0.35,
        fill:true,
        pointBackgroundColor:'#1D9E75',
        pointRadius:4,
      }]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{display:false} },
      scales:{
        x:{ ticks:{font:{size:10}}, grid:{display:false} },
        y:{ ticks:{font:{size:10}, callback:v=>'₹'+v.toLocaleString('en-IN')}, grid:{color:'rgba(0,0,0,0.04)'} }
      }
    }
  });
}

function switchTab(id, btn){
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t=>t.classList.remove('active'));
  document.getElementById('panel-'+id).classList.add('active');
  btn.classList.add('active');
  if(id==='compare'){ renderCompare(); }
  if(id==='report') { updateReport(); }
}

renderAudit();
