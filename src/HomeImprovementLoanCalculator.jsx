import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrashAlt, faPrint, faHome, faSave, faList } from '@fortawesome/free-solid-svg-icons';

// Model Data from home-improvement-loan.js
const modelData = {
    intercept: -6.2047,
    riskLevels: [
        { level: 1, cutoff: 0.000857619288961989 },
        { level: 2, cutoff: 0.0019082512619368 },
        { level: 3, cutoff: 0.00316759763876359 },
        { level: 4, cutoff: 0.0048964265617004 },
        { level: 5, cutoff: 0.0082014171185383 },
        { level: 6, cutoff: 0.0235969142186114 }
    ],
    variables: {
        cus_age_grp: {
            bins: [28, 31, 34, 36, 39, 43, 46, 50, 55],
            coeffs: [0.0000000000, -0.1506069814, -0.0205517178, 0.2257241409, 0.1498827178, 0.0008105779, -0.5610793691, -0.0047822490, -0.3478490845, -0.1159278396]
        },
        relationship_age_grp: {
            bins: [0, 11, 22, 32, 44, 56, 72, 90, 111],
            coeffs: [0.0000000000, -0.1221048166, -0.1908677923, -0.3545082873, -0.1835664010, -0.0430799768, -0.1224879122, 0.1594917848, -0.3341168185, 0.1789159783]
        },
        region: {
            bins: [],
            coeffs: {
                "Banteay Meanchey": 0,
                "Battambang": 0.9813204823,
                "Kampong Cham": -0.1890067212,
                "Kampong Chhnang": 0.9064788756,
                "Kampong Speu": 0.6615921195,
                "Kampong Thom": -14.1566655818,
                "Kampot": 0.0646622526,
                "Kandal": -0.3900485050,
                "Koh Kong": 0.2573269929,
                "Kratie": 0.6234911127,
                "Mondul Kiri": -0.9322157387,
                "Oddar Meanchey": 0.6749382594,
                "Pailin": 1.6872275996,
                "Phnom Penh": 0.1630972575,
                "Preah Sihanouk": 1.1230069326,
                "Prey Veng": 0.3062391507,
                "Pursat": 1.0781258257,
                "Ratanak Kiri": 1.8963352350,
                "Siemreap": 0.5358784756,
                "Stung Treng": -0.4520460429,
                "Svay Rieng": 0.8028751194,
                "Takeo": -0.9030817446,
                "Tboung Khmum": -15.9762504384
            }
        },
        tenure_grp: {
            bins: [35, 47, 52, 59, 71],
            coeffs: [0.0000000000, -0.2655982601, -0.4199458221, -0.0410952929, -0.4182559083, -0.6088247216]
        },
        approved_limit_grp: {
            bins: [3994, 5483.67, 7984, 9999.96, 13487.85, 14997.09, 19900, 26920.65],
            coeffs: [0.4404198772, 0.5507484110, 0.3220272917, 1.3026149814, 0.0000000000, -0.8139555835, 0.8137319263, 0.6882855641, 0.8060076347]
        },
        outstanding_grp: {
            bins: [250.67, 841.66, 2024.86, 3505.35, 5296.66, 7465.43, 9972.14, 11577.15, 16238.87],
            coeffs: [0.3655768378, 0.9653243525, 0.7229106715, 0.7312885370, 0.6469976833, 0.5328480644, 1.0231783775, 0.0000000000, 0.1152976636, 0.0128252915]
        },
        payment_amt_grp: {
            bins: [67.19, 117.66, 139.6, 172.64, 212.1, 246.58, 293.83, 356.78, 464.35],
            coeffs: [0.3645770117, 0.0000000000, 0.1204884816, 0.1504861797, -0.0315089639, -0.1091378139, -0.9013990726, -0.1191857346, -0.0173871086, -0.2019051877]
        },
        delinq_bal_grp: {
            bins: [0],
            coeffs: [0.0000000000, 5.8512891669]
        }
    }
};

