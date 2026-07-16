// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getDatabase, ref, push, set, get, onValue, remove } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-database.js";
import { getAuth, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA06_NeGEO6fbUJg-AmQYLxeK5kB6j7F_w",
  authDomain: "richmiles-agreement.firebaseapp.com",
  projectId: "richmiles-agreement",
  storageBucket: "richmiles-agreement.firebasestorage.app",
  messagingSenderId: "352282302428",
  appId: "1:352282302428:web:9c4537616e456861602119",
  measurementId: "G-1GSR2XDW0X"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const auth = getAuth(app);

// Admin password
const ADMIN_PASSWORD = "CHANGE_ME";

// Global variables
let currentEmployer = '';
let isAdminMode = false;
let currentEmployee = '';
let requiredFields = {};

// Route handling
function handleRoute() {
    const path = window.location.pathname;
    const existingEmployerBtn = document.getElementById('existingEmployerBtn');
    const addEmployeeBtn = document.getElementById('addEmployeeBtn');
    
    if (path === '/admin') {
        // Show all options for admin route
        existingEmployerBtn.style.display = 'flex';
        addEmployeeBtn.style.display = 'flex';
    } else {
        // Hide admin-only options
        existingEmployerBtn.style.display = 'none';
        addEmployeeBtn.style.display = 'none';
    }
}

// Listen for route changes
window.addEventListener('popstate', handleRoute);
window.addEventListener('load', handleRoute);

// Make functions available globally
window.nextSection = nextSection;
window.prevSection = prevSection;
window.submitForm = submitForm;

// DOM Elements
const welcomeScreen = document.getElementById('welcomeScreen');
const existingEmployerLogin = document.getElementById('existingEmployerLogin');
const newEmployerLogin = document.getElementById('newEmployerLogin');
const addEmployeeLogin = document.getElementById('addEmployeeLogin');
const handbookSection = document.getElementById('handbookSection');
const formContainer = document.getElementById('formContainer');
const adminSettingsModal = document.getElementById('adminSettingsModal');

// Create modal for alerts
function createAlertModal() {
    const modal = document.createElement('div');
    modal.className = 'alert-modal';
    modal.innerHTML = `
        <div class="alert-content">
            <h3 id="alert-title"></h3>
            <p id="alert-message"></p>
            <button id="alert-ok-btn" class="alert-btn">OK</button>
        </div>
    `;
    document.body.appendChild(modal);
    return modal;
}

// Show alert modal
function showAlert(title, message, type = 'info') {
    const modal = document.querySelector('.alert-modal') || createAlertModal();
    modal.className = `alert-modal ${type}`;
    
    const titleEl = document.getElementById('alert-title');
    const messageEl = document.getElementById('alert-message');
    const okBtn = document.getElementById('alert-ok-btn');
    
    titleEl.textContent = title;
    messageEl.textContent = message;
    modal.style.display = 'flex';
    
    okBtn.onclick = function() {
        modal.style.display = 'none';
    };
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Welcome screen buttons
    document.getElementById('existingEmployerBtn').addEventListener('click', () => {
        document.getElementById('welcomeScreen').style.display = 'none';
        document.getElementById('existingEmployerLogin').style.display = 'block';
        loadExistingEmployees();
    });

    document.getElementById('newEmployerBtn').addEventListener('click', () => {
        document.getElementById('welcomeScreen').style.display = 'none';
        document.getElementById('newEmployerLogin').style.display = 'block';
    });

    document.getElementById('addEmployeeBtn').addEventListener('click', () => {
        document.getElementById('welcomeScreen').style.display = 'none';
        document.getElementById('addEmployeeLogin').style.display = 'block';
    });

    // Back buttons
    document.getElementById('backToWelcomeBtn').addEventListener('click', () => {
        document.getElementById('existingEmployerLogin').style.display = 'none';
        document.getElementById('welcomeScreen').style.display = 'block';
    });

    document.getElementById('backToWelcomeBtn2').addEventListener('click', () => {
        document.getElementById('newEmployerLogin').style.display = 'none';
        document.getElementById('welcomeScreen').style.display = 'block';
    });

    document.getElementById('backToWelcomeBtn3').addEventListener('click', () => {
        document.getElementById('addEmployeeLogin').style.display = 'none';
        document.getElementById('welcomeScreen').style.display = 'block';
    });

    document.getElementById('backToNewEmployerBtn').addEventListener('click', () => {
        document.getElementById('handbookSection').style.display = 'none';
        document.getElementById('newEmployerLogin').style.display = 'block';
    });

    // Login buttons
    document.getElementById('existingEmployerLoginBtn').addEventListener('click', handleExistingEmployerLogin);
    document.getElementById('newEmployerLoginBtn').addEventListener('click', handleNewEmployerLogin);
    document.getElementById('addEmployeeLoginBtn').addEventListener('click', handleAddEmployeeLogin);

    // Handbook
    document.getElementById('agreeToHandbookBtn').addEventListener('click', () => {
        document.getElementById('handbookSection').style.display = 'none';
        document.getElementById('formContainer').style.display = 'block';
        updateFormVisibility();
    });

    // Form navigation
    document.getElementById('next-btn')?.addEventListener('click', () => nextSection(1));
    document.getElementById('next-btn2')?.addEventListener('click', () => nextSection(2));
    document.getElementById('prev-btn')?.addEventListener('click', () => prevSection(2));
    document.getElementById('prev-btn2')?.addEventListener('click', () => prevSection(3));
    document.getElementById('submit-btn')?.addEventListener('click', submitForm);

    // Admin settings
    document.getElementById('savePermissionsBtn')?.addEventListener('click', saveFieldPermissions);

    // Logout
    document.getElementById('logoutBtn')?.addEventListener('click', logout);
    
    // Print form
    document.getElementById('printFormBtn')?.addEventListener('click', printForm);

    // Add employment type change listener
    document.getElementById('employmentType').addEventListener('change', updateWorkingHours);

    // Initialize working hours text
    updateWorkingHours();
});

