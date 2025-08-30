import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrashAlt, faPrint, faHome, faSave, faList } from '@fortawesome/free-solid-svg-icons';

const modelData = {
    intercept: -8.1068862873,
    riskLevels: [
        { level: 1, cutoff: 0.000182738 },
        { level: 2, cutoff: 0.000361508 },
        { level: 3, cutoff: 0.000665712 },
        { level: 4, cutoff: 0.00105589 },
        { level: 5, cutoff: 0.001695538 },
        { level: 6, cutoff: 0.004148233 }
    ],
    variables: {
        cus_age_grp: {
            bins: [23, 26, 27, 29, 30, 32, 35, 38],
            coeffs: [0.0000000000, -0.0719834197, -0.0415286142, -0.5679308401, -0.8704480956, -0.9707655323, -0.5158179162, -0.9618438740, -0.3225075377]
        },
        relationship_age_grp: {
            bins: [8, 28, 46, 65, 82, 95, 110, 130, 156],
            coeffs: [0.0546004499, 0.0116175993, -0.4024859199, -0.1061813413, 0.3110281416, 0.5475422490, 0.0000000000, 0.1797860268, -0.0214523084, -0.6484095153]
        },
        total_revenue_grp: {
            bins: [4476, 5984.64, 6860, 8364, 10414.07, 11172, 12009.84],
            coeffs: [-0.0601962718, 0.0106503637, 0.4283996664, 0.2089140625, 0.0000000000, 0.3196983814, -1.1442188858, -0.3936482780]
        },
        approved_limit_grp: {
            bins: [1398.70, 3198.62, 5995, 9497.70, 13890, 19395, 26110, 35070, 49925],
            coeffs: [0.0000000000, -0.8312974993, -0.9401834322, -1.1205854355, -1.2793461502, -1.7974082833, -1.6316563483, -1.4674667038, -0.8887653069, -1.4524660228]
        },
        inst_amt_grp: {
            bins: [24.30, 52.05, 74.28, 114.24, 159.82, 218.93, 282.04, 357.67, 465.11],
            coeffs: [-0.6597746133, -0.2398087315, -0.0129930902, 0.0000000000, 0.5447602855, 1.0965049351, 0.9936350755, 1.2138779074, 1.5508527735, 1.3610753410]
        },
        tenure_grp: {
            bins: [67, 71, 95, 119],
            coeffs: [-0.1639386775, 0.0229085784, -0.7781874102, 0.0000000000, 0.0397380158]
        },
        prn_amt_grp: {
            bins: [1098, 2899, 4998, 7990, 11992.58, 16892.71, 22997.66, 32296.84],
            coeffs: [0.0000000000, 3.7036760217, 3.9887097124, 4.0658290736, 4.0093930734, 3.6106559688, 3.9842131178, 3.6870647127, 2.4691057458]
        },
        payment_amt_grp: {
            bins: [8.61, 31.14, 61.46, 103.78, 158.81, 236.12, 335.47],
            coeffs: [2.3817827769, 0.4737902195, 0.6401397219, 0.0000000000, -0.1514468803, -0.9949931519, -0.6296218216, -1.2189915165]
        },
        outstanding_grp: {
            bins: [801.73, 2046.87, 3932.21, 6663.69, 15389.01, 21579.34, 26233.60, 36417.28],
            coeffs: [0.0881929981, 0.0410943910, 0.0000000000, -0.1207544820, -0.2927986326, -0.5327785412, -0.7291679823, -0.4083781936, -0.1462216774]
        }
    }
};