const getBin = (value, bins, coeffs, isText = false, textValue = "") => {
    if (isText) {
        return { label: textValue, coeff: coeffs[textValue] || 0 };
    }
    if (bins.length === 0) {
        return { label: value > 0 ? '1' : '0', coeff: value > 0 ? coeffs[1] : coeffs[0] };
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

function HomeImprovementLoanCalculator() {
    const [clientName, setClientName] = useState('');
    const [cif, setCif] = useState('');
    const [region, setRegion] = useState('Oddar Meanchey');
    const [dob, setDob] = useState('');
    const [openDate, setOpenDate] = useState('');
    const [loanOutstanding, setLoanOutstanding] = useState(0);
    const [loanSize, setLoanSize] = useState(0);
    const [tenure, setTenure] = useState(0);
    const [rate, setRate] = useState(0);
    const [typeOfPayment, setTypeOfPayment] = useState('Others');
    const [recommendationText, setRecommendationText] = useState('');
    const [recommendationSignature, setRecommendationSignature] = useState('');
    const [overrideText, setOverrideText] = useState('');
    const [overrideSignature, setOverrideSignature] = useState('');

    const [finalScore, setFinalScore] = useState('');
    const [riskLevel, setRiskLevel] = useState('');
    const [variableEstimates, setVariableEstimates] = useState({});

    useEffect(() => {
        const cus_age = dob ? Math.round((new Date() - new Date(dob)) / (365.25 * 24 * 60 * 60 * 1000)) : 0;
        const relationship_age = openDate ? Math.round(((new Date() - new Date(openDate)) / (365.25 * 24 * 60 * 60 * 1000)) * 12) : 0;

        let pmt = 0;
        const monthlyRate = (rate / 100) / 12;
        if (loanSize > 0 && tenure > 0) {
            if (typeOfPayment === "Annuity") {
                 if (monthlyRate > 0) {
                    pmt = (loanSize * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -tenure));
                 }
            } else { // Linear or Others
                pmt = (loanSize / tenure) + (loanSize * monthlyRate);
            }
        }
        
        let calculated_outstanding = 0;
        if (loanOutstanding > 0 && tenure > 0){
            if (typeOfPayment === "Annuity") {
                calculated_outstanding = pmt * tenure;
            } else { // Linear or Others
                calculated_outstanding = (loanOutstanding * monthlyRate * (tenure + 1) / 2) + loanOutstanding;
            }
        }
        const delinq_bal = 0; // Placeholder for now

        let totalEstimate = modelData.intercept;
        const newEstimates = {};

        const variables = {
            cus_age_grp: cus_age,
            relationship_age_grp: relationship_age,
            region: region,
            tenure_grp: tenure,
            approved_limit_grp: loanOutstanding,
            outstanding_grp: calculated_outstanding,
            payment_amt_grp: pmt,
            delinq_bal_grp: delinq_bal
        };

        for (const varName in variables) {
            const variableData = modelData.variables[varName];
            const isText = varName === 'region';
            const isDelinq = varName === 'delinq_bal_grp';
            const binResult = getBin(variables[varName], variableData.bins, variableData.coeffs, isText, variables[varName]);
            let estimateValue = binResult.coeff;
            if (isDelinq && variables[varName] > 0) {
              estimateValue = binResult.coeff;
            } else if (isDelinq && variables[varName] === 0) {
              estimateValue = 0;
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

    }, [clientName, cif, region, dob, openDate, loanOutstanding, loanSize, tenure, rate, typeOfPayment]);

    const handleClear = () => {
        setClientName('');
        setCif('');
        setRegion('Oddar Meanchey');
        setDob('');
        setOpenDate('');
        setLoanOutstanding(0);
        setLoanSize(0);
        setTenure(0);
        setRate(0);
        setTypeOfPayment('Others');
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
            tenure: tenure,
            finalScore: finalScore,
            riskLevel: riskLevel,
        };
        let database = JSON.parse(localStorage.getItem('homeImprovementLoanData')) || [];
        database.push(clientData);
        localStorage.setItem('homeImprovementLoanData', JSON.stringify(database));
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
                        <label htmlFor="loan-tenure">Tenure:</label>
                        <input type="number" id="loan-tenure" placeholder="in months" value={tenure} onChange={(e) => setTenure(parseInt(e.target.value) || 0)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="rate-per-year">Rate Per Year (%):</label>
                        <input type="number" id="rate-per-year" step="0.01" placeholder="e.g., 12.20" value={rate} onChange={(e) => setRate(parseFloat(e.target.value) || 0)} />
                    </div>
                     <div className="form-row">
                        <label htmlFor="type-of-payment">Type of Payment:</label>
                        <select id="type-of-payment" value={typeOfPayment} onChange={(e) => setTypeOfPayment(e.target.value)}>
                            <option>Linear</option>
                            <option>Annuity</option>
                            <option>Others</option>
                        </select>
                    </div>
                </div>
                <div className="form-actions">
                    <Link to="/" className="action-btn"><FontAwesomeIcon icon={faHome} /><span className="btn-text">HOME</span></Link>
                    <button className="action-btn" onClick={handleClear}><FontAwesomeIcon icon={faTrashAlt} /><span className="btn-text">DELETE</span></button>
                    <button className="action-btn" onClick={handleSave}><FontAwesomeIcon icon={faSave} /><span className="btn-text">SAVE</span></button>
                    <button className="action-btn" onClick={handlePrint}><FontAwesomeIcon icon={faPrint} /><span className="btn-text">PRINT</span></button>
                    <Link to="/home-improvement-loan-list" className="action-btn"><FontAwesomeIcon icon={faList} /><span className="btn-text">LIST</span></Link>
                </div>
            </section>

            <section className="scorecard-section">
                <div className="scorecard-header">
                    <p>ដំណាក់កាលទី១៖ គណនាពិន្ទុឥណទានរបស់អតិថិជនស្របតាមក្រឹត្យវាយតម្លៃឥណទានស្វ័យប្រវត្តិ។</p>
                    <p id="current-date-display">ថ្ងៃខែឆ្នាំធ្វើបច្ចុប្បន្នភាព៖ {new Date().toLocaleDateString('km-KH')}</p>
                </div>
                <h3 className="scorecard-title">Scorecard Calculator (Home_Improvement_Loan)</h3>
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
                            <tr><td>risk_level_1</td><td>&lt;= 0.0008</td><td>1,027</td><td>0</td><td>0.0000%</td></tr>
                            <tr><td>risk_level_2</td><td>&lt;= 0.0019</td><td>3,080</td><td>2</td><td>0.0649%</td></tr>
                            <tr><td>risk_level_3</td><td>&lt;= 0.0032</td><td>4,106</td><td>13</td><td>0.3166%</td></tr>
                            <tr><td>risk_level_4</td><td>&lt;= 0.0049</td><td>4,106</td><td>14</td><td>0.3410%</td></tr>
                            <tr><td>risk_level_5</td><td>&lt;= 0.0082</td><td>4,105</td><td>25</td><td>0.6090%</td></tr>
                            <tr><td>risk_level_6</td><td>&lt;= 0.0236</td><td>3,079</td><td>41</td><td>1.3316%</td></tr>
                            <tr><td>risk_level_7</td><td>&gt; 0.0236</td><td>1,027</td><td>585</td><td>56.9620%</td></tr>
                        </tbody>
                         <tfoot>
                            <tr><td colSpan="2"></td><td>20,528</td><td>680</td><td>3.3125%</td></tr>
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

export default HomeImprovementLoanCalculator;