import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Rules from './pages/Rules';
import Executions from './pages/Executions';
import Exceptions from './pages/Exceptions';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="rules" element={<Rules />} />
          <Route path="executions" element={<Executions />} />
          <Route path="exceptions" element={<Exceptions />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
