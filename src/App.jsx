import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import PublicPolls from './pages/PublicPolls';
import VotedPolls from './pages/VotedPolls';
import CreatedPolls from './pages/CreatedPolls';
import PublishedPolls from './pages/PublishedPolls';
import CreatePoll from './pages/CreatePoll';
import PollVote from './pages/PollVote';
import UserDetails from './pages/UserDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Helper to redirect base URL to public polls */}
          <Route path="/" element={<Navigate to="/public" replace />} />

          <Route element={<Layout />}>
            <Route path="/public" element={<PublicPolls />} />
            <Route path="/poll/:id" element={<PollVote />} />
            <Route path="/voted" element={<VotedPolls />} />
            <Route path="/created" element={<CreatedPolls />} />
            <Route path="/published" element={<PublishedPolls />} />
            <Route path="/create" element={<CreatePoll />} />
            <Route path="/user-details" element={<UserDetails />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
