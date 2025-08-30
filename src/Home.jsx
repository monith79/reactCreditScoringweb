import React from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faQuestionCircle } from '@fortawesome/free-solid-svg-icons';

function Home() {
    return (
        <div className="calculator-window">
            <header className="app-header">
                <h1>ឥណទានឥណទានគាំទ្រការគណនា (Credit Scoring Calculator)</h1>
            </header>

            <main className="content-area">
                <h2 className="content-title">ប្រភេទនៃម៉ាស៊ីនគិតលេខ (Type of Calculators)</h2>
                
                <div className="loan-options">
                    <div className="loan-option">
                        <Link to="/staff-loan" className="loan-button">Staff Loan</Link>
                        <span className="loan-description">ឥណទានបុគ្គលិក</span>
                    </div>
                    <div className="loan-option">
                        <Link to="/staff-housing-loan" className="loan-button">Staff Housing Loan</Link>
                        <span className="loan-description">ឥណទានគេហដ្ឋានបុគ្គលិក</span>
                    </div>
                    <div className="loan-option">
                        <Link to="/personal-others" className="loan-button">Personal and Others</Link>
                        <span className="loan-description">ឥណទានសម្រាប់ប្រើប្រាស់ផ្ទាល់ខ្លួន និងឥណទានផ្សេងៗ</span>
                    </div>
                    <div className="loan-option">
                        <Link to="/home-improvement-loan" className="loan-button">Home Improvement Loan</Link>
                        <span className="loan-description">ឥណទានកែលម្អគេហដ្ឋាន</span>
                    </div>
                    <div className="loan-option">
                        <Link to="/public-housing-loan" className="loan-button">Public Housing Loan</Link>
                        <span className="loan-description">ឥណទានគេហដ្ឋាន</span>
                    </div>
                    <div className="loan-option">
                        <Link to="/credit-card" className="loan-button">Credit Card</Link>
                        <span className="loan-description">បណ្ណឥណទាន Visa, Master, Consumer Card</span>
                    </div>
                    <div className="loan-option">
                        <Link to="/micro-enterprises-loan" className="loan-button">Micro Enterprises Loan</Link>
                        <span className="loan-description">ឥណទានសហគ្រាសខ្នាតតូចបំផុត</span>
                    </div>
                    <div className="loan-option">
                        <Link to="/acleda-mobile-merchant" className="loan-button">ACLEDA Mobile Merchants</Link>
                        <span className="loan-description">ឥណទានសម្រាប់អាជីវករតាមរយៈទូរស័ព្ទចល័ត</span>
                    </div>
                </div>

                <aside className="help-widget">
                    <button className="help-button-main">?</button>
                    <p className="help-text">ជំនួយ</p>
                    <div className="help-button-secondary"></div>
                </aside>
            </main>

            <footer className="app-footer">
                <span className="footer-left">នាយកដ្ឋានវិភាគទិន្នន័យឥណទាន (Credit Data Analytics Division)</span>
                <span className="footer-right">Version V2.0</span>
            </footer>
        </div>
    );
}

export default Home;