// Load existing employees
function loadExistingEmployees() {
    const existingEmployeesRef = ref(database, 'employees/existingEmployees');
    onValue(existingEmployeesRef, (snapshot) => {
        const employees = snapshot.val();
        const existingEmployerSelect = document.getElementById('existingEmployerSelect');
        
        // Clear existing options
        existingEmployerSelect.innerHTML = '<option value="">-- Select Employee --</option>';
        
        if (employees) {
            Object.keys(employees).forEach(employeeName => {
                const option = document.createElement('option');
                option.value = employeeName;
                option.textContent = employeeName;
                existingEmployerSelect.appendChild(option);
            });
        }
    });
}

// Handle existing employer login
function handleExistingEmployerLogin() {
    const employeeName = document.getElementById('existingEmployerSelect').value;
    const password = document.getElementById('existingEmployerPassword').value;
    
    if (!employeeName) {
        showAlert('Error', 'Please select an employee', 'error');
        return;
    }
    
    if (!password) {
        showAlert('Error', 'Please enter password', 'error');
        return;
    }
    
    // In a real application, this would verify against a database
    if (password === ADMIN_PASSWORD) {
        currentEmployee = employeeName;
        isAdminMode = false;
        document.getElementById('existingEmployerLogin').style.display = 'none';
        
        // Load employee data and show summary view directly
        const existingEmployeeRef = ref(database, `employees/existingEmployees/${employeeName}`);
        get(existingEmployeeRef).then((snapshot) => {
            if (snapshot.exists()) {
                const employeeData = snapshot.val();
                if (employeeData.formData) {
                    // Show summary view with the complete form data
                    showSummaryView(employeeData.formData);
                } else {
                    showAlert('Error', 'No form data found for this employee', 'error');
                    document.getElementById('welcomeScreen').style.display = 'block';
                }
            } else {
                showAlert('Error', 'Employee not found', 'error');
                document.getElementById('welcomeScreen').style.display = 'block';
            }
        }).catch(error => {
            console.error('Error loading employee data:', error);
            showAlert('Error', 'Error loading employee data. Please try again.', 'error');
            document.getElementById('welcomeScreen').style.display = 'block';
        });
    } else {
        showAlert('Error', 'Invalid password', 'error');
    }
}

// Handle new employer login
function handleNewEmployerLogin() {
    const employeeName = document.getElementById('newEmployerName').value.trim();
    
    if (!employeeName) {
        showAlert('Error', 'Please enter your name', 'error');
        return;
    }
    
    console.log("New employer login attempt for:", employeeName);
    
    // Check if employee exists in newEmployees
    const newEmployeeRef = ref(database, `employees/newEmployees/${employeeName}`);
    get(newEmployeeRef).then((snapshot) => {
        if (snapshot.exists()) {
            console.log("Employee found in newEmployees");
            currentEmployee = employeeName;
            isAdminMode = false;
            document.getElementById('newEmployerLogin').style.display = 'none';
            document.getElementById('handbookSection').style.display = 'block';
            
            // Load employee data and update form visibility
            loadEmployeeData(employeeName, 'newEmployees');
        } else {
            console.log("Employee not found in newEmployees");
            showAlert('Error', 'Employee not found. Please check your name or contact admin.', 'error');
        }
    }).catch(error => {
        console.error('Error checking employee:', error);
        showAlert('Error', 'Error checking employee. Please try again.', 'error');
    });
}

