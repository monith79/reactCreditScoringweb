import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrashAlt, faPrint, faHome, faSave, faList } from '@fortawesome/free-solid-svg-icons';

// Model Data from acleda-mobile-merchant.js
const modelData = {
    intercept: -6.942929310903750000,
    riskLevels: [
        { level: 1, cutoff: 0.000332212049610786 },
        { level: 2, cutoff: 0.001005118894981920 },
        { level: 3, cutoff: 0.001936643991267360 },
        { level: 4, cutoff: 0.003871261898423200 },
        { level: 5, cutoff: 0.009143561151640650 },
        { level: 6, cutoff: 0.023336345183483400 }
    ],
    variables: {
        cus_age_grp: {
            bins: [28, 31, 32, 34, 36, 38, 40, 42, 45],
            coeffs: [0, -0.2215579251, -0.1111610513, -0.3509166679, -0.0466346879, 0.0085912397, -0.3021922699, 0.0202442463, 0.0911803683, -0.2820276743]
        },
        region: {
            bins: [],
            coeffs: {
                "Banteay Meanchey": 0,
                "Battambang": -0.2271746379,
                "Kampong Cham": -0.0056794696,
                "Kampong Chhnang": 0.2664868672,
                "Kampong Speu": 1.1815052240,
                "Kampong Thom": 0.0491535302,
                "Kampot": 0.0632913258,
                "Kandal": 1.5178051694,
                "Kep": 0.7465249591,
                "Koh Kong": 1.1144463579,
                "Kratie": 1.8016613791,
                "Mondul Kiri": 1.7323279649,
                "Oddar Meanchey": -0.0654632525,
                "Pailin": 1.3147936916,
                "Phnom Penh": 2.0552558300,
                "Preah Sihanouk": 1.3385539760,
                "Preah Vihear": 1.0162893584,
                "Prey Veng": 0.0765680526,
                "Pursat": 2.0564180561,
                "Ratanak Kiri": 1.8363658345,
                "Siemreap": 0.5045787465,
                "Stung Treng": -11.0957958519,
                "Svay Rieng": -1.4041297034,
                "Takeo": 0.1788555721,
                "Tboung Khmum": 0.1242879166
            }
        },
        relationship_age_grp: {
            bins: [8, 26, 54, 73, 93, 110, 128, 150, 172],
            coeffs: [-0.4773207292, -0.1431070113, -0.4892299813, -0.5352786717, -0.8216515787, 0, -0.1797249470, -0.6858808275, 0.0373090898, -0.5745197695]
        },
        limit_grp: {
            bins: [2750, 4800, 9900, 33000],
            coeffs: [0, -0.3695237669, -1.4383991208, -1.8911624006, 0.1777047664]
        },
        turnover_credit_count_grp: {
            bins: [0, 1, 3, 4, 7, 11, 17, 35],
            coeffs: [0, 0.8034039620, 0.6163018779, 0.2375870941, 0.0374247863, 0.3368682555, -0.0338327446, -0.4848952676, -0.4962918371]
        },
        turnover_debit_amt_grp: {
            bins: [2.25, 760.66, 1621.34, 2686.47, 4025, 5799.92, 8733.26, 10740.46, 12989.16],
            coeffs: [-1.3318073042, 0.7877575186, 0, -0.1978272309, -0.7659179750, -1.2595614448, -2.2668769563, -1.1696652235, -1.3738355914, -2.3361571861]
        },
        utilization_grp: {
            bins: [221.99, 1515, 2774.63, 4328.45, 5928.94, 8071.79, 9290.19, 9941.39],
            coeffs: [1.1244404889, 0, 1.2248187087, 2.0569478990, 3.2310813364, 3.4353700764, 3.5552362351, 3.4467691960, 4.6286232928]
        }
    }
};

