import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrashAlt, faPrint, faHome, faSave, faList } from '@fortawesome/free-solid-svg-icons';

// Model Data from credit-card.js
const modelData = {
    intercept: -4.0208,
    riskLevels: [
        { level: 1, cutoff: 0.00471092450183759},
        { level: 2, cutoff: 0.00767213961594109},
        { level: 3, cutoff: 0.01332672105518640},
        { level: 4, cutoff: 0.02399269003610820},
        { level: 5, cutoff: 0.03989255966909640},
        { level: 6, cutoff: 0.09172428058561020}
    ],
    variables: {
        cus_age_grp: {
            bins: [23, 25, 27, 29, 31, 33, 35, 37, 40 ],
            coeffs: [0.00000000000000000,
                0.32102626076357600,
                0.45027683567161200,
                0.77510865661066000,
                0.77935286680840900,
                0.99918661338117800,
                0.92361157600884300,
                0.91098730041427700,
                0.81989504884570600,
                0.96024073639892400
                ]
        },
        region: {
            bins: [],
            coeffs: { "Banteay Meanchey":0,
            "Battambang":0.0733889260298099,
            "Kampong Cham":-0.154045043384116,
            "Kampong Chhnang":-0.221991219804966,
            "Kampong Speu":0.571704335568662,
            "Kampong Thom":-0.293899805682452,
            "Kampot":-0.359219047944235,
            "Kandal":0.155679690014484,
            "Kep":-0.0546259080004948,
            "Koh Kong":0.132777414566816,
            "Kratie":-0.46055682649723,
            "Mondul Kiri":0.375143837368675,
            "Oddar Meanchey":0.0942995900174301,
            "Pailin":0.784944013766196,
            "Phnom Penh":0.495565121797348,
            "Preah Sihanouk":0.522413029767889,
            "Preah Vihear":-0.373169728381585,
            "Prey Veng":-0.481102643609943,
            "Pursat":0.297997561382492,
            "Ratanak Kiri":0.159050421843467,
            "Siemreap":0.325013357593708,
            "Stung Treng":0.586028663762306,
            "Svay Rieng":-0.625295997718484,
            "Takeo":0.0896039420224526,
            "Tboung Khmum":0.270349673304118
             }
        },
        cus_type: {
            bins: [],
            coeffs: { 
                "External": 0, 
                "Internal": -1.19747632289819000
             }
        },
        relationship_age_grp: {
            bins: [0, 11, 27, 45, 71, 94, 119, 152 ],
            coeffs: [0.00000000000000000,
                -0.06076703542379470,
                0.16195047865544500,
                -0.33483801290507900,
                -0.70582899597448800,
                -1.11845287740564000,
                -1.36257261491509000,
                -1.32582434958341000,
                -1.34662326292142000
                ]
        },
        limit_grp: {
            bins: [567, 795, 996, 1110, 1497, 1998, 2490, 3415, 4999 ],
            coeffs: [0.49640495232069000,
                0.77697718356739100,
                -1.29866053018497000,
                0.00000000000000000,
                0.02418027630510060,
                -0.38430855253468100,
                0.09884560786392340,
                -0.29693361643994400,
                -0.43880266066564400,
                0.19018910969848500
                ]
        },
        undrawn_amt_grp: {
            bins: [6.14, 37.95, 121.64, 294.01, 543.6, 830.46, 1485.89, 2606 ],
            coeffs: [2.02646855919721000,
                -0.24969756816988800,
                0.00000000000000000,
                0.32257550505502700,
                0.62863533046285100,
                0.65106657733029400,
                0.68909273281252900,
                0.41890235422851900,
                -0.21298086454123900
                ]
        },
        min_payment_amt_grp: {
            bins: [2.97, 24.88, 47.68, 66.52, 97.5, 110.73, 144.96 ],
            coeffs: [-0.26191435758485800,
                0.15545527533513400,
                -0.16516196748393600,
                -0.29745746381602600,
                0.01331102075404770,
                0.00000000000000000,
                -0.25520536129747100,
                0.27497569341182400
                ]
        }
    }
};