// Handle add employee login
function handleAddEmployeeLogin() {
    const employeeName = document.getElementById('addEmployeeName').value.trim();
    const adminPassword = document.getElementById('addEmployeePassword').value;
    
    if (!employeeName) {
        showAlert('Error', 'Please enter employee name', 'error');
        return;
    }
    
    if (!adminPassword) {
        showAlert('Error', 'Please enter admin password', 'error');
        return;
    }
    
    console.log("Add employee login attempt for:", employeeName);
    
    // In a real application, this would verify against a database
    if (adminPassword === ADMIN_PASSWORD) {
        currentEmployee = employeeName;
        isAdminMode = true;
        document.getElementById('addEmployeeLogin').style.display = 'none';
        
        // Create new employee entry
        const newEmployeeRef = ref(database, `employees/newEmployees/${employeeName}`);
        set(newEmployeeRef, {
            name: employeeName,
            createdBy: 'admin',
            createdAt: new Date().toISOString(),
            status: 'pending',
            formData: {
                employerName: employeeName,
                employeeName: employeeName,
                date: new Date().toISOString().split('T')[0],
                startDate: '',
                employmentType: 'Full Time',
                overtimeDetails: overtimeDetailsText,
                terminationDetails: terminationDetailsText['Full Time'],
                employeeSignature: '',
                employeeSignatureDate: ''
            },
            requiredFields: {
                employeeName: true,
                nric: true,
                jobTitle: true,
                startDate: true,
                employmentType: true,
                workLocation: true,
                salary: true,
                allowances: true,
                date: true,
                overtimeDetails: false,
                terminationDetails: false,
                employeeSignature: true,
                employeeSignatureDate: true
            }
        }).then(() => {
            console.log("New employee created:", employeeName);
            showForm(employeeName, true);
        }).catch(error => {
            console.error('Error creating employee:', error);
            showAlert('Error', 'Error creating employee. Please try again.', 'error');
        });
    } else {
        showAlert('Error', 'Invalid admin password', 'error');
    }
}

// Show form
function showForm(employeeName, isAdmin = false) {
    document.getElementById('formContainer').style.display = 'block';
    
    // Set employee name in both form fields
    document.getElementById('employerNameField').value = employeeName;
    document.getElementById('employeeName').value = employeeName;
    
    // Load employee data if exists
    if (isAdmin) {
        loadEmployeeData(employeeName, 'newEmployees');
    } else {
        loadEmployeeData(employeeName, 'newEmployees');
    }
}

// Load employee data
function loadEmployeeData(employeeName, section) {
    console.log("Loading employee data for:", employeeName, "from section:", section);
    
    const employeeRef = ref(database, `employees/${section}/${employeeName}`);
    get(employeeRef).then((snapshot) => {
        if (snapshot.exists()) {
            const employeeData = snapshot.val();
            console.log("Employee data loaded:", employeeData);
            
            // Load required fields
            if (employeeData.requiredFields) {
                requiredFields = employeeData.requiredFields;
                console.log("Required fields loaded:", requiredFields);
                
                // Update checkboxes in admin mode
                if (isAdminMode) {
                    Object.entries(requiredFields).forEach(([field, required]) => {
                        const checkbox = document.getElementById(`${field}Permission`);
                        if (checkbox) {
                            checkbox.checked = required;
                        }
                    });
                }
            }
            
            // Populate form fields
            if (employeeData.formData) {
                Object.entries(employeeData.formData).forEach(([field, value]) => {
                    const input = document.getElementById(field);
                    if (input) {
                        input.value = value;
                        // Special handling for date field
                        if (field === 'date' && !value) {
                            input.value = new Date().toISOString().split('T')[0];
                        }
                    }
                });
            }
            
            // Update working hours based on employment type
            if (employeeData.formData && employeeData.formData.employmentType) {
                document.getElementById('employmentType').value = employeeData.formData.employmentType;
                updateWorkingHours();
            } else {
                // Set default employment type and update working hours
                document.getElementById('employmentType').value = 'Full Time';
                updateWorkingHours();
            }
            
            // Update form visibility based on permissions
            updateFormVisibility();
        } else {
            console.log("No employee data found for:", employeeName);
        }
    }).catch(error => {
        console.error('Error loading employee data:', error);
    });
}