const getBin = (value, bins, coeffs, isText = false, textValue = "") => {
    if (isText) {
        return { label: textValue, coeff: coeffs[textValue] || 0 };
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

function AcledaMobileMerchantCalculator() {
    const [clientName, setClientName] = useState('');
    const [cif, setCif] = useState('');
    const [region, setRegion] = useState('Kampong Chhnang');
    const [dob, setDob] = useState('');
    const [openDate, setOpenDate] = useState('');
    const [loanOutstanding, setLoanOutstanding] = useState(0);
    const [loanSize, setLoanSize] = useState(0);
    const [avgCashTransaction, setAvgCashTransaction] = useState(0);
    const [avgWithdrawal, setAvgWithdrawal] = useState(0);
    const [recommendationText, setRecommendationText] = useState('');
    const [recommendationSignature, setRecommendationSignature] = useState('');
    const [overrideText, setOverrideText] = useState('');
    const [overrideSignature, setOverrideSignature] = useState('');
    
    const [finalScore, setFinalScore] = useState('');
    const [riskLevel, setRiskLevel] = useState('');
    const [variableEstimates, setVariableEstimates] = useState({});

    useEffect(() => {
        let cus_age = 0;
        if (dob) {
            cus_age = Math.round((new Date() - new Date(dob)) / (365.25 * 24 * 60 * 60 * 1000));
        }

        let relationship_age = 0;
        if (openDate) {
            relationship_age = Math.round(((new Date() - new Date(openDate)) / (365.25 * 24 * 60 * 60 * 1000)) * 12);
        }
        
        const utilization = loanSize * 0.6105; 

        let totalEstimate = modelData.intercept;
        const newEstimates = {};

        const variables = {
            cus_age_grp: cus_age,
            region: region,
            relationship_age_grp: relationship_age,
            limit_grp: loanSize,
            turnover_credit_count_grp: avgCashTransaction,
            turnover_debit_amt_grp: avgWithdrawal,
            utilization_grp: utilization,
        };

        for (const varName in variables) {
            const variableData = modelData.variables[varName];
            const isText = varName === 'region';
            const binResult = getBin(variables[varName], variableData.bins, variableData.coeffs, isText, variables[varName]);
            
            newEstimates[varName] = {
                info: variables[varName],
                input: binResult.label,
                coeff: binResult.coeff,
                estimate: binResult.coeff
            };
            totalEstimate += binResult.coeff;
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
    }, [clientName, cif, region, dob, openDate, loanOutstanding, loanSize, avgCashTransaction, avgWithdrawal]);

    const handleClear = () => {
        setClientName('');
        setCif('');
        setRegion('Kampong Chhnang');
        setDob('');
        setOpenDate('');
        setLoanOutstanding(0);
        setLoanSize(0);
        setAvgCashTransaction(0);
        setAvgWithdrawal(0);
        setRecommendationText('');
        setRecommendationSignature('');
        setOverrideText('');
        setOverrideSignature('');
    };

    const handlePrint = () => {
        window.print();
    };

    const handleSave = () => {
        const clientData = {
            clientName: clientName,
            cif: cif,
            loanSize: loanSize,
            finalScore: finalScore,
            riskLevel: riskLevel,
        };
        let database = JSON.parse(localStorage.getItem('acledaMobileLoanData')) || [];
        database.push(clientData);
        localStorage.setItem('acledaMobileLoanData', JSON.stringify(database));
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
                        <label htmlFor="region">Region:</label>
                         <select id="region" value={region} onChange={(e) => setRegion(e.target.value)}>
                            <option>Banteay Meanchey</option>
                            <option>Battambang</option>
                            <option>Kampong Cham</option>
                            <option>Kampong Chhnang</option>
                            <option>Kampong Speu</option>
                            <option>Kampong Thom</option>
                            <option>Kampot</option>
                            <option>Kandal</option>
                            <option>Kep</option>
                            <option>Koh Kong</option>
                            <option>Kratie</option>
                            <option>Mondul Kiri</option>
                            <option>Oddar Meanchey</option>
                            <option>Pailin</option>
                            <option>Phnom Penh</option>
                            <option>Preah Sihanouk</option>
                            <option>Preah Vihear</option>
                            <option>Prey Veng</option>
                            <option>Pursat</option>
                            <option>Ratanak Kiri</option>
                            <option>Siemreap</option>
                            <option>Stung Treng</option>
                            <option>Svay Rieng</option>
                            <option>Takeo</option>
                            <option>Tboung Khmum</option>
                        </select>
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
                        <label htmlFor="avg-monthly-cash-transaction">Average Monthly Cash Transaction:</label>
                        <input type="number" id="avg-monthly-cash-transaction" step="0.01" placeholder="transaction" value={avgCashTransaction} onChange={(e) => setAvgCashTransaction(parseFloat(e.target.value) || 0)} />
                    </div>
                     <div className="form-row">
                        <label htmlFor="avg-monthly-withdrawal">Average Monthly Withdrawal Balance in USD:</label>
                        <input type="number" id="avg-monthly-withdrawal" step="0.01" placeholder="USD" value={avgWithdrawal} onChange={(e) => setAvgWithdrawal(parseFloat(e.target.value) || 0)} />
                    </div>
                </div>
                <div className="form-actions">
                    <Link to="/" className="action-btn"><FontAwesomeIcon icon={faHome} /><span className="btn-text">HOME</span></Link>
                    <button className="action-btn" onClick={handleClear}><FontAwesomeIcon icon={faTrashAlt} /><span className="btn-text">DELETE</span></button>
                    <button className="action-btn" onClick={handleSave}><FontAwesomeIcon icon={faSave} /><span className="btn-text">SAVE</span></button>
                    <button className="action-btn" onClick={handlePrint}><FontAwesomeIcon icon={faPrint} /><span className="btn-text">PRINT</span></button>
                    <Link to="/acleda-mobile-merchant-list" className="action-btn"><FontAwesomeIcon icon={faList} /><span className="btn-text">LIST</span></Link>
                </div>
            </section>

            <section className="scorecard-section">
                 <div className="scorecard-header">
                     <p>ដំណាក់កាលទី១៖ គណនាពិន្ទុឥណទានរបស់អតិថិជនស្របតាមក្រឹត្យវាយតម្លៃឥណទានស្វ័យប្រវត្តិ។</p>
                     <p id="current-date-display">ថ្ងៃខែឆ្នាំធ្វើបច្ចុប្បន្នភាព៖ {new Date().toLocaleDateString('km-KH')}</p>
                </div>
                <h3 className="scorecard-title">Scorecard Calculator (ACLEDA Mobile Merchants)</h3>
                <div className="scorecard-info">
                    <span>អតិថិជន: <span className="value">{clientName || ''}</span></span>
                    <span>លេខសម្គាល់: <span className="value">{cif || ''}</span></span>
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
                            <tr><td>risk_level_1</td><td>&lt;= 0.0003</td><td>8,113</td><td>1</td><td>0.0123%</td></tr>
                            <tr><td>risk_level_2</td><td>&lt;= 0.001</td><td>8,112</td><td>7</td><td>0.0863%</td></tr>
                            <tr><td>risk_level_3</td><td>&lt;= 0.0019</td><td>6,085</td><td>7</td><td>0.1150%</td></tr>
                            <tr><td>risk_level_4</td><td>&lt;= 0.0039</td><td>6,084</td><td>9</td><td>0.1479%</td></tr>
                            <tr><td>risk_level_5</td><td>&lt;= 0.0091</td><td>6,084</td><td>39</td><td>0.6410%</td></tr>
                            <tr><td>risk_level_6</td><td>&lt;= 0.0233</td><td>4,056</td><td>60</td><td>1.4793%</td></tr>
                            <tr><td>risk_level_7</td><td>&gt; 0.0233</td><td>2,029</td><td>106</td><td>5.2242%</td></tr>
                        </tbody>
                         <tfoot>
                            <tr><td colSpan="2"></td><td>40,563</td><td>229</td><td>0.5646%</td></tr>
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

export default AcledaMobileMerchantCalculator;