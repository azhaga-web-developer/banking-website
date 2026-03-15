/**
 * Transactions Logic
 */
document.addEventListener('DOMContentLoaded', () => {
    const txTableBody = document.getElementById('txTableBody');
    if (!txTableBody) return; // Not on transactions page

    const searchInput = document.getElementById('searchInput');
    const typeFilter = document.getElementById('typeFilter');
    const dateFilter = document.getElementById('dateFilter');
    
    // Generate more mock data if needed to show pagination
    let data = JSON.parse(localStorage.getItem('bankingData'));
    if(data.transactions.length < 15) {
        // Add dummy transactions to make it look full
        for(let i=6; i<=25; i++) {
            const isCredit = Math.random() > 0.5;
            data.transactions.push({
                id: `TXN10${i < 10 ? '0'+i : i}`,
                date: new Date(Date.now() - i * 86400000).toISOString(),
                type: isCredit ? 'credit' : 'debit',
                amount: Math.floor(Math.random() * 20000) + 500,
                description: isCredit ? 'NEFT Transfer Received' : 'UPI Payment - Vendor',
                status: 'Completed'
            });
        }
        localStorage.setItem('bankingData', JSON.stringify(data));
    }

    let allTransactions = data.transactions;
    let filteredTransactions = [...allTransactions];
    
    // Pagination vars
    let currentPage = 1;
    const limit = 8; // items per page

    function renderTable() {
        txTableBody.innerHTML = '';
        
        const startIndex = (currentPage - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedData = filteredTransactions.slice(startIndex, endIndex);

        if (paginatedData.length === 0) {
            txTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding: 2rem;">No transactions found</td></tr>';
            document.getElementById('pageInfo').textContent = 'Showing 0 transactions';
            renderPagination(0);
            return;
        }

        paginatedData.forEach(tx => {
            const isCredit = tx.type === 'credit';
            const dateStr = new Date(tx.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: '2-digit' });
            const amountDisp = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(tx.amount);
            const statusClass = tx.status === 'Completed' ? 'completed' : 'pending';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="white-space:nowrap;">${dateStr}</td>
                <td>
                    <div style="font-weight: 500; color: var(--text-main);">${tx.description}</div>
                </td>
                <td style="font-family: monospace; color: var(--text-muted);">${tx.id}</td>
                <td class="${tx.type}" style="font-weight: 600;">
                    ${isCredit ? '+' : '-'} ${amountDisp}
                </td>
                <td><span class="tx-status ${statusClass}">${tx.status}</span></td>
            `;
            txTableBody.appendChild(tr);
        });

        // Update pagination info
        const total = filteredTransactions.length;
        document.getElementById('pageInfo').textContent = `Showing ${startIndex + 1}-${Math.min(endIndex, total)} of ${total} transactions`;
        
        renderPagination(Math.ceil(total / limit));
    }

    function renderPagination(totalPages) {
        const controls = document.getElementById('paginationControls');
        controls.innerHTML = '';

        if(totalPages <= 1) return;

        // Prev btn
        const prevBtn = document.createElement('button');
        prevBtn.className = 'page-btn';
        prevBtn.innerHTML = '<i class="fas fa-chevron-left"></i>';
        prevBtn.disabled = currentPage === 1;
        prevBtn.onclick = () => { currentPage--; renderTable(); };
        controls.appendChild(prevBtn);

        // Page numbers
        for(let i=1; i<=totalPages; i++) {
            const btn = document.createElement('button');
            btn.className = `page-btn ${currentPage === i ? 'active' : ''}`;
            btn.textContent = i;
            btn.onclick = () => { currentPage = i; renderTable(); };
            controls.appendChild(btn);
        }

        // Next btn
        const nextBtn = document.createElement('button');
        nextBtn.className = 'page-btn';
        nextBtn.innerHTML = '<i class="fas fa-chevron-right"></i>';
        nextBtn.disabled = currentPage === totalPages;
        nextBtn.onclick = () => { currentPage++; renderTable(); };
        controls.appendChild(nextBtn);
    }

    // Filters logic
    function applyFilters() {
        const term = searchInput.value.toLowerCase();
        const type = typeFilter.value;
        const date = dateFilter.value; // YYYY-MM-DD

        filteredTransactions = allTransactions.filter(tx => {
            const matchSearch = tx.description.toLowerCase().includes(term) || tx.id.toLowerCase().includes(term);
            const matchType = type === 'all' || tx.type === type;
            const matchDate = !date || tx.date.startsWith(date);

            return matchSearch && matchType && matchDate;
        });

        currentPage = 1;
        renderTable();
    }

    searchInput.addEventListener('input', applyFilters);
    typeFilter.addEventListener('change', applyFilters);
    dateFilter.addEventListener('change', applyFilters);

    // Initial render
    // Sort logic to make sure recent is first
    allTransactions.sort((a,b) => new Date(b.date) - new Date(a.date));
    filteredTransactions = [...allTransactions];
    renderTable();
});