// Working hours text based on employment type
const workingHoursText = {
    'Full Time': 'Your work schedule will be based on shifts determined by management to meet operational needs, with a minimum of 8 working hours per shift and a 1-hour break.',
    'Part Time': 'Management will arrange work hours to meet operational needs. Your pay will be based on the number of hours worked. A 1-hour break will be provided on any day where you work more than 6 hours continuously.',
    'Internship': 'Your work schedule will be based on shifts determined by management to meet operational needs, with a minimum of 8 working hours per shift and a 1-hour break.'
};

// Overtime details text
const overtimeDetailsText = 'For any overtime work exceeding 45 minutes beyond the Employee\'s scheduled working hours, an overtime claim will only be deemed valid upon submission of a valid reason and with prior approval from management.';

// Termination details text
const terminationDetailsText = {
    'Full Time': 'By Employee: 24 hours under probation | 4 weeks notice for staff less than 1 year with the passing of 3 months probation period | 8 weeks notice for staff above 1 year in written or salary in lieu.\nBy Employer: 24 hours under probation | 4 weeks notice for staff less than 1 year with the passing of 3 months probation period | 8 weeks notice for staff above 1 year in written or salary in lieu, or for just cause as legally permitted.',
    'Part Time': 'By Employee: 24 hours under probation | 4 weeks notice for staff less than 1 year with the passing of 3 months probation period | 8 weeks notice for staff above 1 year in written or salary in lieu.\nBy Employer: 24 hours under probation | 4 weeks notice for staff less than 1 year with the passing of 3 months probation period | 8 weeks notice for staff above 1 year in written or salary in lieu, or for just cause as legally permitted.',
    'Internship': 'By Employee: 24 hours under probation | 4 weeks notice for staff less than 1 year with the passing of 3 months probation period | 8 weeks notice for staff above 1 year in written or salary in lieu.\nBy Employer: 24 hours under probation | 4 weeks notice for staff less than 1 year with the passing of 3 months probation period | 8 weeks notice for staff above 1 year in written or salary in lieu, or for just cause as legally permitted.'
};

// Update working hours text
function updateWorkingHours() {
    const employmentType = document.getElementById('employmentType').value;
    const workingHoursElement = document.getElementById('workingHours');
    const workingHoursTextElement = document.getElementById('workingHoursText');
    const overtimeDetailsElement = document.getElementById('overtimeDetails');
    const terminationDetailsElement = document.getElementById('terminationDetails');
    
    if (workingHoursElement) {
        workingHoursElement.value = workingHoursText[employmentType];
    }
    
    if (workingHoursTextElement) {
        workingHoursTextElement.textContent = workingHoursText[employmentType];
    }
    
    if (overtimeDetailsElement) {
        overtimeDetailsElement.value = overtimeDetailsText;
    }
    
    if (terminationDetailsElement) {
        terminationDetailsElement.value = terminationDetailsText[employmentType];
    }
}

// Form navigation
function nextSection(currentSection) {
    const currentSectionEl = document.getElementById(`section${currentSection}`);
    const nextSectionEl = document.getElementById(`section${currentSection + 1}`);
    
    if (nextSectionEl) {
        // Always validate required fields
        if (!validateRequiredFields(currentSection)) {
            return;
        }
        
        currentSectionEl.style.display = 'none';
        nextSectionEl.style.display = 'block';
        
        // Update working hours when moving to section 2
        if (currentSection === 1) {
            updateWorkingHours();
        }
    }
}

function prevSection(currentSection) {
    const currentSectionEl = document.getElementById(`section${currentSection}`);
    const prevSectionEl = document.getElementById(`section${currentSection - 1}`);
    
    if (prevSectionEl) {
        currentSectionEl.style.display = 'none';
        prevSectionEl.style.display = 'block';
    }
}

// Validate required fields in current section
function validateRequiredFields(section) {
    // Skip validation if in admin mode
    if (isAdminMode) {
        return true;
    }
    
    const sectionElement = document.getElementById(`section${section}`);
    const formControls = sectionElement.querySelectorAll('.form-control:not([disabled])');
    let isValid = true;
    
    formControls.forEach(control => {
        // Check if this field is required and empty
        if (requiredFields[control.id] === true && !control.value) {
            isValid = false;
            control.classList.add('error-field');
            showAlert('Error', `Please fill in ${control.previousElementSibling.textContent.trim()}`, 'error');
        } else {
            control.classList.remove('error-field');
        }
    });
    
    return isValid;
}