const getBin = (value, bins, coeffs) => {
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

function StaffLoanCalculator() {
    const [clientName, setClientName] = useState('');
    const [cif, setCif] = useState('');
    const [dob, setDob] = useState('');
    const [openDate, setOpenDate] = useState('');
    const [loanSize, setLoanSize] = useState(0);
    const [tenure, setTenure] = useState(0);
    const [rate, setRate] = useState(0);
    const [annualIncome, setAnnualIncome] = useState(0);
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

        let amortized_payment = 0;
        const annualRate = rate / 100;
        if (loanSize > 0 && annualRate > 0 && tenure > 0) {
            const monthlyRate = annualRate / 12;
            if (monthlyRate > 0) {
                amortized_payment = (loanSize * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -tenure));
            }
        }
        setAmortizedPayment(amortized_payment);

        const newEstimates = {};
        let totalCoeff = modelData.intercept;
        
        const variables = {
            cus_age_grp: cus_age,
            relationship_age_grp: relationship_age,
            total_revenue_grp: annualIncome,
            approved_limit_grp: loanSize,
            inst_amt_grp: amortized_payment,
            tenure_grp: tenure,
            prn_amt_grp: loanSize,
            payment_amt_grp: amortized_payment,
            outstanding_grp: loanSize
        };

        for (const varName in variables) {
            const variableData = modelData.variables[varName];
            const binResult = getBin(variables[varName], variableData.bins, variableData.coeffs);
            newEstimates[varName] = {
                info: variables[varName],
                input: binResult.label,
                coeff: binResult.coeff,
                estimate: binResult.coeff
            };
            totalCoeff += binResult.coeff;
        }

        setVariableEstimates(newEstimates);

        if (tenure < 6) {
            setFinalScore('');
            setRiskLevel('');
        } else {
            const calculatedFinalScore = Math.exp(totalCoeff) / (1 + Math.exp(totalCoeff));
            setFinalScore(calculatedFinalScore.toPrecision(8));

            let risk = 7;
            for (const level of modelData.riskLevels) {
                if (calculatedFinalScore <= level.cutoff) {
                    risk = level.level;
                    break;
                }
            }
            setRiskLevel(`Risk Level ${risk}`);
        }
    }, [clientName, cif, dob, openDate, loanSize, tenure, rate, annualIncome]);

    const handleClear = () => {
        setClientName('');
        setCif('');
        setDob('');
        setOpenDate('');
        setLoanSize(0);
        setTenure(0);
        setRate(0);
        setAnnualIncome(0);
        setRecommendationText('');
        setRecommendationSignature('');
        setOverrideText('');
        setOverrideSignature('');
    };

    const handlePrint = () => {
        window.print();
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
                        <input type="text" id="client-name" placeholder="Enter client's name" value={clientName} onChange={(e) => setClientName(e.target.value)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="cif">CIF:</label>
                        <input type="text" id="cif" placeholder="Enter CIF Number" value={cif} onChange={(e) => setCif(e.target.value)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="dob">Date of Birth:</label>
                        <input type="date" id="dob" value={dob} onChange={(e) => setDob(e.target.value)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="open-date">Date of Opening Bank Account:</label>
                        <input type="date" id="open-date" value={openDate} onChange={(e) => setOpenDate(e.target.value)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="loan-size">Loan Size in USD:</label>
                        <input type="number" id="loan-size" step="0.01" placeholder="e.g., 5000.00" value={loanSize} onChange={(e) => setLoanSize(parseFloat(e.target.value) || 0)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="tenure">Tenure:</label>
                        <input type="number" id="tenure" placeholder="e.g., 12" value={tenure} onChange={(e) => setTenure(parseInt(e.target.value) || 0)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="rate">Rate Per Year (%):</label>
                        <input type="number" id="rate" step="0.01" placeholder="e.g., 5.5" value={rate} onChange={(e) => setRate(parseFloat(e.target.value) || 0)} />
                    </div>
                    <div className="form-row">
                        <label htmlFor="annual-income">Annual Income:</label>
                        <input type="number" id="annual-income" step="0.01" placeholder="e.g., 12000.00" value={annualIncome} onChange={(e) => setAnnualIncome(parseFloat(e.target.value) || 0)} />
                    </div>
                </div>
                <div className="form-actions">
                    <button className="action-btn" onClick={handleClear}>
                        <FontAwesomeIcon icon={faTrashAlt} />
                        <span className="btn-text">DELETE</span>
                    </button>
                    <Link to="/" className="action-btn">
                        <FontAwesomeIcon icon={faHome} />
                        <span className="btn-text">HOME</span>
                    </Link>
                    <button className="action-btn" onClick={() => alert('Save functionality to be implemented!')}>
                        <FontAwesomeIcon icon={faSave} />
                        <span className="btn-text">SAVE</span>
                    </button>
                    <button className="action-btn" onClick={handlePrint}>
                        <FontAwesomeIcon icon={faPrint} />
                        <span className="btn-text">PRINT</span>
                    </button>
                    <Link to="/staff-loan-list" className="action-btn">
                        <FontAwesomeIcon icon={faList} />
                        <span className="btn-text">LIST</span>
                    </Link>
                </div>
            </section>

            <section className="scorecard-section">
                <div className="scorecard-header">
                    <p>ដំណាក់កាលទី១៖ គណនាពិន្ទុឥណទានរបស់អតិថិជនស្របតាមក្រឹត្យវាយតម្លៃឥណទានស្វ័យប្រវត្តិ។</p>
                    <p>ថ្ងៃខែឆ្នាំធ្វើបច្ចុប្បន្នភាព៖ {new Date().toLocaleDateString('km-KH')}</p>
                </div>
                <h3 className="scorecard-title">Scorecard Calculator (Staff_Loan)</h3>
                <div className="scorecard-info">
                    <span>Client Name: <span className="value">{clientName || 'ClientName'}</span></span>
                    <span>CIF: <span className="value">{cif || '#######'}</span></span>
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
                            <tr><td>risk_level_1</td><td>&lt;= 0.0002</td><td>8,407</td><td>2</td><td>0.0238%</td></tr>
                            <tr><td>risk_level_2</td><td>&lt;= 0.0004</td><td>8,407</td><td>9</td><td>0.1071%</td></tr>
                            <tr><td>risk_level_3</td><td>&lt;= 0.0007</td><td>12,612</td><td>5</td><td>0.0396%</td></tr>
                            <tr><td>risk_level_4</td><td>&lt;= 0.0011</td><td>12,609</td><td>11</td><td>0.0872%</td></tr>
                            <tr><td>risk_level_5</td><td>&lt;= 0.0017</td><td>12,610</td><td>14</td><td>0.1110%</td></tr>
                            <tr><td>risk_level_6</td><td>&lt;= 0.00041</td><td>16,819</td><td>41</td><td>0.2438%</td></tr>
                            <tr><td>risk_level_7</td><td>&gt; 0.00041</td><td>12,605</td><td>160</td><td>1.2693%</td></tr>
                        </tbody>
                        <tfoot>
                            <tr><td colSpan="2"></td><td>84,069</td><td>242</td><td>0.2879%</td></tr>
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

export default StaffLoanCalculator;