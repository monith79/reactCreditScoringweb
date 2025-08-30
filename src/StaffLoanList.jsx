import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faEdit } from '@fortawesome/free-solid-svg-icons';

function StaffLoanList() {
    const [clientList, setClientList] = useState([]);

    useEffect(() => {
        const database = JSON.parse(localStorage.getItem('staffLoanData')) || [];
        setClientList(database);
    }, []);

    const handleEdit = (index) => {
        // This is a placeholder for the edit functionality.
        // In a real application, you would navigate to the edit form with the client data.
        alert(`Navigating to edit client at index: ${index}`);
    };

    return (
        <div className="staff-loan-container">
            <header className="staff-loan-header">
                <h2>List of Staff Loan Score Card</h2>
            </header>
            <section className="list-section">
                <div className="table-wrapper">
                    <table className="list-table">
                        <thead>
                            <tr>
                                <th>Client Name</th>
                                <th>CIF</th>
                                <th>Date of Birth</th>
                                <th>Date of Opening Bank Account</th>
                                <th>Loan Size (USD)</th>
                                <th>Tenure</th>
                                <th>Rate Per Year (%)</th>
                                <th>Annual Income</th>
                                <th>Final Score</th>
                                <th>Risk Level</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="client-list">
                            {clientList.length > 0 ? (
                                clientList.map((client, index) => (
                                    <tr key={index}>
                                        <td>{client.clientName || ''}</td>
                                        <td>{client.cif || ''}</td>
                                        <td>{client.dob || ''}</td>
                                        <td>{client.openDate || ''}</td>
                                        <td>{client.loanSize || ''}</td>
                                        <td>{client.tenure || ''}</td>
                                        <td>{client.rate || ''}</td>
                                        <td>{client.income || ''}</td>
                                        <td>{client.finalScore || ''}</td>
                                        <td>{client.riskLevel || ''}</td>
                                        <td className="actions-cell">
                                            <button className="action-btn edit-btn" onClick={() => handleEdit(index)} title="Edit">
                                                <FontAwesomeIcon icon={faEdit} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="11" style={{ textAlign: 'center' }}>No saved data found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
            <div className="form-actions-list">
                <Link to="/staff-loan" className="action-btn" id="btnBack">
                    <FontAwesomeIcon icon={faArrowLeft} />
                    <span className="btn-text">BACK</span>
                </Link>
            </div>
        </div>
    );
}

export default StaffLoanList;