// Update form visibility based on permissions
function updateFormVisibility() {
    console.log("Updating form visibility. Admin mode:", isAdminMode);
    console.log("Required fields:", requiredFields);
    
    const formControls = document.querySelectorAll('.form-control');
    
    if (isAdminMode) {
        // In admin mode, all fields are editable
        formControls.forEach(control => {
            control.disabled = false;
            control.classList.remove('disabled-field');
        });
        
        // Show all checkboxes in admin mode
        const checkboxes = document.querySelectorAll('.field-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.disabled = false;
            checkbox.style.display = 'block';
        });
    } else {
        // In employee mode, only checked fields are editable
        formControls.forEach(control => {
            const fieldId = control.id;
            
            // Check if this field is in the requiredFields list and is true
            if (requiredFields[fieldId] === true) {
                control.disabled = false;
                control.classList.remove('disabled-field');
                console.log("Field enabled:", fieldId);
            } else {
                control.disabled = true;
                control.classList.add('disabled-field');
                console.log("Field disabled:", fieldId);
            }
        });
        
        // Hide all checkboxes in employee mode
        const checkboxes = document.querySelectorAll('.field-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.style.display = 'none';
        });
    }
}

// Save field permissions
function saveFieldPermissions() {
    // Update permissions based on checkbox values
    requiredFields = {
        employeeName: document.getElementById('employeeNamePermission').checked,
        nric: document.getElementById('nricPermission').checked,
        jobTitle: document.getElementById('jobTitlePermission').checked,
        startDate: document.getElementById('startDatePermission').checked,
        employmentType: document.getElementById('employmentTypePermission').checked,
        workLocation: document.getElementById('workLocationPermission').checked,
        salary: document.getElementById('salaryPermission').checked,
        allowances: document.getElementById('allowancesPermission').checked,
        date: document.getElementById('datePermission').checked
    };
    
    console.log("Saving field permissions:", requiredFields);
    
    // Save permissions to Firebase
    const employeeRef = ref(database, `employees/newEmployees/${currentEmployee}`);
    
    // First, get the current data
    get(employeeRef).then((snapshot) => {
        if (snapshot.exists()) {
            const employeeData = snapshot.val();
            
            // Update the requiredFields
            employeeData.requiredFields = requiredFields;
            
            // Save the updated data
            set(employeeRef, employeeData)
                .then(() => {
                    console.log("Field permissions saved successfully:", requiredFields);
                    showAlert('Success', 'Field permissions saved successfully!', 'success');
                    document.getElementById('adminSettingsModal').style.display = 'none';
                    
                    // Force update form visibility after saving permissions
                    updateFormVisibility();
                })
                .catch(error => {
                    console.error('Error saving permissions:', error);
                    showAlert('Error', 'Error saving permissions. Please try again.', 'error');
                });
        } else {
            console.error('Employee not found in database');
            showAlert('Error', 'Employee not found. Please try again.', 'error');
        }
    }).catch(error => {
        console.error('Error getting employee data:', error);
        showAlert('Error', 'Error getting employee data. Please try again.', 'error');
    });
}

