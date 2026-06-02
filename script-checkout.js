let cart = JSON.parse(localStorage.getItem('cart')) || [];
let invoices = JSON.parse(localStorage.getItem('invoices')) || [];
let selectedMethod = "Visa";

const paymentOptions = document.querySelectorAll('.payment-option');
const visaFields = document.getElementById('visaFields');
const vodafoneFields = document.getElementById('vodafoneFields');
const checkoutSummaryList = document.getElementById('checkoutSummaryList');
const subTotalEl = document.getElementById('subTotal');
const taxTotalEl = document.getElementById('taxTotal');
const checkoutTotal = document.getElementById('checkoutTotal');
const invoicesHistoryList = document.getElementById('invoicesHistoryList');
const checkoutForm = document.getElementById('checkoutForm');

paymentOptions.forEach(opt => {
    opt.onclick = function() {
        paymentOptions.forEach(o => o.classList.remove('active'));
        this.classList.add('active');
        selectedMethod = this.getAttribute('data-method');
        if (selectedMethod === "Visa") { visaFields.style.display = "block"; vodafoneFields.style.display = "none"; }
        else { visaFields.style.display = "none"; vodafoneFields.style.display = "block"; }
    }
});

function renderSummary() {
    checkoutSummaryList.innerHTML = '';
    if(cart.length === 0) {
        checkoutSummaryList.innerHTML = '<p style="color:gray; text-align:center;">السلة فارغة.</p>';
        return;
    }
    cart.forEach(item => {
        checkoutSummaryList.insertAdjacentHTML('beforeend', `<div class="checkout-summary-item"><span>${item.title} (×${item.qty})</span><span>$${item.price * item.qty}</span></div>`);
    });
    const sub = cart.reduce((acc, i) => acc + (i.price * i.qty), 0);
    const tax = Math.round(sub * 0.14);
    subTotalEl.innerText = "$" + sub;
    taxTotalEl.innerText = "$" + tax;
    checkoutTotal.innerText = sub + tax + 5;
}

function renderInvoices() {
    invoicesHistoryList.innerHTML = '';
    if(invoices.length === 0) { invoicesHistoryList.innerHTML = '<p style="color:gray; text-align:center;">لا توجد فواتير سابقة.</p>'; return; }
    [...invoices].reverse().forEach(inv => {
        invoicesHistoryList.insertAdjacentHTML('beforeend', `
            <div class="invoice-card">
                <div class="invoice-card-header"><span>فاتورة رقم: #${inv.id}</span><span>${inv.date}</span></div>
                <div><strong>العميل:</strong> ${inv.name}</div>
                <div><strong>المدفوع:</strong> $${inv.total} (${inv.method})</div>
                <button class="btn-print-invoice" onclick="printInvoice(${inv.id})"><i class="fas fa-file-pdf"></i> طباعة وتحميل PDF</button>
            </div>
        `);
    });
}

checkoutForm.onsubmit = function(e) {
    e.preventDefault();
    if(cart.length === 0) { alert("السلة فارغة!"); return; }

    const name = document.getElementById('custName').value.trim();
    const phone = document.getElementById('custPhone').value.trim();
    const address = document.getElementById('custAddress').value.trim();

    if(name.split(' ').length < 2) { alert("يرجى كتابة اسم ثنائي أو ثلاثي."); return; }
    if(!/^01[0125]\d{8}$/.test(phone)) { alert("رقم الهاتف المحمول المصري غير صحيح."); return; }
    if(address.length < 12) { alert("يرجى كتابة العنوان بشكل مفصل ودقيق."); return; }

    if(selectedMethod === "Visa") {
        const cardNum = document.getElementById('cardNum').value.trim();
        if(cardNum.length !== 16 || isNaN(cardNum)) { alert("رقم بطاقة الفيزا يجب أن يكون 16 رقماً."); return; }
    } else {
        const vfPhone = document.getElementById('vfPhone').value.trim();
        if(!/^01[0125]\d{8}$/.test(vfPhone)) { alert("رقم محفظة فودافون كاش المحول منها غير صحيح."); return; }
    }

    const sub = cart.reduce((acc, i) => acc + (i.price * i.qty), 0);
    const tax = Math.round(sub * 0.14);
    
    const newInv = {
        id: Math.floor(100000 + Math.random() * 900000),
        name: name, phone: phone, address: address,
        method: selectedMethod === "Visa" ? "فيزا كارد" : "فودافون كاش",
        subTotal: sub, tax: tax, shipping: 5, total: (sub + tax + 5),
        date: new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        items: [...cart]
    };

    invoices.push(newInv);
    localStorage.setItem('invoices', JSON.stringify(invoices));
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    alert("تم إتمام عمليتك وإصدار الفاتورة الضريبية بنجاح!");
    checkoutForm.reset();
    renderSummary();
    renderInvoices();
};

window.printInvoice = function(id) {
    const inv = invoices.find(i => i.id === id);
    if(!inv) return;
    let rows = "";
    inv.items.forEach(i => { rows += `<tr><td>${i.title}</td><td style="text-align:center;">${i.qty}</td><td>$${i.price}</td><td style="text-align:left;">$${i.price * i.qty}</td></tr>`; });

    const w = window.open('', '_blank', 'width=800,height=700');
    w.document.write(`
        <html lang="ar" dir="rtl">
        <head><meta charset="UTF-8"><title>فاتورة Alaa Store - #${inv.id}</title>
        <style>body { font-family: sans-serif; padding: 30px; direction: rtl; color:#333; } .header { display:flex; justify-content:space-between; border-bottom:3px solid #007bff; padding-bottom:10px; margin-bottom:20px; } .table { width:100%; border-collapse:collapse; margin-top:20px; } .table th, .table td { border-bottom:1px solid #ddd; padding:10px; text-align:right; } .table th { background:#007bff; color:white; } .total-box { float:left; width:250px; margin-top:20px; }</style>
                </head>
        <body>
            <div class="header"><h2>Alaa Store</h2><h3>فاتورة شراء ضريبية</h3></div>
            <p><strong>رقم الفاتورة:</strong> #${inv.id} | <strong>التاريخ:</strong> ${inv.date}</p>
            <p><strong>العميل:</strong> ${inv.name} | <strong>الهاتف:</strong> ${inv.phone}</p>
            <p><strong>العنوان:</strong> ${inv.address}</p>
            <table class="table"><thead><tr><th>المنتج</th><th style="text-align:center;">الكمية</th><th>السعر</th><th style="text-align:left;">الإجمالي</th></tr></thead><tbody>${rows}</tbody></table>
            <div class="total-box">
                <p>الفرعي: $${inv.subTotal}</p><p>الضريبة (14%): $${inv.tax}</p><p>الشحن: $${inv.shipping}</p><hr><h3 style="color:#28a745;">النهائي: $${inv.total}</h3>
            </div>
            <script>window.onload = function() { window.print(); window.close(); }</script>
        </body></html>
    `);
    w.document.close();
};

if (localStorage.getItem('theme') === 'dark') document.body.classList.add('dark-theme');
document.getElementById('darkModeToggle').onclick = function() {
    document.body.classList.toggle('dark-theme');
    localStorage.setItem('theme', document.body.classList.contains('dark-theme') ? 'dark' : 'light');
};

renderSummary();
renderInvoices();