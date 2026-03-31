// ====================================
// Student Attendance Management System
// JavaScript Logic
// ====================================

// Initialize variables and load data from localStorage
let students = JSON.parse(localStorage.getItem('attendanceData')) || [];
let currentFilter = 'all';
let searchTerm = '';

// DOM Elements
const studentForm = document.getElementById('studentForm');
const studentNameInput = document.getElementById('studentName');
const studentIdInput = document.getElementById('studentId');
const tableBody = document.getElementById('tableBody');
const noRecords = document.getElementById('noRecords');
const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('.filter-btn');
const totalStudentsEl = document.getElementById('totalStudents');
const totalPresentEl = document.getElementById('totalPresent');
const totalAbsentEl = document.getElementById('totalAbsent');
const clearAllBtn = document.getElementById('clearAllBtn');
const currentDateEl = document.getElementById('currentDate');

// ====================================
// Initialize Application
// ====================================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    displayCurrentDate();
    renderTable();
    updateSummary();
    setupEventListeners();
}

// ====================================
// Display Current Date
// ====================================

function displayCurrentDate() {
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    const today = new Date();
    currentDateEl.textContent = `📅 ${today.toLocaleDateString('en-US', options)}`;
}

// ====================================
// Setup Event Listeners
// ====================================

function setupEventListeners() {
    // Form submission
    studentForm.addEventListener('submit', handleFormSubmit);

    // Search functionality
    searchInput.addEventListener('input', (e) => {
        searchTerm = e.target.value.toLowerCase();
        renderTable();
    });

    // Filter buttons
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => handleFilterClick(btn));
    });

    // Clear all button
    clearAllBtn.addEventListener('click', handleClearAll);
}

// ====================================
// Handle Form Submission
// ====================================

function handleFormSubmit(e) {
    e.preventDefault();

    const name = studentNameInput.value.trim();
    const id = studentIdInput.value.trim();

    // Validate inputs
    if (!name || !id) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    // Check for duplicate ID
    if (students.some(student => student.id === id)) {
        showNotification('Student ID already exists', 'error');
        return;
    }

    // Create new student object
    const newStudent = {
        id: id,
        name: name,
        status: 'pending', // pending, present, absent
        createdAt: new Date().toISOString()
    };

    // Add to array
    students.push(newStudent);

    // Save to localStorage
    saveToLocalStorage();

    // Update UI
    renderTable();
    updateSummary();

    // Clear form
    studentForm.reset();
    studentNameInput.focus();

    // Show success notification
    showNotification('Student added successfully!', 'success');

    // Animate the new row
    setTimeout(() => {
        const newRow = tableBody.lastElementChild;
        if (newRow) {
            newRow.classList.add('animate-row');
        }
    }, 100);
}

// ====================================
// Render Table
// ====================================

function renderTable() {
    // Filter students based on search and filter criteria
    let filteredStudents = students.filter(student => {
        const matchesSearch = student.name.toLowerCase().includes(searchTerm) ||
                            student.id.toLowerCase().includes(searchTerm);
        const matchesFilter = currentFilter === 'all' || 
                             (currentFilter === 'present' && student.status === 'present') ||
                             (currentFilter === 'absent' && student.status === 'absent');
        return matchesSearch && matchesFilter;
    });

    // Clear existing rows
    tableBody.innerHTML = '';

    // Show/hide no records message
    if (filteredStudents.length === 0) {
        noRecords.style.display = 'block';
    } else {
        noRecords.style.display = 'none';
    }

    // Create table rows
    filteredStudents.forEach((student, index) => {
        const row = document.createElement('tr');
        row.dataset.id = student.id;

        const statusClass = student.status === 'present' ? 'present' : 
                           student.status === 'absent' ? 'absent' : 'pending';
        const statusText = student.status.charAt(0).toUpperCase() + student.status.slice(1);

        row.innerHTML = `
            <td><strong>${escapeHtml(student.name)}</strong></td>
            <td>${escapeHtml(student.id)}</td>
            <td>
                <span class="status-badge ${statusClass}">${statusText}</span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn btn-present" onclick="markStatus('${student.id}', 'present')">
                        ✅ Present
                    </button>
                    <button class="action-btn btn-absent" onclick="markStatus('${student.id}', 'absent')">
                        ❌ Absent
                    </button>
                    <button class="action-btn btn-delete" onclick="deleteStudent('${student.id}')">
                        🗑️ Delete
                    </button>
                </div>
            </td>
        `;

        tableBody.appendChild(row);
    });
}

