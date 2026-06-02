let invoices = JSON.parse(localStorage.getItem('invoices')) || [];

if(invoices.length > 0) {
    const lastInv = invoices[invoices.length - 1];
    document.getElementById('cName').innerText = lastInv.name;
    document.getElementById('cPhone').innerText = "الهاتف: " + lastInv.phone;
    document.getElementById('cAddress').innerText = "العنوان الافتراضي المسجل للشحن: " + lastInv.address;

    const list = document.getElementById('customerOrdersList');
    list.innerHTML = '';
    invoices.forEach(inv => {
        let itemsList = inv.items.map(i => `${i.title} (×${i.qty})`).join('، ');
        list.insertAdjacentHTML('beforeend', `
            <div class="past-order-item">
                <div style="display:flex; justify-content:space-between; font-weight:bold; margin-bottom:8px;">
                    <span>طلب رقم: #${inv.id}</span><span>${inv.date}</span>
                </div>
                <div style="font-size:14px; color:var(--text-muted);">الملابس: ${itemsList}</div>
                <div style="margin-top:8px; font-weight:bold; color:var(--accent);">إجمالي القيمة المدفوعة: $${inv.total}</div>
            </div>
        `);
    });
} else {
    document.getElementById('customerOrdersList').innerHTML = '<p style="color:gray; text-align:center; padding:20px;">لم تقم بأي عمليات شراء بعد.</p>';
}

if (localStorage.getItem('theme') === 'dark') document.body.classList.add('dark-theme');
document.getElementById('darkModeToggle').onclick = function() {
    document.body.classList.toggle('dark-theme');
    localStorage.setItem('theme', document.body.classList.contains('dark-theme') ? 'dark' : 'light');
};