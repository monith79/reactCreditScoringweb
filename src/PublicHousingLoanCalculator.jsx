import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrashAlt, faPrint, faHome, faSave, faList } from '@fortawesome/free-solid-svg-icons';

// Model Data from public-housing-loan.js
const modelData = {
    intercept: -3.8431,
    riskLevels: [
        { level: 1, cutoff: 0.00373898430552493 },
        { level: 2, cutoff: 0.00477820461380814 },
        { level: 3, cutoff: 0.005921689739188 },
        { level: 4, cutoff: 0.007788698731990 },
        { level: 5, cutoff: 0.011738880423579 },
        { level: 6, cutoff: 0.036001850849986 }
    ],
    variables: {
        cus_age_grp: {
            bins: [26, 28, 30, 32, 33, 35, 38, 41, 46],
            coeffs: [0.0000000000, -0.0175801298, -0.2059935034, 0.1437438092, -0.1314043822, -0.0353288238, 0.1728962133, -0.1577481076, 0.0181534815, -0.2093372260]
        },
        region: {
            bins: [],
            coeffs: {
                "Banteay Meanchey": 0,
                "Battambang": -0.0991555214,
                "Kampong Cham": -1.3416583426,
                "Kampong Chhnang": -1.3728947294,
                "Kampong Speu": -0.4931479400,
                "Kampong Thom": -1.3596144880,
                "Kampot": -1.5994130172,
                "Kandal": -0.5804532979,
                "Kep": -12.6457079119,
                "Koh Kong": 0.4519355029,
                "Kratie": -1.1346549656,
                "Mondul Kiri": -0.3384319269,
                "Oddar Meanchey": -13.7636916019,
                "Pailin": -15.7091760204,
                "Phnom Penh": -1.3099345683,
                "Preah Sihanouk": 0.8012165897,
                "Preah Vihear": -0.3418994302,
                "Prey Veng": -2.0763501179,
                "Pursat": -0.9895731840,
                "Ratanak Kiri": -1.6129701078,
                "Siemreap": -0.8917025119,
                "Stung Treng": -0.9174495398,
                "Svay Rieng": -0.8226710063,
                "Takeo": -1.4093430852,
                "Tboung Khmum": -0.4010845396
            }
        },
        total_revenue_grp: {
            bins: [11976, 18696, 23976, 38000, 59988, 98400],
            coeffs: [0.0000000000, -0.3260345362, 0.0001210596, -0.2757372165, -0.0253824082, -0.0383134445, -0.4384229784]
        },
        approved_limit_grp: {
            bins: [14988.6, 19966.83, 21984.04, 24995.34, 29893.79, 29990, 36400, 44998.83, 64999.66],
            coeffs: [0.0000000000, 0.4945232994, 0.1995250040, 0.8245202681, 0.3909936770, -11.9383050697, 0.3931156126, 0.5840947547, 0.8022557458, 1.0526781951]
        },
        tenure_grp: {
            bins: [66, 95, 119],
            coeffs: [-0.4169944558, -0.2435456098, 0.0000000000, 0.2036554028]
        },
        outstanding_grp: {
            bins: [783.6, 4484.39, 9732.62, 15495.87, 21594.68, 28639.94, 37393.16, 43072.55, 57408.33],
            coeffs: [-0.6599168707, -0.0033351970, 0.1882176422, 0.0000000000, -0.4104981494, -0.4094583933, -0.3564389020, -0.5305965325, -0.8108862250, -0.5130723547]
        },
        payment_amt_grp: {
            bins: [77.27, 213.75, 250, 273.28, 325.45, 376.11, 433.82, 503, 626.61],
            coeffs: [0.3258051858, 0.0000000000, 0.0972451008, -0.0563497800, -0.6512486938, 0.0708313475, 0.0259835691, 0.4271696238, 0.2895134574, 0.0040617391]
        },
        prep_flag: {
            bins: [0],
            coeffs: [0, 0.2025248965]
        },
        restructuring_flag: {
            bins: [0],
            coeffs: [0, 1.7355684616]
        },
        delinq_prn_grp: {
            bins: [0],
            coeffs: [0, 4.7987993293]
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

function PublicHousingLoanCalculator() {
    const [clientName, setClientName] = useState('');
    const [cif, setCif] = useState('');
    const [region, setRegion] = useState('Oddar Meanchey');
    const [dob, setDob] = useState('');
    const [loanOutstanding, setLoanOutstanding] = useState(0);
    const [loanSize, setLoanSize] = useState(0);
    const [tenure, setTenure] = useState(0);
    const [rate, setRate] = useState(0);
    const [annualIncome, setAnnualIncome] = useState(0);
    const [restructureLoan, setRestructureLoan] = useState(0);
    const [typeOfPayment, setTypeOfPayment] = useState('Annuity');
    const [recommendationText, setRecommendationText] = useState('');
    const [recommendationSignature, setRecommendationSignature] = useState('');
    const [overrideText, setOverrideText] = useState('');
    const [overrideSignature, setOverrideSignature] = useState('');
    
    const [finalScore, setFinalScore] = useState('');
    const [riskLevel, setRiskLevel] = useState('');
    const [variableEstimates, setVariableEstimates] = useState({});

    useEffect(() => {
        const cus_age = dob ? Math.round((new Date() - new Date(dob)) / (365.25 * 24 * 60 * 60 * 1000)) : 0;
        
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
        if (loanSize > 0 && tenure > 0){
            if (typeOfPayment === "Annuity") {
                calculated_outstanding = pmt * tenure;
            } else { // Linear or Others
                calculated_outstanding = (loanSize * monthlyRate * (tenure + 1) / 2) + loanSize;
            }
        }

        const prep_flag = 0; // Placeholder
        const delinq_prn = 0; // Placeholder

        let totalEstimate = modelData.intercept;
        const newEstimates = {};

        const variables = {
            cus_age_grp: cus_age,
            region: region,
            total_revenue_grp: annualIncome,
            approved_limit_grp: loanOutstanding,
            tenure_grp: tenure,
            outstanding_grp: calculated_outstanding,
            payment_amt_grp: pmt,
            prep_flag: prep_flag,
            restructuring_flag: restructureLoan,
            delinq_prn_grp: delinq_prn
        };

        for (const varName in variables) {
            const variableData = modelData.variables[varName];
            const isText = varName === 'region';
            const isFlag = ['prep_flag', 'restructuring_flag', 'delinq_prn_grp'].includes(varName);

            let binResult;
            let estimateValue;

            if (isFlag) {
                const value = variables[varName];
                const coeffs = variableData.coeffs;
                const label = value > 0 ? '1' : '0';
                estimateValue = value > 0 ? coeffs[1] : coeffs[0];
                binResult = { label, coeff: coeffs[value > 0 ? 1 : 0] };
            } else {
                binResult = getBin(variables[varName], variableData.bins, variableData.coeffs, isText, variables[varName]);
                estimateValue = binResult.coeff;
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

    }, [clientName, cif, region, dob, loanOutstanding, loanSize, tenure, rate, annualIncome, restructureLoan, typeOfPayment]);


    const handleClear = () => {
        setClientName('');
        setCif('');
        setRegion('Oddar Meanchey');
        setDob('');
        setLoanOutstanding(0);
        setLoanSize(0);
        setTenure(0);
        setRate(0);
        setAnnualIncome(0);
        setRestructureLoan(0);
        setTypeOfPayment('Annuity');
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
        let database = JSON.parse(localStorage.getItem('publicHousingLoanData')) || [];
        database.push(clientData);
        localStorage.setItem('publicHousingLoanData', JSON.stringify(database));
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
                        <input type="number" id="rate-per-year" step="0.01" placeholder="e.g., 11.00" value={rate} onChange={(e) => setRate(parseFloat(e.target.value) || 0)} />
                    </div>
                     <div className="form-row">
                        <label htmlFor="type-of-payment">Type of Payment:</label>
                        <select id="type-of-payment" value={typeOfPayment} onChange={(e) => setTypeOfPayment(e.target.value)}>
                            <option>Annuity</option>
                            <option>Linear</option>
                            <option>Others</option>
                        </select>
                    </div>
                     <div className="form-row">
                        <label htmlFor="annual-income">Annual Income:</label>
                        <input type="number" id="annual-income" step="0.01" placeholder="USD" value={annualIncome} onChange={(e) => setAnnualIncome(parseFloat(e.target.value) || 0)} />
                    </div>
                     <div className="form-row">
                        <label htmlFor="restructure-loan">Restructure Loan?:</label>
                        <select id="restructure-loan" value={restructureLoan} onChange={(e) => setRestructureLoan(parseInt(e.target.value) || 0)}>
                            <option value="0">No</option>
                            <option value="1">Yes</option>
                        </select>
                    </div>
                </div>
                <div className="form-actions">
                    <Link to="/" className="action-btn"><FontAwesomeIcon icon={faHome} /><span className="btn-text">HOME</span></Link>
                    <button className="action-btn" onClick={handleClear}><FontAwesomeIcon icon={faTrashAlt} /><span className="btn-text">DELETE</span></button>
                    <button className="action-btn" onClick={handleSave}><FontAwesomeIcon icon={faSave} /><span className="btn-text">SAVE</span></button>
                    <button className="action-btn" onClick={handlePrint}><FontAwesomeIcon icon={faPrint} /><span className="btn-text">PRINT</span></button>
                    <Link to="/public-housing-loan-list" className="action-btn"><FontAwesomeIcon icon={faList} /><span className="btn-text">LIST</span></Link>
                </div>
            </section>

            <section className="scorecard-section">
                 <div className="scorecard-header">
                     <p>ដំណាក់កាលទី១៖ គណនាពិន្ទុឥណទានរបស់អតិថិជនស្របតាមក្រឹត្យវាយតម្លៃឥណទានស្វ័យប្រវត្តិ។</p>
                     <p id="current-date-display">ថ្ងៃខែឆ្នាំធ្វើបច្ចុប្បន្នភាព៖ {new Date().toLocaleDateString('km-KH')}</p>
                </div>
                <h3 className="scorecard-title">Scorecard Calculator (Public_Housing_Loan)</h3>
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
                            <tr><td>risk_level_1</td><td>&lt;= 0.0037</td><td>2,631</td><td>3</td><td>0.1140%</td></tr>
                            <tr><td>risk_level_2</td><td>&lt;= 0.0048</td><td>1,754</td><td>5</td><td>0.2852%</td></tr>
                            <tr><td>risk_level_3</td><td>&lt;= 0.0059</td><td>1,754</td><td>6</td><td>0.3422%</td></tr>
                            <tr><td>risk_level_4</td><td>&lt;= 0.0078</td><td>2,630</td><td>16</td><td>0.6084%</td></tr>
                            <tr><td>risk_level_5</td><td>&lt;= 0.0117</td><td>3,507</td><td>29</td><td>0.8269%</td></tr>
                            <tr><td>risk_level_6</td><td>&lt;= 0.036</td><td>3,508</td><td>69</td><td>1.9669%</td></tr>
                            <tr><td>risk_level_7</td><td>&gt; 0.036</td><td>1,753</td><td>629</td><td>35.8813%</td></tr>
                        </tbody>
                         <tfoot>
                            <tr><td colSpan="2"></td><td>17,536</td><td>757</td><td>4.3168%</td></tr>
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

export default PublicHousingLoanCalculator;