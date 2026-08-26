import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import MainLayout from '../components/layout/MainLayout';

import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import EquipmentList from '../pages/equipment/EquipmentList';
import AddEquipment from '../pages/equipment/AddEquipment';
import EquipmentDetails from '../pages/equipment/EquipmentDetails';
import Maintenance from '../pages/Maintenance';
import Breakdowns from '../pages/Breakdowns';
import AICopilot from '../pages/AICopilot';

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />

            <Route
                path="/"
                element={
                    <ProtectedRoute>
                        <MainLayout />
                    </ProtectedRoute>
                }
            >
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />

                <Route path="equipment">
                    <Route index element={<EquipmentList />} />
                    <Route path="add" element={<AddEquipment />} />
                    <Route path=":id" element={<EquipmentDetails />} />
                </Route>

                <Route path="maintenance" element={<Maintenance />} />
                <Route path="breakdowns" element={<Breakdowns />} />
                <Route path="ai-copilot" element={<AICopilot />} />

                <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
        </Routes>
    );
};

export default AppRoutes;