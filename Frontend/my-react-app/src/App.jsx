import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import PaymentForm from "./components/PaymentForm";

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100 py-8">
        <main className="container mx-auto px-4">
          <Routes>
            <Route path="/" element={<PaymentForm />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