// ====================================
// Mark Student Status
// ====================================

function markStatus(studentId, status) {
    const student = students.find(s => s.id === studentId);
    
    if (student) {
        student.status = status;
        saveToLocalStorage();
        renderTable();
        updateSummary();

        // Animate the updated row
        setTimeout(() => {
            const row = document.querySelector(`tr[data-id="${studentId}"]`);
            if (row) {
                row.classList.add('animate-update');
            }
        }, 100);

        showNotification(`Student marked as ${status}!`, 'success');
    }
}

// ====================================
// Delete Student
// ====================================

function deleteStudent(studentId) {
    if (confirm('Are you sure you want to delete this student?')) {
        students = students.filter(s => s.id !== studentId);
        saveToLocalStorage();
        renderTable();
        updateSummary();
        showNotification('Student deleted successfully!', 'success');
    }
}

// ====================================
// Handle Filter Click
// ====================================

function handleFilterClick(clickedBtn) {
    // Remove active class from all buttons
    filterButtons.forEach(btn => btn.classList.remove('active'));
    
    // Add active class to clicked button
    clickedBtn.classList.add('active');

    // Update current filter
    currentFilter = clickedBtn.dataset.filter;

    // Re-render table
    renderTable();
}

// ====================================
// Update Summary Statistics
// ====================================

function updateSummary() {
    const total = students.length;
    const present = students.filter(s => s.status === 'present').length;
    const absent = students.filter(s => s.status === 'absent').length;

    totalStudentsEl.textContent = total;
    totalPresentEl.textContent = present;
    totalAbsentEl.textContent = absent;
}

// ====================================
// Handle Clear All
// ====================================

function handleClearAll() {
    if (students.length === 0) {
        showNotification('No students to clear', 'error');
        return;
    }

    if (confirm('Are you sure you want to clear all records? This action cannot be undone.')) {
        students = [];
        saveToLocalStorage();
        renderTable();
        updateSummary();
        showNotification('All records cleared!', 'success');
    }
}

// ====================================
// Local Storage Functions
// ====================================

function saveToLocalStorage() {
    try {
        localStorage.setItem('attendanceData', JSON.stringify(students));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        showNotification('Error saving data', 'error');
    }
}

// ====================================
// Utility Functions
// ====================================

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showNotification(message, type) {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 10px;
        color: white;
        font-weight: 600;
        z-index: 1000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        background: ${type === 'success' ? 'linear-gradient(135deg, #2ecc71, #27ae60)' : 
                    type === 'error' ? 'linear-gradient(135deg, #e74c3c, #c0392b)' : 
                    'linear-gradient(135deg, #3498db, #2980b9)'};
    `;

    document.body.appendChild(notification);

    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add fadeOut animation
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(20px);
        }
    }
`;
document.head.appendChild(style);

// ====================================
// Export/Import Functions (Optional)
// ====================================

function exportData() {
    const dataStr = JSON.stringify(students, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    
    const exportName = `attendance_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportName);
    linkElement.click();
}

function importData(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const importedData = JSON.parse(e.target.result);
            if (Array.isArray(importedData)) {
                students = importedData;
                saveToLocalStorage();
                renderTable();
                updateSummary();
                showNotification('Data imported successfully!', 'success');
            } else {
                showNotification('Invalid data format', 'error');
            }
        } catch (error) {
            showNotification('Error importing data', 'error');
        }
    };
    reader.readAsText(file);
}

// Make functions globally available for onclick handlers
window.markStatus = markStatus;
window.deleteStudent = deleteStudent;