// Submit form
function submitForm() {
    // Check if all required fields are filled
    if (!validateRequiredFields(3)) {
        showAlert('Error', 'Please fill in all required fields before submitting', 'error');
        return;
    }
    
    const employmentType = document.getElementById('employmentType').value;
    
    const formData = {
        employerName: document.getElementById('employerNameField').value,
        employeeName: document.getElementById('employeeName').value,
        nric: document.getElementById('nric').value,
        jobTitle: document.getElementById('jobTitle').value,
        employmentType: employmentType,
        workLocation: document.getElementById('workLocation').value,
        salary: document.getElementById('salary').value,
        salaryType: document.getElementById('salaryType').value,
        allowances: {
            petrol: document.getElementById('petrolAllowance').value,
            salesPerformance: document.getElementById('salesPerformance').value,
            commission: document.getElementById('commission').value,
            other: {
                type: document.getElementById('otherAllowance').value,
                amount: document.getElementById('otherAllowanceAmount').value
            }
        },
        date: document.getElementById('date').value,
        startDate: document.getElementById('startDate').value,
        overtimeDetails: document.getElementById('overtimeDetails').value,
        terminationDetails: document.getElementById('terminationDetails').value,
        employeeSignature: document.getElementById('employeeSignature').value,
        employeeSignatureDate: document.getElementById('employeeSignatureDate').value,
        submittedAt: new Date().toISOString()
    };

    if (isAdminMode) {
        // Admin is submitting - save to newEmployees
        const employeeRef = ref(database, `employees/newEmployees/${currentEmployee}`);
        
        // First, get the current data
        get(employeeRef).then((snapshot) => {
            if (snapshot.exists()) {
                const employeeData = snapshot.val();
                
                // Update the form data
                employeeData.formData = formData;
                
                // Make sure to include the requiredFields in the update
                // Get the current checkbox values
                const currentRequiredFields = {
                    employeeName: document.getElementById('employeeNamePermission').checked,
                    nric: document.getElementById('nricPermission').checked,
                    jobTitle: document.getElementById('jobTitlePermission').checked,
                    startDate: document.getElementById('startDatePermission').checked,
                    employmentType: document.getElementById('employmentTypePermission').checked,
                    workLocation: document.getElementById('workLocationPermission').checked,
                    salary: document.getElementById('salaryPermission').checked,
                    allowances: document.getElementById('allowancesPermission').checked,
                    date: document.getElementById('datePermission').checked,
                    overtimeDetails: document.getElementById('overtimeDetailsPermission').checked,
                    terminationDetails: document.getElementById('terminationDetailsPermission').checked,
                    employeeSignature: document.getElementById('employeeSignaturePermission').checked,
                    employeeSignatureDate: document.getElementById('employeeSignatureDatePermission').checked
                };
                
                // Update the requiredFields
                employeeData.requiredFields = currentRequiredFields;
                
                // Save the updated data
                set(employeeRef, employeeData)
                    .then(() => {
                        console.log("Form saved successfully with permissions:", currentRequiredFields);
                        showAlert('Success', 'Form saved successfully!', 'success');
                        // Reset form or redirect
                        setTimeout(() => {
                            window.location.reload();
                        }, 1500);
                    })
                    .catch(error => {
                        console.error('Error saving form:', error);
                        showAlert('Error', 'Error saving form. Please try again.', 'error');
                    });
            } else {
                console.error('Employee not found in database');
                showAlert('Error', 'Employee not found. Please try again.', 'error');
            }
        }).catch(error => {
            console.error('Error getting employee data:', error);
            showAlert('Error', 'Error getting employee data. Please try again.', 'error');
        });
    } else {
        // Employee is submitting - move from newEmployees to existingEmployees
        const newEmployeeRef = ref(database, `employees/newEmployees/${currentEmployee}`);
        const existingEmployeeRef = ref(database, `employees/existingEmployees/${currentEmployee}`);
        
        // Get current employee data
        get(newEmployeeRef).then((snapshot) => {
            if (snapshot.exists()) {
                const employeeData = snapshot.val();
                employeeData.formData = formData;
                employeeData.status = 'completed';
                employeeData.completedAt = new Date().toISOString();
                
                // Save to existingEmployees
                set(existingEmployeeRef, employeeData)
                    .then(() => {
                        // Remove from newEmployees
                        return remove(newEmployeeRef);
                    })
                    .then(() => {
                        showAlert('Success', 'Form submitted successfully!', 'success');
                        
                        // Show summary view
                        showSummaryView(formData);
                    })
                    .catch(error => {
                        console.error('Error submitting form:', error);
                        showAlert('Error', 'Error submitting form. Please try again.', 'error');
                    });
            } else {
                console.error('Employee not found in database');
                showAlert('Error', 'Employee not found. Please try again.', 'error');
            }
        }).catch(error => {
            console.error('Error getting employee data:', error);
            showAlert('Error', 'Error getting employee data. Please try again.', 'error');
        });
    }
}

