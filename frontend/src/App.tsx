import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import SummaryPage from './pages/SummaryPage';
import GroupIntro from './pages/GroupIntro';
import Group1Intro from './pages/Group1Intro';
import Group1Demo from './pages/Group1Demo';
import Group1Quiz from './pages/Group1Quiz';
import Group2Intro from './pages/Group2Intro';
import Group2Demo from './pages/Group2Demo';
import Group2Quiz from './pages/Group2Quiz';
import Group3Intro from './pages/Group3Intro';
import Group3Demo from './pages/Group3Demo';
import Group3Quiz from './pages/Group3Quiz';
import Group4Intro from './pages/Group4Intro';
import Group4Demo from './pages/Group4Demo';
import Group4Quiz from './pages/Group4Quiz';
import Group5Intro from './pages/Group5Intro';
import Group5Demo from './pages/Group5Demo';
import Group5Quiz from './pages/Group5Quiz';
import GroupDemo from './pages/GroupDemo';
import GroupQuiz from './pages/GroupQuiz';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/group/1/intro" element={<Group1Intro />} />
          <Route path="/group/1/demo" element={<Group1Demo />} />
          <Route path="/group/1/quiz" element={<Group1Quiz />} />
          <Route path="/group/2/intro" element={<Group2Intro />} />
          <Route path="/group/2/demo" element={<Group2Demo />} />
          <Route path="/group/2/quiz" element={<Group2Quiz />} />
          <Route path="/group/3/intro" element={<Group3Intro />} />
          <Route path="/group/3/demo" element={<Group3Demo />} />
          <Route path="/group/3/quiz" element={<Group3Quiz />} />
          <Route path="/group/4/intro" element={<Group4Intro />} />
          <Route path="/group/4/demo" element={<Group4Demo />} />
          <Route path="/group/4/quiz" element={<Group4Quiz />} />
          <Route path="/group/5/intro" element={<Group5Intro />} />
          <Route path="/group/5/demo" element={<Group5Demo />} />
          <Route path="/group/5/quiz" element={<Group5Quiz />} />
          <Route path="/group/:groupId/intro" element={<GroupIntro />} />
          <Route path="/group/:groupId/demo" element={<GroupDemo />} />
          <Route path="/group/:groupId/quiz" element={<GroupQuiz />} />
          <Route path="/summary" element={<SummaryPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
