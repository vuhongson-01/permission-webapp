import { Layout } from "antd";
import {
    Navigate,
    Route,
    BrowserRouter as Router,
    Routes,
} from "react-router-dom";
import "./App.css";
import Header from "./components/Header";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminPage from "./pages/AdminPage";
import LoginPage from "./pages/LoginPage";
import PermissionPage from "./pages/PermissionPage";

function App() {
    return (
        <Router>
            <Layout style={{ minHeight: "100vh", background: "#fff" }}>
                <Routes>
                    <Route path="/login" element={<LoginPage />} />
                    <Route
                        path="/permission"
                        element={
                            <ProtectedRoute>
                                <>
                                    <Header />
                                    <div style={{ marginTop: 40 }}>
                                        <PermissionPage />
                                    </div>
                                </>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute>
                                <>
                                    <Header />
                                    <div
                                        style={{
                                            marginTop: 40,
                                            padding: "24px",
                                        }}
                                    >
                                        <AdminPage />
                                    </div>
                                </>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/"
                        element={<Navigate to="/login" replace />}
                    />
                </Routes>
            </Layout>
        </Router>
    );
}

export default App;