const getBin = (value, bins, coeffs, isText = false, textValue = "") => {
    if (isText) {
        return { label: textValue, coeff: coeffs[textValue] || 0 };
    }
    if (coeffs.length !== bins.length + 1) {
        console.warn(`Data mismatch for bins: [${bins}]. Correcting coeffs array length.`);
        while (coeffs.length < bins.length + 1) {
            coeffs.push(0);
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

function CreditCardCalculator() {
    const [clientName, setClientName] = useState('');
    const [cif, setCif] = useState('');
    const [region, setRegion] = useState('Kandal');
    const [dob, setDob] = useState('');
    const [cusType, setCusType] = useState('External');
    const [openDate, setOpenDate] = useState('');
    const [loanSize, setLoanSize] = useState(0);
    const [minMonthlyPayment, setMinMonthlyPayment] = useState(0);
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
            cus_age = Math.floor((new Date() - new Date(dob)) / (365.25 * 24 * 60 * 60 * 1000));
        }

        let relationship_age = 0;
        if (openDate) {
            relationship_age = Math.round(((new Date() - new Date(openDate)) / (365.25 * 24 * 60 * 60 * 1000)) * 12);
        }
        
        const undrawn_amt = loanSize * 0.434633;
        const min_payment_amt = (loanSize - undrawn_amt) * (minMonthlyPayment / 100);

        let totalEstimate = modelData.intercept;
        const newEstimates = {};

        const variables = {
            cus_age_grp: cus_age,
            region: region,
            cus_type: cusType,
            relationship_age_grp: relationship_age,
            limit_grp: loanSize,
            undrawn_amt_grp: undrawn_amt,
            min_payment_amt_grp: min_payment_amt,
        };

        for (const varName in variables) {
            const variableData = modelData.variables[varName];
            const isText = ['region', 'cus_type'].includes(varName);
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
    }, [clientName, cif, region, dob, cusType, openDate, loanSize, minMonthlyPayment]);

    const handleClear = () => {
        setClientName('');
        setCif('');
        setRegion('Kandal');
        setDob('');
        setCusType('External');
        setOpenDate('');
        setLoanSize(0);
        setMinMonthlyPayment(0);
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
        let database = JSON.parse(localStorage.getItem('creditCardData')) || [];
        database.push(clientData);
        localStorage.setItem('creditCardData', JSON.stringify(database));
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
                        <label htmlFor="acleda-bank-staff">ACLEDA Bank's Staff:</label>
                        <select id="acleda-bank-staff" value={cusType} onChange={(e) => setCusType(e.target.value)}>
                            <option value="Internal">Yes</option>
                            <option value="External">No</option>
                        </select>
                    </div>
                    <div className="form-row">
                        <label htmlFor="bank-act-open-date">Date of Opening Bank Account:</label>
                        <input type="date" id="bank-act-open-date" value={openDate} onChange={(e) => setOpenDate(e.target.value)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="loan-size-usd">Loan Size in USD:</label>
                        <input type="number" id="loan-size-usd" step="0.01" placeholder="USD" value={loanSize} onChange={(e) => setLoanSize(parseFloat(e.target.value) || 0)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="min-monthly-payment">Minimum Monthly Payment Balance (%):</label>
                        <input type="number" id="min-monthly-payment" step="0.01" placeholder="e.g., 5.00" value={minMonthlyPayment} onChange={(e) => setMinMonthlyPayment(parseFloat(e.target.value) || 0)} />
                    </div>
                </div>
                <div className="form-actions">
                    <Link to="/" className="action-btn"><FontAwesomeIcon icon={faHome} /><span className="btn-text">HOME</span></Link>
                    <button className="action-btn" onClick={handleClear}><FontAwesomeIcon icon={faTrashAlt} /><span className="btn-text">DELETE</span></button>
                    <button className="action-btn" onClick={handleSave}><FontAwesomeIcon icon={faSave} /><span className="btn-text">SAVE</span></button>
                    <button className="action-btn" onClick={handlePrint}><FontAwesomeIcon icon={faPrint} /><span className="btn-text">PRINT</span></button>
                    <Link to="/credit-card-list" className="action-btn"><FontAwesomeIcon icon={faList} /><span className="btn-text">LIST</span></Link>
                </div>
            </section>
            <section className="scorecard-section" style={{ backgroundColor: '#f0f8ff', color: '#333' }}>
                 <div className="scorecard-header" >
                     <p>Note: Assume that the applicant will utilize 56.54 % of limit soon after loan approval.</p>
                     <p>This assumption is based on the average utilization of historical data incorporated with most recent data.</p>
                </div>
            </section>

            <section className="scorecard-section">
                 <div className="scorecard-header">
                     <p>ដំណាក់កាលទី១៖ គណនាពិន្ទុឥណទានរបស់អតិថិជនស្របតាមក្រឹត្យវាយតម្លៃឥណទានស្វ័យប្រវត្តិ។</p>
                     <p id="current-date-display">ថ្ងៃខែឆ្នាំធ្វើបច្ចុប្បន្នភាព៖ {new Date().toLocaleDateString('km-KH')}</p>
                </div>
                <h3 className="scorecard-title">Scorecard Calculator (Credit_Card)</h3>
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
                            <tr><td>risk_level_1</td><td>&lt;= 0.0047</td><td>15,049</td><td>40</td><td>0.2658%</td></tr>
                            <tr><td>risk_level_2</td><td>&lt;= 0.0077</td><td>10,034</td><td>78</td><td>0.7774%</td></tr>
                            <tr><td>risk_level_3</td><td>&lt;= 0.0133</td><td>15,048</td><td>175</td><td>1.1629%</td></tr>
                            <tr><td>risk_level_4</td><td>&lt;= 0.024</td><td>20,065</td><td>368</td><td>1.8340%</td></tr>
                            <tr><td>risk_level_5</td><td>&lt;= 0.0399</td><td>15,049</td><td>415</td><td>2.7577%</td></tr>
                            <tr><td>risk_level_6</td><td>&lt;= 0.0917</td><td>15,049</td><td>836</td><td>5.5552%</td></tr>
                            <tr><td>risk_level_7</td><td>&gt; 0.0917</td><td>10,033</td><td>1,814</td><td>18.0803%</td></tr>
                        </tbody>
                         <tfoot>
                            <tr><td colSpan="2"></td><td>100,327</td><td>3,726</td><td>3.71%</td></tr>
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
                                    <td>{data.info}</td>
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

export default CreditCardCalculator;