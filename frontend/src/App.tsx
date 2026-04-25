import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import GroupIntro from './pages/GroupIntro';
import GroupDemo from './pages/GroupDemo';
import GroupQuiz from './pages/GroupQuiz';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/group/:groupId/intro" element={<GroupIntro />} />
          <Route path="/group/:groupId/demo" element={<GroupDemo />} />
          <Route path="/group/:groupId/quiz" element={<GroupQuiz />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
