import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrashAlt, faPrint, faHome, faSave, faList } from '@fortawesome/free-solid-svg-icons';

const modelData = {
    intercept: -10.295547858,
    riskLevels: [
        { level: 1, cutoff: 0.0000000001 },
        { level: 2, cutoff: 0.0000001620 },
        { level: 3, cutoff: 0.0000036189 },
        { level: 4, cutoff: 0.0000194776 },
        { level: 5, cutoff: 0.0003017927 },
        { level: 6, cutoff: 0.0162664589 }
    ],
    variables: {
        relationship_age_grp: {
            bins: [4, 13, 46, 70, 84, 95, 107, 126, 151],
            coeffs: [
                -0.9568085902,
                -8.2936287470,
                -5.4443492416,
                -2.6938430465,
                -1.6629728895,
                -2.3620215776,
                0.0000000000,
                -2.1727368157,
                -5.4798501612,
                -3.8842283460
            ]
        },
        cus_age_grp: {
            bins: [26, 28, 29, 30, 31, 33, 34, 35, 38],
            coeffs: [
                0.0000000000,
                1.5209646343,
                1.6558473117,
                3.3549473458,
                -0.6647908307,
                0.9800943376,
                1.0596813010,
                -1.6267938364,
                1.6619134671,
                1.7282031747
            ]
        },
        inst_amt_grp: {
            bins: [139.39, 191.19, 209.30, 237.94, 264.66, 302.91, 344.19, 401.58, 478.39],
            coeffs: [
                0.0000000000,
                1.5588440583,
                -0.8901428279,
                1.7825674013,
                5.9879326045,
                3.3455313717,
                -0.8297930929,
                8.4898517452,
                9.1267801534,
                4.0552838581
            ]
        },
        payment_amt_grp: {
            bins: [115.51, 165.41, 188.04, 202.72, 225.39, 254.93, 294.71, 342.54, 416.64],
            coeffs: [
                0.0000000000,
                -2.1147718087,
                -3.3152454391,
                -0.1131835723,
                -1.4102112864,
                -5.9967225368,
                -5.3475738468,
                -23.6800127460,
                -6.3485080752,
                -5.4984434054
            ]
        },
        outstanding_grp: {
            bins: [11110.17, 18645.07, 24720.62, 30092.52, 36003.95, 43588.70, 52596.10, 59065.85, 76642.95],
            coeffs: [
                0.0000000000,
                1.2029266909,
                0.7733742364,
                2.4692568971,
                5.5603130938,
                -19.2268449739,
                5.8806203561,
                6.4708999485,
                7.6090583566,
                -1.8051093878
            ]
        },
        approved_limit_grp: {
            bins: [13800, 19268, 21966, 24990, 29276, 33867.07, 39883, 48930, 63900],
            coeffs: [
                0.0000000000,
                5.4625227185,
                -1.5870513033,
                1.4945703893,
                1.5276360528,
                1.3859334006,
                2.8434755659,
                -0.3212108472,
                1.0300531389,
                2.9687102987
            ]
        },
        prn_amt_grp: {
            bins: [13376.68, 18356.48, 21183, 24394.54, 27888.70, 31950, 37200, 44800.90, 58800],
            coeffs: [
                0.0000000000,
                -0.6295507862,
                0.5636910573,
                -0.7623453009,
                -7.9278248717,
                -3.4879889756,
                -5.2924389970,
                -6.0772472917,
                -6.5132036954,
                -4.6141652943
            ]
        },
        tenure_grp: {
            bins: [160, 179, 180, 230, 239],
            coeffs: [
                0.0000000000,
                -3.6512793625,
                1.4240332973,
                0.5217269420,
                0.0976681759,
                -2.3386458073
            ]
        },
        total_revenue_grp: {
            bins: [5580, 7188, 7944, 9204, 11124, 13080, 13230],
            coeffs: [
                -0.8474217804,
                0.1500919450,
                -1.9003830883,
                0.1378715699,
                0.0000000000,
                2.0838238657,
                -0.7989997120,
                -0.8605146829
            ]
        },
        dpd_15_flag: {
            bins: [],
            coeffs: [16.6795747858]
        }
    }
};

