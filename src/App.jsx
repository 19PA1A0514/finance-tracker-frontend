import { useState, useEffect } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css'; 

const API_URL = 'http://localhost:8080/api/expenses';
const CATEGORIES = ["Food", "Travel", "Utilities", "Entertainment", "Health", "Shopping", "Others"];

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState([]); 
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  
  const [formData, setFormData] = useState({ amount: '', category: '', description: '', date: '' });
  const [filterCategory, setFilterCategory] = useState('');
  const [selectedDropdownCategory, setSelectedDropdownCategory] = useState(''); 

  const [currentPage, setCurrentPage] = useState(0); 
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 10;

  // NEW: State to track sorting
  const [sortConfig, setSortConfig] = useState({ field: 'date', direction: 'desc' });

  const fetchSummary = async () => {
    try {
      const res = await fetch(`${API_URL}/summary`);
      if (res.ok) setSummary(await res.json());
    } catch (err) {
      console.error("Failed to fetch summary", err);
    }
  };

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      // NEW: Use dynamic sort parameters in the URL
      let url = `${API_URL}?sort=${sortConfig.field},${sortConfig.direction}&size=${pageSize}&page=${currentPage}`;
      if (filterCategory) url += `&category=${encodeURIComponent(filterCategory)}`;
      
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch expenses');
      
      const resData = await res.json();
      setExpenses(resData.data || []); 
      
      if (resData.totalElements !== undefined) {
        setTotalPages(Math.ceil(resData.totalElements / pageSize));
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  // NEW: Refetch when sortConfig changes
  useEffect(() => {
    fetchExpenses();
    fetchSummary();
  }, [filterCategory, currentPage, sortConfig]);

  const handleFilterChange = (e) => {
    setFilterCategory(e.target.value);
    setCurrentPage(0); 
  };

  const handleDropdownChange = (e) => {
    const value = e.target.value;
    setSelectedDropdownCategory(value);
    if (value !== 'Others') {
      setFormData({ ...formData, category: value });
    } else {
      setFormData({ ...formData, category: '' });
    }
  };

  // NEW: Handle clicking a column header
  const handleSort = (field) => {
    setSortConfig((prev) => {
      const isAsc = prev.field === field && prev.direction === 'asc';
      return { field, direction: isAsc ? 'desc' : 'asc' };
    });
    setCurrentPage(0); // Reset to page 0 when sorting changes so users don't get lost
  };

  const handleSubmit = async (e) => {
    // ... (Keep your exact same handleSubmit logic from before) ...
    e.preventDefault();
    setSubmitLoading(true);

    if (formData.category.trim().length < 2) {
      toast.error('Category must be at least 2 characters long');
      setSubmitLoading(false);
      return; 
    }

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': crypto.randomUUID()
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        if (errorData && errorData.fields) {
          Object.values(errorData.fields).forEach(errorMessage => toast.error(errorMessage));
          return;
        }
        throw new Error((errorData && errorData.error) || 'Failed to save expense');
      }

      toast.success('Expense added successfully!');
      setFormData({ amount: '', category: '', description: '', date: '' });
      setSelectedDropdownCategory(''); 
      setCurrentPage(0); 
      fetchExpenses(); 
      fetchSummary(); 
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitLoading(false);
    }
  };

  const totalAmount = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
  const displayPage = totalPages === 0 ? 1 : currentPage + 1;
  const displayTotalPages = totalPages === 0 ? 1 : totalPages;

  // NEW: Helper to render sort arrows
  const renderSortIndicator = (field) => {
    if (sortConfig.field !== field) return <span className="sort-arrow inactive">↕</span>;
    return sortConfig.direction === 'asc' ? <span className="sort-arrow active">↑</span> : <span className="sort-arrow active">↓</span>;
  };

  return (
    <div className="app-container">
      <ToastContainer position="top-right" autoClose={4000} hideProgressBar={false} />

      <h1>Expense Tracker</h1>

      {summary.length > 0 && (
        <div className="summary-container">
          {summary.map((item) => (
            <div key={item.category} className="summary-card">
              <span className="summary-category">{item.category}</span>
              <span className="summary-total">₹{Number(item.totalAmount).toFixed(2)}</span>
            </div>
          ))}
        </div>
      )}

      {/* ... (Keep your exact same form and filter sections here) ... */}
      <form onSubmit={handleSubmit} className="expense-form">
        <input type="number" step="0.01" placeholder="Amount (₹)" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} required disabled={submitLoading} />
        <div className="category-wrapper">
          <select value={selectedDropdownCategory} onChange={handleDropdownChange} required disabled={submitLoading}>
            <option value="" disabled>Select Category</option>
            {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
          {selectedDropdownCategory === 'Others' && (
            <input type="text" placeholder="Enter Custom Category..." value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} required disabled={submitLoading} autoFocus />
          )}
        </div>
        <input type="text" placeholder="Description" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} disabled={submitLoading} />
        <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} required disabled={submitLoading} />
        <button type="submit" disabled={submitLoading}>{submitLoading ? 'Saving...' : 'Add Expense'}</button>
      </form>

      <div className="filter-section">
        <label>Filter by Category: </label>
        <input type="text" placeholder="e.g., Food" value={filterCategory} onChange={handleFilterChange} />
      </div>

      <h2 className="total-amount">Page Total: ₹{totalAmount.toFixed(2)}</h2>

      {loading ? (
        <p className="loading">Loading expenses...</p>
      ) : (
        <>
          <table className="expense-table">
            <thead>
              <tr>
                {/* NEW: Clickable headers with indicators */}
                <th onClick={() => handleSort('date')} className="sortable-header">
                  Date {renderSortIndicator('date')}
                </th>
                <th onClick={() => handleSort('category')} className="sortable-header">
                  Category {renderSortIndicator('category')}
                </th>
                <th>Description</th>
                <th onClick={() => handleSort('amount')} className="sortable-header">
                  Amount {renderSortIndicator('amount')}
                </th>
              </tr>
            </thead>
            <tbody>
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '20px' }}>No expenses found.</td>
                </tr>
              ) : (
                expenses.map((exp) => (
                  <tr key={exp.id || crypto.randomUUID()}>
                    <td>{exp.date}</td>
                    <td>{exp.category}</td>
                    <td>{exp.description}</td>
                    <td className="amount-cell">₹{Number(exp.amount).toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <div className="pagination-controls">
            <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 0))} disabled={currentPage === 0 || loading} type="button">Previous</button>
            <span className="page-info">Page {displayPage} of {displayTotalPages}</span>
            <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages - 1))} disabled={currentPage >= totalPages - 1 || totalPages <= 1 || loading} type="button">Next</button>
          </div>
        </>
      )}
    </div>
  );
}