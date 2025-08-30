import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './Home';
import StaffLoanCalculator from './StaffLoanCalculator';
import StaffLoanList from './StaffLoanList';
import StaffHousingLoanCalculator from './StaffHousingLoanCalculator';
import StaffHousingLoanList from './StaffHousingLoanList';
import PersonalOthersCalculator from './PersonalOthersCalculator';
import PersonalOthersList from './PersonalOthersList';
import HomeImprovementLoanCalculator from './HomeImprovementLoanCalculator';
import HomeImprovementLoanList from './HomeImprovementLoanList';
import PublicHousingLoanCalculator from './PublicHousingLoanCalculator';
import PublicHousingLoanList from './PublicHousingLoanList';
import CreditCardCalculator from './CreditCardCalculator';
import CreditCardList from './CreditCardList';
import MicroEnterprisesCalculator from './MicroEnterprisesCalculator';
import MicroEnterprisesList from './MicroEnterprisesList';
import AcledaMobileMerchantCalculator from './AcledaMobileMerchantCalculator';
import AcledaMobileMerchantList from './AcledaMobileMerchantList';
import './style.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/staff-loan" element={<StaffLoanCalculator />} />
          <Route path="/staff-loan-list" element={<StaffLoanList />} />
          <Route path="/staff-housing-loan" element={<StaffHousingLoanCalculator />} />
          <Route path="/staff-housing-loan-list" element={<StaffHousingLoanList />} />
          <Route path="/personal-others" element={<PersonalOthersCalculator />} />
          <Route path="/personal-others-list" element={<PersonalOthersList />} />
          <Route path="/home-improvement-loan" element={<HomeImprovementLoanCalculator />} />
          <Route path="/home-improvement-loan-list" element={<HomeImprovementLoanList />} />
          <Route path="/public-housing-loan" element={<PublicHousingLoanCalculator />} />
          <Route path="/public-housing-loan-list" element={<PublicHousingLoanList />} />
          <Route path="/credit-card" element={<CreditCardCalculator />} />
          <Route path="/credit-card-list" element={<CreditCardList />} />
          <Route path="/micro-enterprises-loan" element={<MicroEnterprisesCalculator />} />
          <Route path="/micro-enterprises-list" element={<MicroEnterprisesList />} />
          <Route path="/acleda-mobile-merchant" element={<AcledaMobileMerchantCalculator />} />
          <Route path="/acleda-mobile-merchant-list" element={<AcledaMobileMerchantList />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;