const getBin = (value, bins, coeffs) => {
    if (bins.length === 0) { 
        const inputValue = value > 0 ? 1 : 0;
        return { label: inputValue.toString(), coeff: coeffs[0] };
    }
    if (coeffs.length !== bins.length + 1) {
        return { label: 'Data Error', coeff: 0 };
    }
    for (let i = 0; i < bins.length; i++) {
        if (value <= bins[i]) {
            return { label: `<=${bins[i]}`, coeff: coeffs[i] };
        }
    }
    return { label: `>${bins[bins.length - 1]}`, coeff: coeffs[bins.length] };
};

const formatNumber = (value, decimals = 2) => {
    return isNaN(value) ? 'N/A' : parseFloat(value).toFixed(decimals);
};

function StaffHousingLoanCalculator() {
    const [clientName, setClientName] = useState('');
    const [cif, setCif] = useState('');
    const [dob, setDob] = useState('');
    const [openDate, setOpenDate] = useState('');
    const [loanSize, setLoanSize] = useState(0);
    const [tenure, setTenure] = useState(0);
    const [rate, setRate] = useState(0);
    const [annualIncome, setAnnualIncome] = useState(0);
    const [loanOutstanding, setLoanOutstanding] = useState(0);
    const [recommendationText, setRecommendationText] = useState('');
    const [recommendationSignature, setRecommendationSignature] = useState('');
    const [overrideText, setOverrideText] = useState('');
    const [overrideSignature, setOverrideSignature] = useState('');

    const [finalScore, setFinalScore] = useState('');
    const [riskLevel, setRiskLevel] = useState('');
    const [amortizedPayment, setAmortizedPayment] = useState(0);
    const [variableEstimates, setVariableEstimates] = useState({});

    useEffect(() => {
        const cus_age = dob ? Math.floor((new Date() - new Date(dob)) / (365.25 * 24 * 60 * 60 * 1000)) : 0;
        const relationship_age = openDate ? Math.round(((new Date() - new Date(openDate)) / (365.25 * 24 * 60 * 60 * 1000)) * 12) : 0;

        let pmt = 0;
        const annualRate = rate / 100;
        if (loanSize > 0 && annualRate > 0 && tenure > 0) {
            const monthlyRate = annualRate / 12;
            if (monthlyRate > 0) {
                pmt = (loanSize * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -tenure));
            }
        }
        setAmortizedPayment(pmt);
        const calculated_outstanding = pmt * tenure;
        const dpd_15_flag = 0;

        const newEstimates = {};
        let totalEstimate = modelData.intercept;

        const variables = {
            cus_age_grp: cus_age,
            relationship_age_grp: relationship_age,
            total_revenue_grp: annualIncome,
            approved_limit_grp: loanOutstanding,
            prn_amt_grp: loanSize,
            inst_amt_grp: pmt,
            tenure_grp: tenure,
            outstanding_grp: calculated_outstanding,
            dpd_15_flag: dpd_15_flag,
            payment_amt_grp: pmt
        };

        for (const varName in variables) {
            const variableData = modelData.variables[varName];
            const binResult = getBin(variables[varName], variableData.bins, variableData.coeffs);
            let estimateValue = binResult.coeff;
            if (varName === 'dpd_15_flag') {
                const dpd_input = variables[varName] > 0 ? 1 : 0;
                estimateValue = binResult.coeff * dpd_input;
            }

            newEstimates[varName] = {
                info: variables[varName],
                input: binResult.label,
                coeff: binResult.coeff,
                estimate: estimateValue
            };
            totalEstimate += estimateValue;
        }

        setVariableEstimates(newEstimates);

        const calculatedFinalScore = Math.exp(totalEstimate) / (1 + Math.exp(totalEstimate));
        setFinalScore(calculatedFinalScore.toFixed(10));

        let risk = 7;
        for (const level of modelData.riskLevels) {
            if (calculatedFinalScore <= level.cutoff) {
                risk = level.level;
                break;
            }
        }
        setRiskLevel(`Risk Level ${risk}`);

    }, [clientName, cif, dob, openDate, loanSize, tenure, rate, annualIncome, loanOutstanding]);

    const handleClear = () => {
        setClientName('');
        setCif('');
        setDob('');
        setOpenDate('');
        setLoanSize(0);
        setTenure(0);
        setRate(0);
        setAnnualIncome(0);
        setLoanOutstanding(0);
        setRecommendationText('');
        setRecommendationSignature('');
        setOverrideText('');
        setOverrideSignature('');
    };

    const handlePrint = () => {
        window.print();
    };
    
    // Placeholder for save functionality
    const handleSave = () => {
        const clientData = {
            clientName: clientName,
            cif: cif,
            loanSize: loanSize,
            tenure: tenure,
            finalScore: finalScore,
            riskLevel: riskLevel,
        };
        let database = JSON.parse(localStorage.getItem('staffHousingLoanData')) || [];
        database.push(clientData);
        localStorage.setItem('staffHousingLoanData', JSON.stringify(database));
        alert('Data saved!');
    };

    return (
        <div className="staff-loan-container">
            <header className="staff-loan-header">
                <h2>សូមបញ្ចូលព័ត៌មានអតិថិជន និងព័ត៌មានឥណទាន</h2>
            </header>

            <section className="client-info-section">
                <div className="client-form">
                    <div className="form-row">
                        <label htmlFor="client-name">Client Name:</label>
                        <input type="text" id="client-name" placeholder="Enter Client Name" value={clientName} onChange={(e) => setClientName(e.target.value)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="cif">CIF:</label>
                        <input type="number" id="cif" placeholder="Enter CIF as number" value={cif} onChange={(e) => setCif(e.target.value)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="client-dob">Date of Birth:</label>
                        <input type="date" id="client-dob" value={dob} onChange={(e) => setDob(e.target.value)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="bank-act-open-date">Date of Opening Bank Account:</label>
                        <input type="date" id="bank-act-open-date" value={openDate} onChange={(e) => setOpenDate(e.target.value)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="loan-outstanding-usd">Loan Outstanding in USD:</label>
                        <input type="number" id="loan-outstanding-usd" step="0.01" placeholder="USD" value={loanOutstanding} onChange={(e) => setLoanOutstanding(parseFloat(e.target.value) || 0)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="loan-size-usd">Loan Size in USD:</label>
                        <input type="number" id="loan-size-usd" step="0.01" placeholder="USD" value={loanSize} onChange={(e) => setLoanSize(parseFloat(e.target.value) || 0)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="loan-tenure">Tenure:</label>
                        <input type="number" id="loan-tenure" placeholder="in months" value={tenure} onChange={(e) => setTenure(parseInt(e.target.value) || 0)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="rate-per-year">Rate Per Year (%):</label>
                        <input type="number" id="rate-per-year" step="0.01" placeholder="e.g., 12.00" value={rate} onChange={(e) => setRate(parseFloat(e.target.value) || 0)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="annual-income">Annual Income:</label>
                        <input type="number" id="annual-income" step="0.01" placeholder="USD" value={annualIncome} onChange={(e) => setAnnualIncome(parseFloat(e.target.value) || 0)} />
                    </div>
                </div>
                <div className="form-actions">
                    <Link to="/" className="action-btn"><FontAwesomeIcon icon={faHome} /><span className="btn-text">HOME</span></Link>
                    <button className="action-btn" onClick={handleClear}><FontAwesomeIcon icon={faTrashAlt} /><span className="btn-text">DELETE</span></button>
                    <button className="action-btn" onClick={handleSave}><FontAwesomeIcon icon={faSave} /><span className="btn-text">SAVE</span></button>
                    <button className="action-btn" onClick={handlePrint}><FontAwesomeIcon icon={faPrint} /><span className="btn-text">PRINT</span></button>
                    <Link to="/staff-housing-loan-list" className="action-btn"><FontAwesomeIcon icon={faList} /><span className="btn-text">LIST</span></Link>
                </div>
            </section>

            <section className="scorecard-section">
                <div className="scorecard-header">
                    <p>ដំណាក់កាលទី១៖ គណនាពិន្ទុឥណទានរបស់អតិថិជនស្របតាមក្រឹត្យវាយតម្លៃឥណទានស្វ័យប្រវត្តិ។</p>
                    <p id="current-date-display">ថ្ងៃខែឆ្នាំធ្វើបច្ចុប្បន្នភាព៖ {new Date().toLocaleDateString('km-KH')}</p>
                </div>
                <h3 className="scorecard-title">Scorecard Calculator (Staff_Housing_Loan)</h3>
                <div className="scorecard-info">
                    <span>អតិថិជន: <span className="value">{clientName || 'Enter Client Name'}</span></span>
                    <span>លេខសម្គាល់: <span className="value">{cif || 'Enter CIF as number'}</span></span>
                </div>
                <div className="table-wrapper">
                    <table className="scorecard-table">
                        <thead>
                            <tr>
                                <th>Risk Level</th>
                                <th>Cut Off Value</th>
                                <th>Total Count</th>
                                <th>Actual Default</th>
                                <th>ODR</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr><td>risk_level_1</td><td>&lt;= 0</td><td>641</td><td>0</td><td>0.0000%</td></tr>
                            <tr><td>risk_level_2</td><td>&lt;= 0</td><td>640</td><td>0</td><td>0.0000%</td></tr>
                            <tr><td>risk_level_3</td><td>&lt;= 0</td><td>481</td><td>0</td><td>0.0000%</td></tr>
                            <tr><td>risk_level_4</td><td>&lt;= 0</td><td>480</td><td>0</td><td>0.0000%</td></tr>
                            <tr><td>risk_level_5</td><td>&lt;= 0.0003</td><td>480</td><td>0</td><td>0.0000%</td></tr>
                            <tr><td>risk_level_6</td><td>&lt;= 0.0163</td><td>480</td><td>4</td><td>0.8333%</td></tr>
                            <tr><td>risk_level_7</td><td>&gt; 0.0163</td><td>161</td><td>40</td><td>24.8447%</td></tr>
                        </tbody>
                        <tfoot>
                            <tr><td colSpan="2"></td><td>3,203</td><td>44</td><td>1.3737%</td></tr>
                        </tfoot>
                    </table>
                </div>
            </section>

            <section className="variables-section">
                <div className="table-wrapper">
                    <table className="variables-table">
                        <thead>
                            <tr>
                                <th>Variables</th>
                                <th>Coefficient</th>
                                <th>Estimates</th>
                                <th>Input</th>
                                <th>Information</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Object.entries(variableEstimates).map(([varName, data]) => (
                                <tr key={varName}>
                                    <td>{varName}</td>
                                    <td>{formatNumber(data.coeff, 10)}</td>
                                    <td>{formatNumber(data.estimate, 10)}</td>
                                    <td className="yellow-bg">{data.input}</td>
                                    <td>{formatNumber(data.info, 2)}</td>
                                </tr>
                            ))}
                            <tr>
                                <td>(Intercept)</td>
                                <td>{modelData.intercept.toFixed(10)}</td>
                                <td>{modelData.intercept.toFixed(10)}</td>
                                <td></td>
                                <td></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="final-score-section">
                <div className="score-row">
                    <label>FINAL SCORE</label>
                    <input type="text" id="final-score" value={finalScore} readOnly />
                </div>
                <div className="score-row">
                    <label>RISK LEVEL</label>
                    <input type="text" id="risk-level" value={riskLevel} readOnly />
                </div>
            </section>

            <section className="recommendation-section">
                <div className="rec-row">
                    <div className="rec-input-group">
                        <label htmlFor="recommendation-text">Recommend on scoring result:</label>
                        <textarea id="recommendation-text" rows="4" placeholder="Enter recommendation..." value={recommendationText} onChange={(e) => setRecommendationText(e.target.value)}></textarea>
                    </div>
                    <div className="rec-signature-group">
                        <input type="text" id="recommendation-signature" value={recommendationSignature} onChange={(e) => setRecommendationSignature(e.target.value)} />
                        <label htmlFor="recommendation-signature">Name and Signature</label>
                    </div>
                </div>
                <div className="rec-row">
                    <div className="rec-input-group">
                        <label htmlFor="override-text">Override Reasons/justification:</label>
                        <textarea id="override-text" rows="4" placeholder="Enter justification..." value={overrideText} onChange={(e) => setOverrideText(e.target.value)}></textarea>
                    </div>
                    <div className="rec-signature-group">
                        <input type="text" id="override-signature" value={overrideSignature} onChange={(e) => setOverrideSignature(e.target.value)} />
                        <label htmlFor="override-signature">Name and Signature</label>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default StaffHousingLoanCalculator;