
const app = {
    state: {
        isLoggedIn: false,
        isLoggedIn: false,
        activeTab: 'dashboard',
        chartPeriod: 'hour'
    },

    routes: [
        { id: 'dashboard', label: 'Tổng quan', icon: 'layout-dashboard' },
        { id: 'green', label: 'Giám sát Năng lượng', icon: 'leaf' },
        { id: 'cost', label: 'Tối ưu Chi phí', icon: 'calculator' },
        { id: 'inventory', label: 'Kho hàng', icon: 'package' },
        { id: 'outbound', label: 'Xuất kho', icon: 'truck' },
        { id: 'settings', label: 'Cấu hình', icon: 'settings' }
    ],



    login(e) {
        e.preventDefault();
        console.log('Login');
        this.state.isLoggedIn = true;
        document.getElementById('landing-page').classList.add('hidden');
        document.getElementById('app').classList.remove('hidden');
        this.navigateTo('dashboard');
    },

    logout() {
        this.state.isLoggedIn = false;
        localStorage.removeItem('isLoggedIn');
        document.getElementById('landing-page').classList.remove('hidden');
        document.getElementById('app').classList.add('hidden');
    },

    navigateTo(tabId) {
        const isOutboundPage = window.location.href.includes('outbound.html');

        // Case 1: Going TO Outbound
        if (tabId === 'outbound') {
            if (!isOutboundPage) {
                window.location.href = 'outbound.html';
            }
            return;
        }

        // Case 2: Going FROM Outbound to Dashboard/Other
        if (isOutboundPage) {
            window.location.href = `index.html?tab=${tabId}`;
            return;
        }

        // Case 3: Standard SPA navigation (index.html)
        this.state.activeTab = tabId;

        // Update Sidebar UI
        this.renderSidebar();

        // Update Header Title
        const currentRoute = this.routes.find(r => r.id === tabId);
        if (currentRoute) {
            document.getElementById('current-page-title').textContent = currentRoute.label;
        }

        // Show/Hide Screens
        const screens = ['dashboard', 'green', 'cost', 'inventory', 'settings'];
        screens.forEach(id => {
            const el = document.getElementById(`screen-${id}`);
            if (id === tabId) {
                el.classList.remove('hidden');
            } else {
                el.classList.add('hidden');
            }
        });

        // Re-init icons for new content
        lucide.createIcons();

        // Trigger Animations
        if (tabId === 'green') {
            this.startGreenAnimations();
        }
    },

    renderSidebar() {
        const navContainer = document.getElementById('sidebar-nav');
        if (!navContainer) return;

        navContainer.innerHTML = '';

        this.routes.forEach(route => {
            const isActive = this.state.activeTab === route.id;
            const btn = document.createElement('button');

            // Base classes
            let classes = "w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ";

            // Conditional styling based on active state
            if (isActive) {
                classes += "bg-blue-500/20 text-blue-400";
                // Inline style replacement for specific colors
                btn.style.color = '#57CBCC';
                btn.style.backgroundColor = 'rgba(87, 203, 204, 0.1)';
            } else {
                classes += "text-slate-400 hover:text-white hover:bg-slate-800";
            }

            btn.className = classes;
            btn.onclick = () => this.navigateTo(route.id);

            btn.innerHTML = `
                <i data-lucide="${route.icon}" class="w-5 h-5"></i>
                <span class="font-medium">${route.label}</span>
            `;

            navContainer.appendChild(btn);
        });

        lucide.createIcons();
    },

    // Initialize app
    init: () => {
        // Safe check for Outbound Page to prevent infinite loop
        if (window.location.href.includes('outbound.html')) {
            app.state.activeTab = 'outbound';
            app.renderSidebar();
            lucide.createIcons();
            // Optional: Check login state here if needed
            return;
        }

        if (localStorage.getItem('isLoggedIn') === 'true') {
            app.state.isLoggedIn = true;
            const landing = document.getElementById('landing-page');
            const mainApp = document.getElementById('app');

            if (landing) landing.classList.add('hidden');
            if (mainApp) mainApp.classList.remove('hidden');

            // Check for URL param 'tab'
            const urlParams = new URLSearchParams(window.location.search);
            const tabParam = urlParams.get('tab');

            if (tabParam && ['dashboard', 'green', 'cost', 'inventory', 'settings'].includes(tabParam)) {
                app.navigateTo(tabParam);
            } else {
                app.navigateTo('dashboard');
            }
        } else {
            // Check for failsafe login param from auth.html
            const urlParams = new URLSearchParams(window.location.search);
            if (urlParams.get('login') === 'success') {
                localStorage.setItem('isLoggedIn', 'true');
                window.location.href = 'index.html'; // Reload to apply clean state
            }
        }

        app.renderSidebar();
        lucide.createIcons();
    },

    // Modals
    openModal: (modalId) => {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
            // Re-initialize icons if they are inside the modal (optional, but good practice if content was dynamic)
            lucide.createIcons();
        }
    },
    closeModal: (modalId) => {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
        }
    },

    // Settings Tabs
    // Settings Tabs
    switchSettingsTab: (tabName) => {
        // 1. Hide all tab content
        const tabs = ['alert', 'energy', 'users'];
        tabs.forEach(t => {
            const content = document.getElementById(`tab-${t}`);
            const btn = document.getElementById(`tab-btn-${t}`);

            if (content) content.classList.add('hidden');

            // Reset button styles
            if (btn) {
                // Reset to unselected state
                btn.className = 'pb-3 text-sm font-medium text-slate-400 hover:text-white transition-colors flex items-center';
            }
        });

        // 2. Show active tab content
        const activeContent = document.getElementById(`tab-${tabName}`);
        if (activeContent) activeContent.classList.remove('hidden');

        // 3. Highlight active button
        const activeBtn = document.getElementById(`tab-btn-${tabName}`);
        if (activeBtn) {
            // Set to selected state
            activeBtn.className = 'pb-3 text-sm font-bold text-[#57CBCC] border-b-2 border-[#57CBCC] transition-colors flex items-center';
        }
    },


    // User Role Helper
    updateRoleDesc: () => {
        const select = document.getElementById('role-select');
        const descDiv = document.getElementById('role-desc');

        if (select && descDiv) {
            if (select.value === 'sme') {
                descDiv.innerHTML = `
                    <div class="font-bold text-white mb-1">Các vai trò khả dụng:</div>
                    <ul class="list-disc pl-4 space-y-1">
                        <li>Nhân viên Kho (Mobile App Only)</li>
                        <li>Quản lý Kho (Manager)</li>
                    </ul>
                `;
            } else {
                descDiv.innerHTML = `
                    <div class="font-bold text-white mb-1" > Các vai trò khả dụng:</div>
                        <ul class="list-disc pl-4 space-y-1">
                            <li>Kỹ sư Vận hành (AS/RS Control)</li>
                            <li>Trưởng bộ phận Logistics</li>
                            <li>Giám đốc Chuỗi cung ứng</li>
                        </ul>
                `;
            }
        }
    },

    // Add User Logic
    addUser: () => {
        const nameInput = document.getElementById('input-user-name');
        const emailInput = document.getElementById('input-user-email');
        const roleSelect = document.getElementById('role-select');

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();

        if (!name || !email) {
            alert("Vui lòng nhập đầy đủ Họ tên và Email!");
            return;
        }

        const roleText = roleSelect.value === 'sme' ? 'Module SME' : 'Module Enterprise';
        const roleBadge = roleSelect.value === 'sme'
            ? '<span class="px-2 py-1 bg-blue-900/40 text-blue-300 border border-blue-500/30 rounded text-xs">Quản lý Kho</span>'
            : '<span class="px-2 py-1 bg-purple-900/40 text-purple-300 border border-purple-500/30 rounded text-xs">Kỹ sư vận hành</span>';
        const moduleText = roleSelect.value === 'sme' ? 'SME Standard' : '<span class="font-bold text-purple-400">Enterprise</span>';

        // Find Table Body (in Settings Tab)
        // Note: The table body doesn't have an ID, so we target it relative to the tab
        // Or cleaner: Add ID to tbody in HTML.
        // For now, let's look for the table inside #tab-users
        // Find Table Body (in Settings Tab)
        const tbody = document.getElementById('user-table-body') || document.querySelector('#tab-users tbody');

        if (tbody) {
            const newRow = document.createElement('tr');
            newRow.className = 'hover:bg-slate-800/50 transition-colors group animate-fade-in';
            newRow.innerHTML = `
                    <td class="px-6 py-4 font-bold text-white" > ${name}</td>
                <td class="px-6 py-4">${email}</td>
                <td class="px-6 py-4">${roleBadge}</td>
                <td class="px-6 py-4"><span class="flex items-center text-green-400 text-xs"><div class="w-2 h-2 rounded-full bg-green-500 mr-2"></div> Active</span></td>
                <td class="px-6 py-4 text-right opacity-50 group-hover:opacity-100 transition-opacity">
                    <button class="hover:text-blue-400"><i data-lucide="edit" class="w-4 h-4"></i></button>
                </td>
                `;
            tbody.appendChild(newRow);

            // Re-init icons for new row
            lucide.createIcons();

            // Close & Reset
            app.closeModal('modal-user');

            // Show alert
            /* // turbo-ignore */
            alert(`Thêm nhân sự mới thành công: ban ${name} !`);

            // Clear inputs
            nameInput.value = '';
            emailInput.value = '';
            nameInput.value = '';
            emailInput.value = '';
            alert(`Đã thêm nhân sự "${name}" thành công!`);
        }
    },

    // Cost Engine Logic
    analyzeCost: () => {
        // Show Loading
        document.getElementById('cost-loading').classList.remove('hidden');

        // Simulate API/AI Calculation
        setTimeout(() => {
            document.getElementById('cost-loading').classList.add('hidden');

            const area = parseInt(document.getElementById('cost-input-area').value);
            const staff = parseInt(document.getElementById('cost-input-staff').value);
            const salary = parseInt(document.getElementById('cost-input-salary').value);
            const damageRate = parseInt(document.getElementById('cost-input-damage').value); // percent

            // Logic to Determine Solution Tier
            const recTitle = document.getElementById('rec-title');
            const recDesc = document.getElementById('rec-desc');
            const box = document.getElementById('recommendation-box');

            // Simple logic: < 1000m2 -> Tier 2, > 5000 -> Tier 1, else Tier 1.5
            let tier = '';
            let savings = 0;
            let roi = 0;

            if (area < 1000) {
                // Tier 2: SME (Manual + App)
                tier = 'SME';
                recTitle.innerHTML = `Đề xuất giải pháp <span class="text-green-400" > Tier 2: SMART E - SME</span> `;
                recDesc.innerHTML = `Công nghệ: <span class="text-white font-medium">Mobile App + Barcode</span>.Tối ưu cho kho nhỏ ${area}m2.`;
                box.className = "bg-green-900/20 border border-green-500/50 rounded-lg p-4 flex items-start space-x-4 transition-all duration-500";

                // Calculate Savings (Simple formula)
                // Assume 20% efficiency gain in labor, 50% reduction in damage
                const laborSaving = staff * salary * 0.2;
                // Assume avg inventory value based on area
                const inventoryValue = area * 1000000; // 1M per m2
                const damageSaving = inventoryValue * (damageRate / 100) * 0.5;
                savings = laborSaving + damageSaving;
                roi = 1.5 + (Math.random()); // fake roi 1.5 - 2.5 months
            } else if (area > 5000) {
                // Tier 1: Enterprise (Robot)
                tier = 'ENTERPRISE';
                recTitle.innerHTML = `Đề xuất giải pháp <span class="text-purple-400" > Tier 1: SMART ENTERPRISE</span> `;
                recDesc.innerHTML = `Công nghệ: <span class="text-white font-medium">AS/RS Robots + AI</span>. Tự động hóa hoàn toàn cho kho ${area} m2.`;
                box.className = "bg-purple-900/20 border border-purple-500/50 rounded-lg p-4 flex items-start space-x-4 transition-all duration-500";

                const laborSaving = staff * salary * 0.8; // Robots replace 80% labor
                const inventoryValue = area * 2000000; // High density
                const damageSaving = inventoryValue * (damageRate / 100) * 0.9; // 90% reduction
                savings = laborSaving + damageSaving;
                roi = 12 + (Math.random() * 6); // 12-18 months
            } else {
                // Tier 1.5: Hybrid
                tier = 'HYBRID';
                recTitle.innerHTML = `Đề xuất giải pháp <span class="text-blue-400" > Tier 1.5: HYBRID</span> `;
                recDesc.innerHTML = `Công nghệ: <span class="text-white font-medium">WMS + Conveyor</span>. Tối ưu ROI cho kho ${area} m2.`;
                box.className = "bg-blue-900/20 border border-blue-500/50 rounded-lg p-4 flex items-start space-x-4 transition-all duration-500";

                const laborSaving = staff * salary * 0.4;
                const inventoryValue = area * 1000000;
                const damageSaving = inventoryValue * (damageRate / 100) * 0.7;
                savings = laborSaving + damageSaving;
                roi = 3 + (Math.random() * 3); // 3-6 months
            }

            // Update UI
            document.getElementById('kpi-savings').textContent = savings.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
            document.getElementById('kpi-roi').textContent = roi.toFixed(1) + " Tháng";

        }, 1500);
    },

    // Animation for Green Monitor
    startGreenAnimations: () => {
        // Tree Counter
        const TREE_TARGET = 50;
        const duration = 2000; // ms
        const element = document.getElementById('tree-counter');

        if (!element) return;

        let startTime = null;
        const step = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            element.textContent = Math.floor(progress * TREE_TARGET);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    },

    // General Warehouse Update: Dummy API Data
    inventoryData: [
        {
            sku: 'VNM-01',
            name: 'Sữa tươi Vinamilk',
            category: 'FMCG',
            strategy: 'FEFO',
            location: 'A-05-02',
            qty: 500,
            date: '2025-12-20', // Expire Date
            status: 'danger',
            thresholds: { warning_type: 'EXPIRATION_DATE', danger_days: 10 }
        },
        {
            sku: 'NES-02',
            name: 'Cà phê hòa tan G7',
            category: 'FMCG',
            strategy: 'FEFO',
            location: 'A-04-01',
            qty: 200,
            date: '2026-03-15',
            status: 'safe',
            thresholds: { warning_type: 'EXPIRATION_DATE', danger_days: 10 }
        },
        {
            sku: 'LOG-M3',
            name: 'Chuột không dây Logitech',
            category: 'Electronics',
            strategy: 'FIFO',
            location: 'B-12-01',
            qty: 120,
            date: '2024-06-01', // Import Date (Aging)
            status: 'warning', // Aging warning
            thresholds: { warning_type: 'AGING_STOCK', danger_days: 180 }
        },
        {
            sku: 'SAM-T5',
            name: 'Ổ cứng SSD Samsung 1TB',
            category: 'Electronics',
            strategy: 'FIFO',
            location: 'B-08-04',
            qty: 50,
            date: '2024-11-20',
            status: 'safe',
            thresholds: { warning_type: 'AGING_STOCK', danger_days: 180 }
        },
        {
            sku: 'UNI-TS',
            name: 'Áo thun Uniqlo Basic',
            category: 'Fashion',
            strategy: 'FIFO',
            location: 'C-01-02',
            qty: 1000,
            date: '2024-01-10', // Long aging
            status: 'danger',
            thresholds: { warning_type: 'AGING_STOCK', danger_days: 180 }
        }
    ],

    // Render Inventory Table
    renderInventory: (data = app.inventoryData) => {
        const tbody = document.getElementById('inventory-table-body');
        if (!tbody) return;

        tbody.innerHTML = '';

        data.forEach(item => {
            let statusHtml = '';

            if (item.strategy === 'FEFO') {
                // EXPIRE DATE LOGIC
                // Format: HSD: dd/mm/yyyy
                if (item.status === 'danger') {
                    statusHtml = `
    <div class="flex items-center text-red-500 font-bold" >
        <div class="w-2 h-2 rounded-full bg-red-500 mr-2 animate-pulse"></div>
HSD: ${app.formatDate(item.date)}
                        </div>
    <span class="text-[10px] text-red-400 italic block mt-1">Sắp hết hạn</span>
`;
                } else if (item.status === 'warning') {
                    statusHtml = `
    <div class="flex items-center text-yellow-500 font-bold" >
        <div class="w-2 h-2 rounded-full bg-yellow-500 mr-2"></div>
HSD: ${app.formatDate(item.date)}
                        </div>
    `;
                } else {
                    statusHtml = `
    <div class="flex items-center text-green-500 font-bold" >
        <div class="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
HSD: ${app.formatDate(item.date)}
                        </div>
    `;
                }
            } else {
                // AGING/FIFO LOGIC
                // Calculate days in stock
                const days = Math.floor((new Date() - new Date(item.date)) / (1000 * 60 * 60 * 24));

                // Format: Lưu kho: X ngày
                if (item.status === 'danger' || days > 180) {
                    statusHtml = `
    <div class="flex items-center text-slate-400 font-medium" >
        <div class="w-2 h-2 rounded-full bg-slate-500 mr-2"></div>
                            Lưu kho: ${days} ngày
                        </div>
    <span class="text-[10px] text-yellow-500 italic block mt-1">Hàng tồn đọng (Aging)</span>
`;
                } else if (item.status === 'warning') {
                    statusHtml = `
    <div class="flex items-center text-yellow-500 font-medium" >
        <div class="w-2 h-2 rounded-full bg-yellow-500 mr-2"></div>
                            Lưu kho: ${days} ngày
                        </div>
    <span class="text-[10px] text-yellow-500 italic block mt-1">Cảnh báo lưu kho</span>
`;
                } else {
                    statusHtml = `
    <div class="flex items-center text-slate-400" >
        <div class="w-2 h-2 rounded-full bg-blue-500 mr-2"></div>
                            Lưu kho: ${days} ngày
                        </div>
    `;
                }
            }

            // Strategy Badge Color
            const strategyClass = item.strategy === 'FEFO'
                ? 'bg-red-900/20 text-red-400 border border-red-500/30'
                : 'bg-blue-900/20 text-blue-400 border border-blue-500/30';

            const row = `
    <tr class="hover:bg-slate-800/50 transition-colors group border-b border-slate-800/50" >
                    <td class="px-6 py-4">
                        <div class="font-bold text-white">${item.sku}</div>
                        <div class="text-xs text-slate-500">${item.name}</div>
                    </td>
                    <td class="px-6 py-4">
                        <span class="px-2 py-1 bg-slate-800 rounded text-xs font-mono text-slate-300 border border-slate-700">${item.category}</span>
                    </td>
                     <td class="px-6 py-4">
                        <span class="px-2 py-1 ${strategyClass} rounded text-xs font-bold">${item.strategy}</span>
                    </td>
                    <td class="px-6 py-4 font-mono">${item.qty.toLocaleString()}</td>
                    <td class="px-6 py-4">
                        ${statusHtml}
                    </td>
                    <td class="px-6 py-4 text-right space-x-2 opacity-50 group-hover:opacity-100 transition-opacity">
                        <button onclick="app.openModal('modal-barcode')" class="text-slate-400 hover:text-blue-400" title="In mã vạch"><i data-lucide="printer" class="w-4 h-4"></i></button>
                        <button class="text-slate-400 hover:text-blue-400" title="Cấu hình SKU" onclick="app.openSkuConfig('${item.sku}')"><i data-lucide="settings" class="w-4 h-4"></i></button>
                    </td>
                </tr>
    `;
            tbody.innerHTML += row;
        });

        lucide.createIcons();
    },

    // Dynamic SKU Configuration Logic
    openSkuConfig: (sku) => {
        const item = app.inventoryData.find(i => i.sku === sku);
        if (!item) return;

        // Set Title
        document.getElementById('sku-config-title').innerText = `${item.name} (${item.sku})`;

        // Reset & Populate Form (Mock Logic: Check if overrides exist)
        // In a real app, check item.config_overrides
        // Demo: Assume VNM-01 has FEFO override

        const isVnm01 = sku.includes('VNM');

        // FEFO Toggle
        const fefoToggle = document.getElementById('override-fefo');
        const fefoInputDiv = document.getElementById('config-fefo-input');
        fefoToggle.checked = isVnm01; // Demo: VNM-01 has override
        if (isVnm01) {
            fefoInputDiv.classList.remove('hidden');
            document.getElementById('input-fefo-days').value = 5; // Demo value
        } else {
            fefoInputDiv.classList.add('hidden');
            document.getElementById('input-fefo-days').value = 30; // Default
        }

        // Safety Stock Toggle
        const stockToggle = document.getElementById('override-stock');
        const stockInputDiv = document.getElementById('config-stock-input');
        stockToggle.checked = false; // Default off
        stockInputDiv.classList.add('hidden');
        document.getElementById('input-stock-qty').value = 100;

        app.openModal('modal-sku-config');
    },

    toggleSkuConfig: (type) => {
        const toggle = document.getElementById(`override - ${type} `);
        const inputDiv = document.getElementById(`config - ${type} -input`);

        if (toggle.checked) {
            inputDiv.classList.remove('hidden');
        } else {
            inputDiv.classList.add('hidden');
        }
    },

    saveSkuConfig: () => {
        // Logic to save config to backend or local state
        // For demo, just close and show alert
        alert("Đã lưu thiết lập cấu hình riêng cho SKU này!");
        app.closeModal('modal-sku-config');
    },

    // Filter & Search Logic
    setupInventoryListeners: () => {
        const searchInput = document.getElementById('inventory-search');
        const filterCat = document.getElementById('inventory-filter-category');
        const filterStatus = document.getElementById('inventory-filter-status');

        const applyFilters = () => {
            const term = searchInput.value.toLowerCase();
            const cat = filterCat.value;
            const status = filterStatus.value;

            const filtered = app.inventoryData.filter(item => {
                const matchSearch = item.name.toLowerCase().includes(term) || item.sku.toLowerCase().includes(term);
                const matchCat = cat === 'all' || item.category === cat;
                const matchStatus = status === 'all' || item.status === status; // Simple status match
                return matchSearch && matchCat && matchStatus;
            });
            app.renderInventory(filtered);
        };

        if (searchInput) searchInput.addEventListener('input', applyFilters);
        if (filterCat) filterCat.addEventListener('change', applyFilters);
        if (filterStatus) filterStatus.addEventListener('change', applyFilters);
    },

    // Modal Strategy Toggle
    toggleStrategyFields: () => {
        const strategy = document.getElementById('modal-sku-strategy').value;
        const fefoField = document.getElementById('field-fefo-config');
        const fifoField = document.getElementById('field-fifo-config');

        if (strategy === 'FEFO') {
            fefoField.classList.remove('hidden');
            fifoField.classList.add('hidden');
        } else {
            fefoField.classList.add('hidden');
            fifoField.classList.remove('hidden');
        }
    },

    // Render Heatmap (New Feature)
    renderHeatmap: () => {
        const grid = document.getElementById('warehouse-heatmap');
        if (!grid) return;

        grid.innerHTML = '';

        // 5x3 Grid (15 slots) for demo
        const slots = [
            { id: 'A01', status: 'safe' }, { id: 'A02', status: 'safe' }, { id: 'A03', status: 'danger' }, { id: 'A04', status: 'safe' }, { id: 'A05', status: 'empty' },
            { id: 'B01', status: 'warning' }, { id: 'B02', status: 'safe' }, { id: 'B03', status: 'safe' }, { id: 'B04', status: 'safe' }, { id: 'B05', status: 'empty' },
            { id: 'C01', status: 'empty' }, { id: 'C02', status: 'empty' }, { id: 'C03', status: 'safe' }, { id: 'C04', status: 'danger' }, { id: 'C05', status: 'safe' },
        ];

        slots.forEach(slot => {
            let colorClass = 'bg-slate-800 text-slate-500';
            let animateClass = '';

            if (slot.status === 'danger') {
                colorClass = 'bg-red-900/50 border border-red-500 text-red-500 font-bold';
                animateClass = 'animate-pulse';
            } else if (slot.status === 'warning') {
                colorClass = 'bg-yellow-900/50 border border-yellow-500 text-yellow-500 font-bold';
            } else if (slot.status === 'safe') {
                colorClass = 'bg-slate-700 hover:bg-slate-600 text-slate-300';
            }

            const cell = `
    <div class="aspect-square rounded ${colorClass} ${animateClass} flex items-center justify-center text-[10px] cursor-pointer transition-colors" title = "Slot ${slot.id}: ${slot.status.toUpperCase()}" >
        ${slot.id}
                </div>
    `;
            grid.innerHTML += cell;
        });
    },

    // ==========================================
    // BULK IMPORT LOGIC (EXCEL)
    // ==========================================

    switchInboundTab: (tab) => {
        const manualTab = document.getElementById('inbound-manual');
        const excelTab = document.getElementById('inbound-excel');
        const btnManual = document.getElementById('tab-inbound-manual');
        const btnExcel = document.getElementById('tab-inbound-excel');

        const footerBtnManual = document.getElementById('btn-inbound-manual');
        const footerBtnExcel = document.getElementById('btn-inbound-excel');

        if (tab === 'manual') {
            manualTab.classList.remove('hidden');
            excelTab.classList.add('hidden');

            btnManual.classList.add('text-blue-400', 'border-b-2', 'border-blue-400');
            btnManual.classList.remove('text-slate-400');
            btnExcel.classList.remove('text-blue-400', 'border-b-2', 'border-blue-400');
            btnExcel.classList.add('text-slate-400');

            footerBtnManual.classList.remove('hidden');
            footerBtnExcel.classList.add('hidden');
        } else {
            manualTab.classList.add('hidden');
            excelTab.classList.remove('hidden');

            btnExcel.classList.add('text-blue-400', 'border-b-2', 'border-blue-400');
            btnExcel.classList.remove('text-slate-400');
            btnManual.classList.remove('text-blue-400', 'border-b-2', 'border-blue-400');
            btnManual.classList.add('text-slate-400');

            footerBtnManual.classList.add('hidden');
            footerBtnExcel.classList.remove('hidden');
        }
    },

    triggerFileUpload: () => {
        document.getElementById('excel-upload-input').click();
    },

    handleExcelUpload: (input) => {
        const file = input.files[0];
        if (!file) return;

        // Mock Loading
        const previewArea = document.getElementById('excel-preview-area');
        previewArea.classList.remove('hidden');

        // Mock Data Parsing
        const mockData = [
            { sku: 'VNM-01', name: 'Sữa tươi 100% (1L)', qty: 500, exp: '20/12/2025', status: 'valid' },
            { sku: 'NES-02', name: 'Cafe G7 3in1', qty: 200, exp: '01/01/2026', status: 'valid' },
            { sku: 'VNM-02', name: 'Sữa Ông Thọ', qty: 150, exp: '15/10/2025', status: 'valid' },
            { sku: 'ERR-99', name: 'Bánh Kinh Đô', qty: 0, exp: 'N/A', status: 'invalid', error: 'Lỗi: Mã SKU không tồn tại' },
            { sku: 'COC-01', name: 'Coca Cola Zero', qty: 1000, exp: '10/10/2025', status: 'valid' }
        ];

        // Update Total
        document.getElementById('excel-total-rows').innerText = '5';

        // Render Table
        const tbody = document.getElementById('excel-preview-body');
        tbody.innerHTML = '';

        mockData.forEach((row, index) => {
            // FEFO Check
            let fefoStatus = { valid: true };
            if (row.exp && row.exp !== 'N/A') {
                // Convert DD/MM/YYYY to YYYY-MM-DD for constructor
                const parts = row.exp.split('/');
                const isoDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
                fefoStatus = app.checkInboundSKU(row.sku, isoDate);
            }

            // Combine statuses
            let finalStatusHTML = '';
            if (row.status === 'invalid') {
                finalStatusHTML = `<span class="text-red-500 font-bold">${row.error}</span>`;
            } else if (!fefoStatus.valid) {
                finalStatusHTML = `<span class="text-yellow-500 font-bold flex items-center"><i data-lucide="alert-triangle" class="w-3 h-3 mr-1"></i> ${fefoStatus.message}</span>`;
            } else {
                finalStatusHTML = `<span class="text-green-400">Hợp lệ</span>`;
            }

            const tr = `
                <tr class="hover:bg-slate-800 transition-colors">
                    <td class="px-3 py-2 border-b border-slate-800 text-slate-500">${index + 1}</td>
                    <td class="px-3 py-2 border-b border-slate-800 font-mono text-white">${row.sku}</td>
                    <td class="px-3 py-2 border-b border-slate-800">${row.name}</td>
                    <td class="px-3 py-2 border-b border-slate-800 font-bold text-white">${row.qty}</td>
                    <td class="px-3 py-2 border-b border-slate-800">${row.exp}</td>
                    <td class="px-3 py-2 border-b border-slate-800">${finalStatusHTML}</td>
                </tr>
            `;
            tbody.innerHTML += tr;
        });

        // Show AI Suggestion (Smart Put-away)
        setTimeout(() => {
            document.getElementById('ai-allocation-msg').classList.remove('hidden');
        }, 800);
    },

    processExcelImport: () => {
        // Validation check
        // For demo, just success
        const btn = document.getElementById('btn-inbound-excel');
        const originalText = btn.innerText;
        btn.innerText = "Đang xử lý...";

        setTimeout(() => {
            alert("Đã nhập kho thành công 700 sản phẩm!\nCác sản phẩm lỗi đã được bỏ qua.");
            btn.innerText = originalText;
            app.closeModal('modal-inbound');
            app.renderInventory(app.inventoryData); // Refresh
        }, 1500);
    },

    // ==========================================
    // OUTBOUND LOGIC
    // ==========================================

    createOutboundOrder: () => {
        // Mock Validation: Check if Quantity > Stock
        // Warning: This logic assumes specific DOM structure from outbound.html
        // In a real app, bind variable using framework

        // Let's assume user entered 600 while stock is 500
        // For demo, we just show a success alert or error based
        const customer = document.getElementById('outbound-customer').value;
        // formatted date

        if (!customer) {
            alert("Vui lòng chọn khách hàng!");
            return;
        }

        // Mock API Call simulation
        const btn = document.querySelector('#modal-outbound-create button.bg-amber-600');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i data-lucide="loader-2" class="w-4 h-4 mr-2 animate-spin"></i> Đang tạo...';
        btn.disabled = true;

        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.disabled = false;

            // Add new row to table
            const tbody = document.getElementById('outbound-table-body');
            if (tbody) {
                const newId = 'SO-2024-' + (Math.floor(Math.random() * 900) + 100);
                const newRow = `
                 <tr class="hover:bg-slate-800/50 transition-colors group animate-fade-in bg-amber-900/10">
                    <td class="px-6 py-4 font-mono font-bold text-amber-500">${newId}</td>
                    <td class="px-6 py-4 font-medium text-white">${customer}</td>
                    <td class="px-6 py-4">50</td>
                    <td class="px-6 py-4">
                        <div class="flex items-center gap-2">
                            <div class="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
                                <div class="h-full bg-slate-600 w-[0%]"></div>
                            </div>
                            <span class="text-xs font-mono text-slate-500">0%</span>
                        </div>
                    </td>
                    <td class="px-6 py-4">28/12/2025</td>
                    <td class="px-6 py-4"><span class="px-2 py-1 bg-slate-700 text-slate-300 border border-slate-600 rounded text-xs font-bold">New</span></td>
                    <td class="px-6 py-4 text-right">
                        <button class="text-slate-500 hover:text-white transition-colors"><i data-lucide="more-horizontal" class="w-5 h-5"></i></button>
                    </td>
                </tr>
                `;
                tbody.insertAdjacentHTML('afterbegin', newRow);
                lucide.createIcons();
                app.closeModal('modal-outbound-create');
                alert(`Đã tạo lệnh xuất kho ${newId} cho khách hàng ${customer}`);
            }

        }, 1500);
    },

    // Outbound Search & Filter
    // Outbound Search & Filter (Combined Logic)
    applyOutboundFilters: () => {
        const term = document.getElementById('outbound-search').value.toLowerCase();
        const status = document.getElementById('outbound-filter-status').value;
        const rows = document.querySelectorAll('#outbound-table-body tr');

        rows.forEach(row => {
            const text = row.innerText.toLowerCase();
            const rowStatus = row.querySelector('td:nth-child(6) span').innerText.toLowerCase();

            // Check Match
            const matchSearch = text.includes(term);
            const matchStatus = status === 'all' || rowStatus.includes(status);

            if (matchSearch && matchStatus) {
                row.classList.remove('hidden');
            } else {
                row.classList.add('hidden');
            }
        });
    },

    // Traffic Chart Rendering
    setChartPeriod: (period) => {
        app.state.chartPeriod = period;

        // Update Buttons UI
        const periods = ['hour', 'week'];
        periods.forEach(p => {
            const btn = document.getElementById(`btn-chart-${p}`);
            if (btn) {
                if (p === period) {
                    btn.className = "px-3 py-1 rounded bg-slate-800 text-xs text-white hover:bg-slate-700 transition-colors border border-slate-700";
                    btn.classList.add('border-blue-500', 'text-blue-400'); // Active Highlight
                } else {
                    btn.className = "px-3 py-1 rounded bg-slate-800 text-xs text-slate-400 hover:bg-slate-700 transition-colors border border-transparent";
                    btn.classList.remove('border-blue-500', 'text-blue-400');
                }
            }
        });

        // Toggle ABC checkbox if needed (optional)
        const abcToggle = document.getElementById('toggle-abc');
        app.renderTrafficChart(abcToggle ? abcToggle.checked : false);
    },

    renderTrafficChart: (showABC = false) => {
        const container = document.getElementById('traffic-chart-bars');
        if (!container) return;

        const period = app.state.chartPeriod || 'hour';
        let data = [];

        if (period === 'hour') {
            // Mock Hourly Data (24h)
            data = [
                { h: '08:00', v: 40, type: 'C' },
                { h: '10:00', v: 120, type: 'A' },
                { h: '12:00', v: 180, type: 'A' },
                { h: '14:00', v: 90, type: 'B' },
                { h: '16:00', v: 150, type: 'A' },
                { h: '18:00', v: 60, type: 'C' },
                { h: '20:00', v: 30, type: 'C' },
                { h: '22:00', v: 10, type: 'C' }
            ];
        } else {
            // Mock Weekly Data (Distinct values)
            data = [
                { h: 'Mon', v: 2450, type: 'B' },
                { h: 'Tue', v: 3520, type: 'A' },
                { h: 'Wed', v: 2480, type: 'B' },
                { h: 'Thu', v: 4600, type: 'A' },
                { h: 'Fri', v: 3550, type: 'A' },
                { h: 'Sat', v: 1300, type: 'C' },
                { h: 'Sun', v: 900, type: 'C' }
            ];
        }

        container.innerHTML = ''; // Clear loading placeholder

        // Calculate Max value for scaling
        const maxVal = Math.max(...data.map(d => d.v)) || 100;

        data.forEach((item) => {
            let colorClass = 'bg-[#57CBCC]'; // Default Cyan
            let opacityClass = 'opacity-80';

            if (showABC) {
                if (item.type === 'A') { colorClass = 'bg-green-500'; opacityClass = 'opacity-100'; }
                if (item.type === 'B') { colorClass = 'bg-yellow-500'; opacityClass = 'opacity-90'; }
                if (item.type === 'C') { colorClass = 'bg-red-500'; opacityClass = 'opacity-80'; }
            }

            // Max height approx 200px in CSS
            const heightPercent = (item.v / maxVal) * 100 * 0.9; // Scale to 90% of container

            const barHtml = `
                <div class="chart-col h-full flex flex-col justify-end group relative group" style="width: ${100 / data.length}%">
                    <!-- Tooltip -->
                    <div class="absolute bottom-full mb-2 w-max bg-slate-900 text-white text-[10px] p-2 rounded opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none border border-slate-700 left-1/2 -translate-x-1/2">
                        <div class="font-bold">${item.h}</div>
                        <div>SL: ${item.v} đơn</div>
                        ${showABC ? `<div class="mt-1 font-bold ${colorClass.replace('bg-', 'text-')}">Nhóm ${item.type}</div>` : ''}
                    </div>
                    
                    <div class="bar w-3/4 max-w-[20px] rounded-t-sm transition-all duration-500 ease-out ${colorClass} ${opacityClass} group-hover:opacity-100 group-hover:scale-110 origin-bottom" 
                         style="height: ${heightPercent}%"></div>
                    <div class="chart-label mt-2 text-center w-full">${item.h}</div>
                </div>
            `;
            container.innerHTML += barHtml;
        });
    },

    setupChartListeners: () => {
        const abcToggle = document.getElementById('toggle-abc');
        if (abcToggle) {
            abcToggle.addEventListener('change', (e) => {
                app.renderTrafficChart(e.target.checked);
                const legend = document.getElementById('abc-legend');
                if (e.target.checked) legend.classList.remove('hidden');
                else legend.classList.add('hidden');
            });
        }
    },

    // Helper Date Format
    formatDate: (dateString) => {
        const d = new Date(dateString);
        return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
    },

    // FEFO Logic: First Expiry, First Out
    // Used to warn if user tries to import an SKU that already has near-expiry stock, or suggest picking
    checkInboundSKU: (sku, expiryDate) => {
        // Mock check against existing inventory
        // If we were fully implementing, we'd check if `expiryDate` is significantly newer than existing stock
        // and warn to use old stock first (though this is inbound, so it's more about "Freshness Control")

        const inboundDate = new Date(expiryDate);
        const today = new Date();
        const diffDays = Math.ceil((inboundDate - today) / (1000 * 60 * 60 * 24));

        // Example Rule: Don't import if shelf life < 30 days
        if (diffDays < 30) {
            return { valid: false, message: 'Hạn sử dụng quá ngắn (< 30 ngày)!' };
        }
        return { valid: true };
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    app.init();
    app.renderInventory();
    app.renderHeatmap(); // Render Heatmap
    app.renderTrafficChart(); // Render Initial Chart
    app.setupChartListeners();
    app.setupInventoryListeners();
    window.app = app;
});
