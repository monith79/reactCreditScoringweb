import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrashAlt, faPrint, faHome, faSave, faList } from '@fortawesome/free-solid-svg-icons';

// Model Data from personal-others.js
const modelData = {
    intercept: -5.040263559139150,
    riskLevels: [
        { level: 1, cutoff: 0.0011022307 },
        { level: 2, cutoff: 0.0022501257 },
        { level: 3, cutoff: 0.0038379673 },
        { level: 4, cutoff: 0.0072204843 },
        { level: 5, cutoff: 0.0156866077 },
        { level: 6, cutoff: 0.0631056445 }
    ],
    variables: {
        cus_age_grp: {
            bins: [26, 29, 32, 34, 37, 40, 44, 49, 54],
            coeffs: [0.0000000000, -0.1185776114, -0.0416912448, 0.0968748986, 0.0084326769, 0.2619590219, 0.1660256869, 0.1199024686, 0.0492221553, -0.1215869026]
        },
        relationship_age_grp: {
            bins: [0, 15, 31, 41, 54, 68, 80, 95, 122],
            coeffs: [0.0000000000, 0.0302491243, -0.1595587532, -0.1767188022, -0.4027879795, -0.3517323712, -0.6023205731, -0.3711813988, -0.7676958112, -0.7715390490]
        },
        outstanding_grp: {
            bins: [199.11, 563.6, 1237.45, 2193.08, 3732.83, 6005.3, 8845.51, 10445.78, 13961.78],
            coeffs: [-0.5197400382, 0.0335312697, 0.0000000000, 0.1305206419, -0.0068276466, -0.1227548425, -0.0955751335, -0.2615554070, -0.7748749219, -0.8097798234]
        },
        tenure_grp: {
            bins: [23, 29, 35, 47, 58, 59, 71],
            coeffs: [0.0000000000, 0.3289361895, 0.7275925161, 0.6803011347, 0.7880518905, 1.2639797185, 1.1857943962, 1.1264083862]
        },
        payment_amt_grp: {
            bins: [24.71, 71.32, 85.27, 104.43, 142.91, 198.28, 251.73, 321.42, 448.8],
            coeffs: [2.5245492313, 0.3581482923, -0.1080133494, 0.0000000000, -1.1810241540, -1.2679598979, -0.6697120191, -1.2963128935, -2.0408083687, 0] // Assuming last value is repeated
        },
        inst_amt_grp: {
            bins: [45.24, 77.85, 93.68, 124.3, 172.15, 225.46, 276.02, 353.58, 486.28],
            coeffs: [-0.3913519664, -0.0655695109, 0.1173137548, 0.0000000000, 0.4739753717, 0.1067205134, 0.4615800967, 0.7881933107, 1.0466779533, 0] // Assuming last value is repeated
        },
        approved_limit_grp: {
            bins: [2483.38, 3990, 5991.58, 9990, 1497.5, 10732.49, 14996.92, 19999, 30981.41],
            coeffs: [0.2868626368, 0.6519230468, 0.7427309324, 0.0373577658, 0.0000000000, -0.4129516213, 0.5034689952, 0.9386577718, 1.0744889977, 1.6388194903]
        },
        prod_cat: {
            bins: [],
            coeffs: {
                "Car Loan": 0.000000000,
                "Financial Lease": -0.0445478477509552,
                "Mobile Phone Loan": 0.708474008827554,
                "Personal Loan": -0.258386718012967,
                "Student Loan": -0.204522395797914,
                "Motorbike Loan": 1.00495951515003
            }
        },
        region: {
            bins: [],
            coeffs: {
                "Banteay Meanchey": 0.0000000000,
                "Battambang": -0.477276561487884,
                "Kampong Cham": -0.47636187539627,
                "Kampong Chhnang": -0.669959512958665,
                "Kampong Speu": -0.541191806473474,
                "Kampong Thom": -0.273913459699552,
                "Kampot": 0.958282740397398,
                "Kandal": -0.0588017494106235,
                "Kep": 0.310435477537414,
                "Koh Kong": 0.5486221851265,
                "Kratie": -0.0249374279136105,
                "Mondul Kiri": -0.889088530690133,
                "Oddar Meanchey": -1.47040690431908,
                "Pailin": -0.0961921865527034,
                "Phnom Penh": -0.3406560899346,
                "Preah Sihanouk": 0.495890507969788,
                "Preah Vihear": -0.121772187304703,
                "Prey Veng": -0.73010567102787,
                "Pursat": 0.201858198192248,
                "Ratanak Kiri": -0.202599675183187,
                "Siemreap": -0.27156295603301,
                "Stung Treng": -0.970008887387829,
                "Svay Rieng": -0.191660761065413,
                "Takeo": -0.00376122517700212,
                "Tboung Khmum": -0.678526091796393
            }
        },
        restructuring_flag: {
            bins: [],
            coeffs: [1.9899836202]
        }
    }
};

