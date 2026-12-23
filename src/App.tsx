import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AuthProvider from 'auth/AuthProvider';
import PrivateRoute from 'auth/PrivateRoute';
import * as Paths from 'constants/routes';
import Layout from 'components/Layout/Layout';
import ComplexList from 'components/Complejos/ComplexList';
import ComplexPage from 'components/Complejos/ComplexPage';
import MyBookings from 'components/Reservas/MyBookings';
import Login from 'components/Login/Login';
import Register from 'components/Login/Register';
import ResetPassword from 'components/Login/ResetPassword';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path={Paths.HOME} element={<ComplexList />} />
            <Route path={Paths.COMPLEJO} element={<ComplexPage />} />
            <Route path={Paths.MIS_RESERVAS} element={<PrivateRoute><MyBookings /></PrivateRoute>} />
            <Route path={Paths.LOGIN} element={<Login />} />
            <Route path={Paths.REGISTER_USER} element={<Register />} />
            <Route path={Paths.RESET_PASSWORD} element={<ResetPassword />} />
            <Route path="*" element={<Navigate to={Paths.HOME} replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}