// Show summary view
function showSummaryView(formData) {
    // Hide form container
    document.getElementById('formContainer').style.display = 'none';
    
    // Create summary container if it doesn't exist
    let summaryContainer = document.getElementById('summaryContainer');
    if (!summaryContainer) {
        summaryContainer = document.createElement('div');
        summaryContainer.id = 'summaryContainer';
        summaryContainer.className = 'summary-container';
        document.body.appendChild(summaryContainer);
    }
    
    // Format allowances with fallbacks for missing data
    const allowances = formData.allowances || {};
    const allowancesText = `
        <p><strong>Petrol Allowance:</strong> ${allowances.petrol || 'Not specified'}</p>
        <p><strong>Sales Performance:</strong> ${allowances.salesPerformance || 'Not specified'}</p>
        <p><strong>Commission:</strong> ${allowances.commission || 'Not specified'}</p>
        <p><strong>Other Allowance:</strong> ${allowances.other ? `${allowances.other.type || 'Not specified'} - ${allowances.other.amount || 'Not specified'}` : 'Not specified'}</p>
    `;
    
    // Get working hours text
    const workingHours = workingHoursText[formData.employmentType] || '';
    
    // Create summary content with all sections visible at once
    summaryContainer.innerHTML = `
        <div class="summary-content">
            <div class="thank-you-message">
                <h2>Employment Agreement Details</h2>
                <p>Below is a complete summary of your employment agreement. You can print or save it as a PDF for your records.</p>
            </div>
            
            <div class="summary-grid">
                <div class="summary-section">
                    <h3>Employee Information</h3>
                    <p><strong>Employee Name:</strong> ${formData.employeeName || 'Not specified'}</p>
                    <p><strong>NRIC:</strong> ${formData.nric || 'Not specified'}</p>
                    <p><strong>Job Title:</strong> ${formData.jobTitle || 'Not specified'}</p>
                    <p><strong>Employment Type:</strong> ${formData.employmentType || 'Not specified'}</p>
                    <p><strong>Work Location:</strong> ${formData.workLocation || 'Not specified'}</p>
                </div>
                
                <div class="summary-section">
                    <h3>Salary Information</h3>
                    <p><strong>Salary:</strong> ${formData.salary || 'Not specified'} ${formData.salaryType || ''}</p>
                    <h4>Allowances</h4>
                    ${allowancesText}
                </div>
                
                <div class="summary-section">
                    <h3>Working Hours</h3>
                    <p>${workingHours || 'Not specified'}</p>
                    <h4>Overtime Details</h4>
                    <p>${formData.overtimeDetails || 'No overtime details provided.'}</p>
                </div>
                
                <div class="summary-section">
                    <h3>Dates</h3>
                    <p><strong>Agreement Date:</strong> ${formData.date || 'Not specified'}</p>
                    <p><strong>Start Date:</strong> ${formData.startDate || 'Not specified'}</p>
                </div>
                
                <div class="summary-section">
                    <h3>Termination Details</h3>
                    <p>${formData.terminationDetails || 'Standard termination policy applies.'}</p>
                </div>
                
                <div class="summary-section">
                    <h3>Employee Signature</h3>
                    <p><strong>Signature:</strong> ${formData.employeeSignature || 'Not signed'}</p>
                    <p><strong>Date:</strong> ${formData.employeeSignatureDate || 'Not specified'}</p>
                </div>
                
                <div class="summary-section">
                    <h3>Handbook Summary</h3>
                    <div class="handbook-summary">
                        <p><strong>1. Employment Status:</strong> Your employment is at-will, meaning either party can terminate the relationship at any time.</p>
                        <p><strong>2. Job Duties:</strong> Your duties will be as assigned by management.</p>
                        <p><strong>3. Compensation:</strong> Your salary and benefits are as outlined in this agreement.</p>
                        <p><strong>4. Confidentiality:</strong> You agree to maintain the confidentiality of company information.</p>
                        <p><strong>5. Non-Competition:</strong> You agree not to compete with the company during and after employment.</p>
                        <p><strong>6. Intellectual Property:</strong> Any work created during employment belongs to the company.</p>
                        <p><strong>7. Termination:</strong> Employment may be terminated by either party with notice.</p>
                        <p><strong>8. Dispute Resolution:</strong> Disputes will be resolved through mediation or arbitration.</p>
                        <p><strong>9. Governing Law:</strong> This agreement is governed by applicable employment laws.</p>
                        <p><strong>10. Entire Agreement:</strong> This document constitutes the entire agreement between the parties.</p>
                    </div>
                </div>
            </div>
            
            <div class="summary-actions">
                <button id="printSummaryBtn" class="btn btn-primary">Print Summary</button>
                <button id="backToWelcomeBtn" class="btn btn-secondary">Back to Welcome</button>
            </div>
        </div>
    `;
    
    // Show summary container
    summaryContainer.style.display = 'block';
    
    // Add event listeners
    document.getElementById('printSummaryBtn').addEventListener('click', printSummary);
    document.getElementById('backToWelcomeBtn').addEventListener('click', () => {
        summaryContainer.style.display = 'none';
        document.getElementById('welcomeScreen').style.display = 'block';
        logout();
    });
}

