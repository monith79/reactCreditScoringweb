import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrashAlt, faPrint, faHome, faSave, faList } from '@fortawesome/free-solid-svg-icons';

// Model Data from micro-enterprises.js
const modelData = {
    intercept: -2.18453443274916000,
    riskLevels: [
        { level: 1, cutoff: 0.00286420713230973 },
        { level: 2, cutoff: 0.00451283759909547 },
        { level: 3, cutoff: 0.00569573024375596 },
        { level: 4, cutoff: 0.00732039804953416 },
        { level: 5, cutoff: 0.01024433908131030 },
        { level: 6, cutoff: 0.02038576705421160 }
    ],
    variables: {
        relationship_age_grp: {
            bins: [0, 8, 16, 24, 34, 44, 59, 80],
            coeffs: [0.0000000000, -0.2640227026, -0.1698333544, -0.2313874314, -0.2007515712, -0.2270890992, -0.3083636787, -0.2770934740, -0.2900944513]
        },
        region: {
            bins: [],
            coeffs: {
                "Banteay Meanchey": 0,
                "Battambang": 0.0004875061,
                "Kampong Cham": -0.5153022029,
                "Kampong Chhnang": -0.5357383008,
                "Kampong Speu": 0.0330512946,
                "Kampong Thom": -0.2774548279,
                "Kampot": 0.0007042233,
                "Kandal": -0.1386628708,
                "Kep": -0.3796284519,
                "Koh Kong": 0.5009345275,
                "Kratie": 0.0161330877,
                "Mondul Kiri": 0.1265553060,
                "Oddar Meanchey": -0.0978268923,
                "Pailin": 0.2475618365,
                "Phnom Penh": -0.1492551108,
                "Preah Sihanouk": 0.6100955007,
                "Preah Vihear": -0.4865682878,
                "Prey Veng": -0.2490500285,
                "Pursat": -0.3228706168,
                "Ratanak Kiri": 0.5425682033,
                "Siemreap": 0.2619151099,
                "Stung Treng": -0.1115128568,
                "Svay Rieng": -0.1493996349,
                "Takeo": -0.1131909062,
                "Tboung Khmum": -0.2670614402
            }
        },
        approved_limit_grp: {
            bins: [599.98, 999.94, 1499.99, 1999.97, 2499.98, 3369, 4995, 7999.9, 14999.96],
            coeffs: [-0.5831729300, 0.0802122512, 0.0000000000, 0.1181377086, 0.0832399558, 0.3931163236, 0.5714784979, 0.7272815918, 0.9639245713, 1.1519420788]
        },
        repayment_freq_prn: {
            bins: [],
            coeffs: {
                "Weekly": -3.1791985534,
                "Monthly": -1.3134347977,
                "Quarterly": -0.4665111579,
                "Semi-Annual": 0.3470859901,
                "Annual": 0,
                "At Final Maturity": -2.3748166530,
                "NONE": -0.9327956207
            }
        },
        outstanding_grp: {
            bins: [37.91, 142, 348.04, 634.37, 1053.22, 1660.42, 2652.78, 4715.4, 10223.07],
            coeffs: [1.2275644560, 0.2251572642, 0.0805300502, -0.0414880871, 0.0000000000, -0.0824569348, -0.2218969883, -0.4898690499, -0.7544822268, -0.7456691131]
        },
        payment_amt_grp: {
            bins: [11.19, 27, 36.17, 46.88, 67.47, 88.65, 112.37, 145.27, 209.45],
            coeffs: [0.0000000000, -1.1956552446, -1.5877029227, -1.3693117118, -1.0002584745, -1.4962192403, -1.1309340154, -1.6119027174, -1.2356393143, -1.4348643752]
        },
        delinq_int_grp: {
            bins: [0],
            coeffs: [0.0000, 4.5057219383]
        },
        current_assets_grp: {
            bins: [499.9, 999.95, 1499.96, 1999.95, 2999.99, 3999.99, 5999.99, 13999.56],
            coeffs: [0.0062514620, -0.0707409206, 0.0000000000, 0.0712645343, 0.1323770374, 0.1652085577, 0.1572147618, 0.1780046282, 0.2111978161]
        },
        total_asset_excl_grp: {
            bins: [248, 999.98, 1500, 1999.97, 2999.99, 4225.67, 5999, 9999.99, 21999.94],
            coeffs: [0.4151217221, 0.2003039211, 0.0000000000, -0.0305852434, -0.1820854462, -0.2884876207, -0.2796821695, -0.3576281366, -0.3854302231, -0.3733986269]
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

function MicroEnterprisesCalculator() {
    const [clientName, setClientName] = useState('');
    const [cif, setCif] = useState('');
    const [region, setRegion] = useState('Kampot');
    const [openDate, setOpenDate] = useState('');
    const [loanOutstanding, setLoanOutstanding] = useState(0);
    const [loanSize, setLoanSize] = useState(0);
    const [tenure, setTenure] = useState(0);
    const [rate, setRate] = useState(0);
    const [typeOfPayment, setTypeOfPayment] = useState('Linear');
    const [repaymentFreq, setRepaymentFreq] = useState('Monthly');
    const [totalAsset, setTotalAsset] = useState(0);
    const [totalAssetExcl, setTotalAssetExcl] = useState(0);
    const [recommendationText, setRecommendationText] = useState('');
    const [recommendationSignature, setRecommendationSignature] = useState('');
    const [overrideText, setOverrideText] = useState('');
    const [overrideSignature, setOverrideSignature] = useState('');

    const [finalScore, setFinalScore] = useState('');
    const [riskLevel, setRiskLevel] = useState('');
    const [variableEstimates, setVariableEstimates] = useState({});

    useEffect(() => {
        let relationship_age = 0;
        if (openDate) {
            relationship_age = Math.round(((new Date() - new Date(openDate)) / (365.25 * 24 * 60 * 60 * 1000)) * 12);
        }
        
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
        const delinq_int = 0; // Placeholder

        let totalEstimate = modelData.intercept;
        const newEstimates = {};

        const variables = {
            relationship_age_grp: relationship_age,
            region: region,
            approved_limit_grp: loanOutstanding,
            repayment_freq_prn: repaymentFreq,
            outstanding_grp: calculated_outstanding,
            payment_amt_grp: pmt,
            delinq_int_grp: delinq_int,
            current_assets_grp: totalAsset,
            total_asset_excl_grp: totalAssetExcl,
        };

        for (const varName in variables) {
            const variableData = modelData.variables[varName];
            const isText = ['region', 'repayment_freq_prn'].includes(varName);
            const isDelinq = varName === 'delinq_int_grp';
            let binResult = {};
            let estimateValue;

            if (isText) {
                estimateValue = variableData.coeffs[variables[varName]] || 0;
                binResult = { label: variables[varName], coeff: estimateValue };
            } else if (isDelinq) {
                const value = variables[varName];
                const coeffs = variableData.coeffs;
                estimateValue = value > 0 ? coeffs[1] : coeffs[0];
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
    }, [clientName, cif, region, openDate, loanOutstanding, loanSize, tenure, rate, typeOfPayment, repaymentFreq, totalAsset, totalAssetExcl]);

    const handleClear = () => {
        setClientName('');
        setCif('');
        setRegion('Kampot');
        setOpenDate('');
        setLoanOutstanding(0);
        setLoanSize(0);
        setTenure(0);
        setRate(0);
        setTypeOfPayment('Linear');
        setRepaymentFreq('Monthly');
        setTotalAsset(0);
        setTotalAssetExcl(0);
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
        let database = JSON.parse(localStorage.getItem('microEnterprisesLoanData')) || [];
        database.push(clientData);
        localStorage.setItem('microEnterprisesLoanData', JSON.stringify(database));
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
                        <input type="number" id="rate-per-year" step="0.01" placeholder="e.g., 14.40" value={rate} onChange={(e) => setRate(parseFloat(e.target.value) || 0)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="repayment-freq-prn">Type of Term Payment:</label>
                        <select id="repayment-freq-prn" value={repaymentFreq} onChange={(e) => setRepaymentFreq(e.target.value)}>
                            <option>Weekly</option>
                            <option>Monthly</option>
                            <option>Quarterly</option>
                            <option>Semi-Annual</option>
                            <option>Annual</option>
                            <option>At Final Maturity</option>                        
                            <option>NONE</option>
                        </select>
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
                        <label htmlFor="total-asset">Total Asset:</label>
                        <input type="number" id="total-asset" step="0.01" placeholder="USD" value={totalAsset} onChange={(e) => setTotalAsset(parseFloat(e.target.value) || 0)} />
                    </div>
                     <div className="form-row">
                        <label htmlFor="total-asset-excluding">Total Value of Assets Excluding Land & Building:</label>
                        <input type="number" id="total-asset-excluding" step="0.01" placeholder="USD" value={totalAssetExcl} onChange={(e) => setTotalAssetExcl(parseFloat(e.target.value) || 0)} />
                    </div>
                </div>
                <div className="form-actions">
                    <Link to="/" className="action-btn"><FontAwesomeIcon icon={faHome} /><span className="btn-text">HOME</span></Link>
                    <button className="action-btn" onClick={handleClear}><FontAwesomeIcon icon={faTrashAlt} /><span className="btn-text">DELETE</span></button>
                    <button className="action-btn" onClick={handleSave}><FontAwesomeIcon icon={faSave} /><span className="btn-text">SAVE</span></button>
                    <button className="action-btn" onClick={handlePrint}><FontAwesomeIcon icon={faPrint} /><span className="btn-text">PRINT</span></button>
                    <Link to="/micro-enterprises-list" className="action-btn"><FontAwesomeIcon icon={faList} /><span className="btn-text">LIST</span></Link>
                </div>
            </section>

            <section className="scorecard-section">
                 <div className="scorecard-header">
                     <p>ដំណាក់កាលទី១៖ គណនាពិន្ទុឥណទានរបស់អតិថិជនស្របតាមក្រឹត្យវាយតម្លៃឥណទានស្វ័យប្រវត្តិ។</p>
                     <p id="current-date-display">ថ្ងៃខែឆ្នាំធ្វើបច្ចុប្បន្នភាព៖ {new Date().toLocaleDateString('km-KH')}</p>
                </div>
                <h3 className="scorecard-title">Scorecard Calculator (Micro_Enterprises)</h3>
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
                            <tr><td>risk_level_1</td><td>&lt;= 0.0029</td><td>125,925</td><td>142</td><td>0.1128%</td></tr>
                            <tr><td>risk_level_2</td><td>&lt;= 0.0045</td><td>377,737</td><td>846</td><td>0.2240%</td></tr>
                            <tr><td>risk_level_3</td><td>&lt;= 0.0057</td><td>377,746</td><td>1,252</td><td>0.3314%</td></tr>
                            <tr><td>risk_level_4</td><td>&lt;= 0.0073</td><td>503,661</td><td>2,516</td><td>0.4995%</td></tr>
                            <tr><td>risk_level_5</td><td>&lt;= 0.0102</td><td>503,665</td><td>3,636</td><td>0.7219%</td></tr>
                            <tr><td>risk_level_6</td><td>&lt;= 0.0204</td><td>377,742</td><td>5,504</td><td>1.4571%</td></tr>
                            <tr><td>risk_level_7</td><td>&gt; 0.0204</td><td>251,831</td><td>51,641</td><td>20.5062%</td></tr>
                        </tbody>
                         <tfoot>
                            <tr><td colSpan="2"></td><td>2,518,308</td><td>65,537</td><td>2.6024%</td></tr>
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
                                    <td>{['region', 'repayment_freq_prn'].includes(varName) ? data.info : formatNumber(data.info, 2)}</td>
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

export default MicroEnterprisesCalculator;