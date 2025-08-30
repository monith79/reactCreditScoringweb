import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';

function MicroEnterprisesList() {
    const [loanList, setLoanList] = useState([]);

    useEffect(() => {
        const database = JSON.parse(localStorage.getItem('microEnterprisesLoanData')) || [];
        setLoanList(database);
    }, []);

    return (
        <div className="staff-loan-container">
            <header className="staff-loan-header">
                <h2>បញ្ជី​ឥណទាន​សហគ្រាស​ខ្នាត​តូច​បំផុត​ដែល​បាន​រក្សា​ទុក</h2>
            </header>

            <section className="client-info-section" style={{ backgroundColor: '#f0f0f0', padding: '10px' }}>
                <Link to="/micro-enterprises-loan" className="action-btn" id="btnBack">
                    <FontAwesomeIcon icon={faArrowLeft} />
                    <span className="btn-text">BACK</span>
                </Link>
            </section>

            <section className="variables-section">
                <div className="table-wrapper">
                    <table className="variables-table">
                        <thead>
                            <tr>
                                <th>Client Name</th>
                                <th>CIF</th>
                                <th>Loan Size (USD)</th>
                                <th>Tenure</th>
                                <th>Final Score</th>
                                <th>Risk Level</th>
                            </tr>
                        </thead>
                        <tbody id="loan-list-body">
                            {loanList.length > 0 ? (
                                loanList.map((data, index) => (
                                    <tr key={index}>
                                        <td>{data.clientName || ''}</td>
                                        <td>{data.cif || ''}</td>
                                        <td>{parseFloat(data.loanSize || 0).toFixed(2)}</td>
                                        <td>{data.tenure || ''}</td>
                                        <td>{parseFloat(data.finalScore || 0).toFixed(10)}</td>
                                        <td>{data.riskLevel || ''}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center' }}>No saved data found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

export default MicroEnterprisesList;