const getBin = (value, bins, coeffs, isText = false, textValue = "") => {
    if (isText) {
        return { label: textValue, coeff: coeffs[textValue] || 0 };
    }
    if (bins.length === 0) { // For flags
        return { label: value > 0 ? '1' : '0', coeff: value > 0 ? coeffs[0] : 0 };
    }
    const expectedCoeffsLength = bins.length + 1;
    if (coeffs.length !== expectedCoeffsLength) {
        console.warn(`Data mismatch for bins: [${bins}]. Correcting coeffs array length.`);
        while (coeffs.length < expectedCoeffsLength) {
            coeffs.push(0); // Pad with 0 if too short
        }
        while (coeffs.length > expectedCoeffsLength) {
            coeffs.pop(); // Trim if too long
        }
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

function PersonalOthersCalculator() {
    const [clientName, setClientName] = useState('');
    const [cif, setCif] = useState('');
    const [typeOfLoan, setTypeOfLoan] = useState('Car Loan');
    const [region, setRegion] = useState('Koh Kong');
    const [dob, setDob] = useState('');
    const [openDate, setOpenDate] = useState('');
    const [loanOutstanding, setLoanOutstanding] = useState(0);
    const [loanSize, setLoanSize] = useState(0);
    const [tenure, setTenure] = useState(0);
    const [rate, setRate] = useState(0);
    const [annualIncome, setAnnualIncome] = useState(0);
    const [restructureLoan, setRestructureLoan] = useState(0);
    const [typeOfPayment, setTypeOfPayment] = useState('Linear');
    const [recommendationText, setRecommendationText] = useState('');
    const [recommendationSignature, setRecommendationSignature] = useState('');
    const [overrideText, setOverrideText] = useState('');
    const [overrideSignature, setOverrideSignature] = useState('');

    const [finalScore, setFinalScore] = useState('');
    const [riskLevel, setRiskLevel] = useState('');
    const [variableEstimates, setVariableEstimates] = useState({});

    useEffect(() => {
        const cus_age = dob ? Math.floor((new Date() - new Date(dob)) / (365.25 * 24 * 60 * 60 * 1000)) : 0;
        let relationship_age = 0;
        if (openDate) {
            const startDate = new Date(openDate);
            const endDate = new Date();
            let yearDiff = endDate.getFullYear() - startDate.getFullYear();
            let monthDiff = endDate.getMonth() - startDate.getMonth();
            if (endDate.getDate() < startDate.getDate()) {
                monthDiff--;
            }
            relationship_age = yearDiff * 12 + monthDiff;
        }
        
        let inst_amt = 0;
        const monthlyRate = (rate / 100) / 12;
        if (loanSize > 0 && tenure > 0) {
            if (typeOfPayment === "Annuity") {
                if (monthlyRate > 0) {
                    inst_amt = (loanSize * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -tenure));
                }
            } else { // Linear or Others
                inst_amt = (loanSize / tenure) + (loanSize * monthlyRate);
            }
        }
        
        let calculated_outstanding = 0;
        if (loanSize > 0 && tenure > 0) {
            if (typeOfPayment === "Annuity") {
                calculated_outstanding = inst_amt * tenure;
            } else { // Linear or Others
                calculated_outstanding = (loanSize * monthlyRate * (tenure + 1) / 2) + loanSize;
            }
        }

        let totalEstimate = modelData.intercept;
        const newEstimates = {};

        const variables = {
            prod_cat: typeOfLoan,
            cus_age_grp: cus_age,
            region: region,
            relationship_age_grp: relationship_age,
            approved_limit_grp: loanOutstanding,
            tenure_grp: tenure,
            inst_amt_grp: inst_amt,
            payment_amt_grp: inst_amt,
            outstanding_grp: calculated_outstanding,
            restructuring_flag: restructureLoan,
        };

        for (const varName in variables) {
            const variableData = modelData.variables[varName];
            const isText = ['prod_cat', 'region'].includes(varName);
            const isFlag = varName === 'restructuring_flag';

            let binResult;
            let estimateValue;

            if (isText) {
                estimateValue = variableData.coeffs[variables[varName]] || 0;
                binResult = { label: variables[varName], coeff: estimateValue };
            } else if (isFlag) {
                const value = variables[varName];
                const coeffs = variableData.coeffs;
                estimateValue = value > 0 ? coeffs[0] : 0;
                binResult = { label: value > 0 ? '1' : '0', coeff: estimateValue };
            } else {
                binResult = getBin(variables[varName], variableData.bins, variableData.coeffs);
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

    }, [clientName, cif, typeOfLoan, region, dob, openDate, loanOutstanding, loanSize, tenure, rate, annualIncome, restructureLoan, typeOfPayment]);


    const handleClear = () => {
        setClientName('');
        setCif('');
        setTypeOfLoan('Car Loan');
        setRegion('Koh Kong');
        setDob('');
        setOpenDate('');
        setLoanOutstanding(0);
        setLoanSize(0);
        setTenure(0);
        setRate(0);
        setAnnualIncome(0);
        setRestructureLoan(0);
        setTypeOfPayment('Linear');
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
        let database = JSON.parse(localStorage.getItem('personalOthersLoanData')) || [];
        database.push(clientData);
        localStorage.setItem('personalOthersLoanData', JSON.stringify(database));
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
                        <label htmlFor="type-of-loan">Type of Loan:</label>
                        <select id="type-of-loan" value={typeOfLoan} onChange={(e) => setTypeOfLoan(e.target.value)}>
                            <option>Car Loan</option>
                            <option>Motorbike Loan</option>
                            <option>Student Loan</option>
                            <option>Personal Loan</option>
                            <option>Financial Lease</option>
                            <option>Mobile Phone Loan</option>
                        </select>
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
                            <option selected>Kandal</option>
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
                        <input type="number" id="rate-per-year" step="0.01" placeholder="e.g., 12.00" value={rate} onChange={(e) => setRate(parseFloat(e.target.value) || 0)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="type-of-payment">Type of Payment:</label>
                        <select id="type-of-payment" value={typeOfPayment} onChange={(e) => setTypeOfPayment(e.target.value)}>
                            <option>Linear</option>
                            <option>Annuity</option>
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
                    <Link to="/personal-others-list" className="action-btn"><FontAwesomeIcon icon={faList} /><span className="btn-text">LIST</span></Link>
                </div>
            </section>

            <section className="scorecard-section">
                <div className="scorecard-header">
                    <p>ដំណាក់កាលទី១៖ គណនាពិន្ទុឥណទានរបស់អតិថិជនស្របតាមក្រឹត្យវាយតម្លៃឥណទានស្វ័យប្រវត្តិ។</p>
                    <p id="current-date-display">ថ្ងៃខែឆ្នាំធ្វើបច្ចុប្បន្នភាព៖ {new Date().toLocaleDateString('km-KH')}</p>
                </div>
                <h3 className="scorecard-title">Scorecard Calculator (Personal_Others)</h3>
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
                            <tr><td>risk_level_1</td><td>&lt;= 0.0011</td><td>10,247</td><td>11</td><td>0.1073%</td></tr>
                            <tr><td>risk_level_2</td><td>&lt;= 0.0023</td><td>20,494</td><td>43</td><td>0.2098%</td></tr>
                            <tr><td>risk_level_3</td><td>&lt;= 0.0038</td><td>20,494</td><td>47</td><td>0.2293%</td></tr>
                            <tr><td>risk_level_4</td><td>&lt;= 0.0072</td><td>20,493</td><td>108</td><td>0.5270%</td></tr>
                            <tr><td>risk_level_5</td><td>&lt;= 0.0157</td><td>15,370</td><td>145</td><td>0.9434%</td></tr>
                            <tr><td>risk_level_6</td><td>&lt;= 0.0631</td><td>10,247</td><td>289</td><td>2.8203%</td></tr>
                            <tr><td>risk_level_7</td><td>&gt; 0.0631</td><td>5,124</td><td>1,017</td><td>19.8478%</td></tr>
                        </tbody>
                        <tfoot>
                            <tr><td colSpan="2"></td><td>102,469</td><td>1,660</td><td>1.6200%</td></tr>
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
                                    <td>{['prod_cat', 'region'].includes(varName) ? data.info : formatNumber(data.info, 2)}</td>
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

export default PersonalOthersCalculator;