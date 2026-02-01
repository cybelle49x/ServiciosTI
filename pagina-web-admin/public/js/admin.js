document.addEventListener('DOMContentLoaded', function() {
    // Variables globales
    let clientes = [];
    let currentPage = 1;
    const itemsPerPage = 10;
    let sortColumn = 'nombre';
    let sortDirection = 'asc';
    let searchTerm = '';

    // Elementos del DOM
    const elements = {
        tableBody: document.getElementById('clientsTableBody'),
        loading: document.getElementById('loading'),
        emptyState: document.getElementById('emptyState'),
        searchInput: document.getElementById('searchInput'),
        refreshBtn: document.getElementById('refreshBtn'),
        exportBtn: document.getElementById('exportBtn'),
        totalClientes: document.getElementById('totalClientes'),
        totalMensajes: document.getElementById('totalMensajes'),
        pagination: document.getElementById('pagination'),
        clientModal: document.getElementById('clientModal'),
        modalBody: document.getElementById('modalBody'),
        lastUpdate: document.getElementById('lastUpdate')
    };

    // Inicializar la aplicación
    init();

    function init() {
        loadClientes();
        setupEventListeners();
        updateLastUpdateTime();
    }

    function loadClientes() {
        elements.loading.style.display = 'flex';
        elements.emptyState.style.display = 'none';
        elements.tableBody.innerHTML = '';

        fetch('/clientes')
            .then(res => {
                if (!res.ok) throw new Error('Error al cargar los datos');
                return res.json();
            })
            .then(data => {
                clientes = data.map(cliente => ({
                    ...cliente,
                    fecha: cliente.fecha || new Date().toISOString().split('T')[0]
                }));
                
                updateStats();
                applyFiltersAndRender();
                elements.loading.style.display = 'none';
            })
            .catch(error => {
                console.error('Error:', error);
                elements.loading.style.display = 'none';
                showError('No se pudieron cargar los datos de los clientes');
            });
    }

    function updateStats() {
        elements.totalClientes.textContent = clientes.length;
        
        const today = new Date().toISOString().split('T')[0];
        const mensajesHoy = clientes.filter(c => c.fecha === today).length;
        elements.totalMensajes.textContent = mensajesHoy;
    }

    function applyFiltersAndRender() {
        let filtered = [...clientes];
        
        // Aplicar búsqueda
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(c =>
                c.nombre.toLowerCase().includes(term) ||
                c.correo.toLowerCase().includes(term) ||
                c.mensaje.toLowerCase().includes(term)
            );
        }
        
        // Aplicar ordenamiento
        filtered.sort((a, b) => {
            let aValue = a[sortColumn];
            let bValue = b[sortColumn];
            
            if (sortColumn === 'fecha') {
                aValue = new Date(aValue);
                bValue = new Date(bValue);
            }
            
            if (sortDirection === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });
        
        renderTable(filtered);
        renderPagination(filtered.length);
    }

    function renderTable(clientesFiltrados) {
        if (clientesFiltrados.length === 0) {
            elements.emptyState.style.display = 'block';
            elements.tableBody.innerHTML = '';
            return;
        }
        
        elements.emptyState.style.display = 'none';
        
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const pageData = clientesFiltrados.slice(startIndex, endIndex);
        
        elements.tableBody.innerHTML = pageData.map(cliente => `
            <tr>
                <td>
                    <div class="client-info">
                        <strong>${escapeHtml(cliente.nombre)}</strong>
                    </div>
                </td>
                <td class="email-cell">${escapeHtml(cliente.correo)}</td>
                <td class="message-cell" title="${escapeHtml(cliente.mensaje)}">
                    ${escapeHtml(cliente.mensaje.length > 50 ? cliente.mensaje.substring(0, 50) + '...' : cliente.mensaje)}
                </td>
                <td>${formatDate(cliente.fecha)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon btn-view" onclick="viewClientDetails('${cliente.id || cliente.correo}')" title="Ver detalles">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-icon btn-delete" onclick="deleteClient('${cliente.id || cliente.correo}')" title="Eliminar">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    function renderPagination(totalItems) {
        const totalPages = Math.ceil(totalItems / itemsPerPage);
        
        if (totalPages <= 1) {
            elements.pagination.innerHTML = '';
            return;
        }
        
        let paginationHTML = `
            <button class="page-btn ${currentPage === 1 ? 'disabled' : ''}" 
                    onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>
                <i class="fas fa-chevron-left"></i>
            </button>
        `;
        
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
                paginationHTML += `
                    <button class="page-btn ${currentPage === i ? 'active' : ''}" 
                            onclick="changePage(${i})">
                        ${i}
                    </button>
                `;
            } else if (i === currentPage - 2 || i === currentPage + 2) {
                paginationHTML += `<span class="page-dots">...</span>`;
            }
        }
        
        paginationHTML += `
            <button class="page-btn ${currentPage === totalPages ? 'disabled' : ''}" 
                    onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>
                <i class="fas fa-chevron-right"></i>
            </button>
        `;
        
        elements.pagination.innerHTML = paginationHTML;
    }

    function setupEventListeners() {
        // Búsqueda
        elements.searchInput.addEventListener('input', debounce(function(e) {
            searchTerm = e.target.value.trim();
            currentPage = 1;
            applyFiltersAndRender();
        }, 300));
        
        // Actualizar
        elements.refreshBtn.addEventListener('click', loadClientes);
        
        // Exportar
        elements.exportBtn.addEventListener('click', exportToCSV);
        
        // Ordenamiento de columnas
        document.querySelectorAll('th[data-sort]').forEach(th => {
            th.addEventListener('click', () => {
                const column = th.getAttribute('data-sort');
                if (sortColumn === column) {
                    sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
                } else {
                    sortColumn = column;
                    sortDirection = 'asc';
                }
                applyFiltersAndRender();
            });
        });
        
        // Modal
        document.querySelector('.close-modal').addEventListener('click', () => {
            elements.clientModal.classList.remove('show');
        });
        
        elements.clientModal.addEventListener('click', (e) => {
            if (e.target === elements.clientModal) {
                elements.clientModal.classList.remove('show');
            }
        });
        
        // Actualizar hora cada minuto
        setInterval(updateLastUpdateTime, 60000);
    }

    function viewClientDetails(clientId) {
        const cliente = clientes.find(c => (c.id || c.correo) === clientId);
        if (!cliente) return;
        
        elements.modalBody.innerHTML = `
            <div class="detail-row">
                <span class="detail-label">Nombre completo:</span>
                <p class="detail-value">${escapeHtml(cliente.nombre)}</p>
            </div>
            <div class="detail-row">
                <span class="detail-label">Correo electrónico:</span>
                <p class="detail-value">${escapeHtml(cliente.correo)}</p>
            </div>
            <div class="detail-row">
                <span class="detail-label">Fecha de registro:</span>
                <p class="detail-value">${formatDate(cliente.fecha)}</p>
            </div>
            <div class="detail-row">
                <span class="detail-label">Mensaje:</span>
                <p class="detail-value">${escapeHtml(cliente.mensaje)}</p>
            </div>
        `;
        
        elements.clientModal.classList.add('show');
    }

    function deleteClient(clientId) {
        if (!confirm('¿Estás seguro de que deseas eliminar este cliente?')) return;
        
        // Aquí iría la llamada a la API para eliminar
        // Por ahora solo eliminamos del array local
        clientes = clientes.filter(c => (c.id || c.correo) !== clientId);
        updateStats();
        applyFiltersAndRender();
        
        showSuccess('Cliente eliminado correctamente');
    }

    function exportToCSV() {
        const csvContent = [
            ['Nombre', 'Correo', 'Mensaje', 'Fecha'],
            ...clientes.map(c => [c.nombre, c.correo, c.mensaje, c.fecha])
        ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `clientes_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }

    function updateLastUpdateTime() {
        const now = new Date();
        elements.lastUpdate.textContent = `Última actualización: ${now.toLocaleTimeString()}`;
    }

    function showError(message) {
        // Implementar notificación de error
        console.error(message);
        alert(message);
    }

    function showSuccess(message) {
        // Implementar notificación de éxito
        console.log(message);
        alert(message);
    }

    // Funciones de utilidad
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Hacer funciones disponibles globalmente
    window.changePage = function(page) {
        if (page < 1 || page > Math.ceil(clientes.length / itemsPerPage)) return;
        currentPage = page;
        applyFiltersAndRender();
    };

    window.viewClientDetails = viewClientDetails;
    window.deleteClient = deleteClient;
});