// Print summary with improved formatting
function printSummary() {
    const summaryContent = document.querySelector('.summary-content').innerHTML;
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Employment Agreement Summary</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    margin: 20px;
                    color: #333;
                }
                .summary-content {
                    max-width: 1000px;
                    margin: 0 auto;
                    padding: 20px;
                }
                .thank-you-message {
                    text-align: center;
                    margin-bottom: 20px;
                }
                .summary-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 15px;
                    margin-bottom: 20px;
                }
                .summary-section {
                    background-color: #f8f9fa;
                    padding: 12px;
                    border-radius: 5px;
                    border-left: 4px solid #3498db;
                    page-break-inside: avoid;
                }
                h2 {
                    color: #2c3e50;
                    text-align: center;
                    margin-bottom: 15px;
                    font-size: 24px;
                }
                h3 {
                    color: #3498db;
                    margin-bottom: 10px;
                    border-bottom: 2px solid #3498db;
                    padding-bottom: 5px;
                    font-size: 18px;
                }
                h4 {
                    color: #2c3e50;
                    margin: 8px 0;
                    font-size: 16px;
                }
                p {
                    margin: 6px 0;
                    font-size: 14px;
                }
                strong {
                    color: #2c3e50;
                }
                .handbook-summary {
                    font-size: 0.9em;
                }
                .handbook-summary p {
                    margin: 4px 0;
                }
                @media print {
                    .summary-actions {
                        display: none;
                    }
                    .summary-section {
                        break-inside: avoid;
                    }
                    @page {
                        size: A4;
                        margin: 1cm;
                    }
                    body {
                        margin: 0;
                        padding: 0;
                    }
                    .summary-content {
                        padding: 0;
                    }
                }
            </style>
        </head>
        <body>
            ${summaryContent}
            <script>
                window.onload = function() {
                    window.print();
                }
            </script>
        </body>
        </html>
    `);
    
    printWindow.document.close();
}

// Logout
function logout() {
    // Reset displays
    document.getElementById('welcomeScreen').style.display = 'block';
    document.getElementById('existingEmployerLogin').style.display = 'none';
    document.getElementById('newEmployerLogin').style.display = 'none';
    document.getElementById('addEmployeeLogin').style.display = 'none';
    document.getElementById('handbookSection').style.display = 'none';
    document.getElementById('formContainer').style.display = 'none';
    document.getElementById('adminSettingsModal').style.display = 'none';

    // Clear form
    document.getElementById('agreement-form').reset();
    
    // Reset variables
    currentEmployee = '';
    isAdminMode = false;
    requiredFields = {};
}

// Print form
function printForm() {
    const formContent = document.getElementById('agreement-form').innerHTML;
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Employment Agreement Form</title>
            <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
            <style>
                body {
                    font-family: 'Poppins', sans-serif;
                    line-height: 1.6;
                    margin: 20px;
                    color: #333;
                }
                h2 {
                    text-align: center;
                    color: #ff6b6b;
                    font-size: 28px;
                    margin-bottom: 20px;
                }
                .form-section {
                    margin-bottom: 30px;
                    padding: 20px;
                    border: 1px solid #eee;
                    border-radius: 8px;
                }
                .form-section h2 {
                    color: #ff6b6b;
                    font-size: 24px;
                    margin-bottom: 20px;
                    text-align: left;
                    border-bottom: 1px solid #eee;
                    padding-bottom: 10px;
                }
                .form-group {
                    margin-bottom: 20px;
                }
                label {
                    display: block;
                    margin-bottom: 8px;
                    font-weight: 500;
                    font-size: 16px;
                }
                .form-control {
                    width: 100%;
                    padding: 10px;
                    border: 1px solid #ddd;
                    border-radius: 5px;
                    font-size: 16px;
                    margin-bottom: 10px;
                }
                .button-group {
                    display: none;
                }
                .field-with-checkbox {
                    display: none;
                }
                @media print {
                    .form-control {
                        border: none;
                        padding: 5px 0;
                    }
                }
            </style>
        </head>
        <body>
            <h2>Employment Agreement Form</h2>
            ${formContent}
            <script>
                window.onload = function() {
                    window.print();
                }
            </script>
        </body>
        </html>
    `);
    
    printWindow.document.close();
}