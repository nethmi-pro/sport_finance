// Frontend/my-react-app/src/App.jsx

import React from 'react';
import MembershipPaymentForm from './components/MembershipPaymentForm'; // MembershipPaymentForm import කරන්න

function App() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      {/* දැනට Membership Payment Form එක පමණක් පෙන්වමු */}
      <MembershipPaymentForm />
    </div>
  );
}

export default App;