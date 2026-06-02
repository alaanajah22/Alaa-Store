let products = JSON.parse(localStorage.getItem('products')) || [];
let invoices = JSON.parse(localStorage.getItem('invoices')) || [];

const loginOverlay = document.getElementById('loginOverlay');
const adminContent = document.getElementById('adminContent');

if (sessionStorage.getItem('isAdminLogged') === 'true') { loginOverlay.style.display = 'none'; adminContent.style.display = 'block'; updateDashboard(); }

document.getElementById('adminLoginForm').onsubmit = function(e) {
    e.preventDefault();
    if (document.getElementById('adminUser').value.trim() === 'admin' && document.getElementById('adminPass').value === '123') {
        sessionStorage.setItem('isAdminLogged', 'true');
        loginOverlay.style.display = 'none'; adminContent.style.display = 'block'; updateDashboard();
    } else { alert('بيانات المدير خاطئة!'); }
};

document.getElementById('logoutBtn').onclick = function() { sessionStorage.removeItem('isAdminLogged'); window.location.reload(); };

function updateDashboard() {
    document.getElementById('totalProducts').innerText = products.length;
    document.getElementById('totalOrders').innerText = invoices.length;
    document.getElementById('totalSales').innerText = '$' + invoices.reduce((acc, i) => acc + i.total, 0);

    const pTable = document.getElementById('adminProductsTable'); pTable.innerHTML = '';
    products.forEach(p => {
        pTable.insertAdjacentHTML('beforeend', `<tr><td><strong>${p.title}</strong></td><td>${p.category}</td><td>$${p.price}</td><td><button class="btn-delete" onclick="deleteProduct(${p.id})">حذف</button></td></tr>`);
    });

    const oTable = document.getElementById('adminOrdersTable'); oTable.innerHTML = '';
    if(invoices.length === 0) oTable.innerHTML = '<tr><td colspan="5" style="text-align:center; color:gray;">لا توجد فواتير صادرة بعد.</td></tr>';
    [...invoices].reverse().forEach(inv => {
        oTable.insertAdjacentHTML('beforeend', `<tr><td>#${inv.id}</td><td>${inv.name}</td><td>${inv.phone}</td><td>${inv.method}</td><td style="color:#28a745; font-weight:bold;">$${inv.total}</td></tr>`);
    });
}

document.getElementById('addProductForm').onsubmit = function(e) {
    e.preventDefault();
    const title = document.getElementById('pTitle').value.trim();
    const price = parseFloat(document.getElementById('pPrice').value);
    const img = document.getElementById('pImg').value.trim();
    const desc = document.getElementById('pDesc').value.trim();

    if (title.length < 3) { alert("اسم المنتج قصير!"); return; }
    if (isNaN(price) || price <= 0) { alert("أدخل سعر صحيح!"); return; }

    products.push({ id: Date.now(), title, price, category: document.getElementById('pCategory').value, image: img, description: desc });
    localStorage.setItem('products', JSON.stringify(products));
    this.reset(); updateDashboard(); alert("تم إضافة القطعة ومزامنتها بنجاح!");
};

window.deleteProduct = function(id) {
    if(confirm("هل تريد حذف القطعة نهائياً؟")) {
        products = products.filter(p => p.id !== id);
        localStorage.setItem('products', JSON.stringify(products));
        updateDashboard();
    }
};

if (localStorage.getItem('theme') === 'dark') document.body.classList.add('dark-theme');
document.getElementById('darkModeToggle').onclick = function() {
    document.body.classList.toggle('dark-theme');
    localStorage.setItem('theme', document.body.classList.contains('dark-theme') ? 'dark' : 'light');
};