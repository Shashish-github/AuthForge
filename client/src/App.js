import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Context
import { AuthProvider } from './context/AuthContext';

// Components
import Navbar from './components/layout/Navbar';
import PrivateRoute from './components/routing/PrivateRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Posts from './pages/Posts';
import PostDetail from './pages/PostDetail';
import CreatePost from './pages/CreatePost';
import EditPost from './pages/EditPost';
import UserManagement from './pages/admin/UserManagement';
import AdminDashboard from './pages/admin/AdminDashboard';
import NotFound from './pages/NotFound';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <div className="container">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Protected routes */}
              <Route element={<PrivateRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
              </Route>
              
              {/* Posts routes with permissions */}
              <Route element={<PrivateRoute requiredPermission="posts:read" />}>
                <Route path="/posts" element={<Posts />} />
                <Route path="/posts/:id" element={<PostDetail />} />
              </Route>
              
              <Route element={<PrivateRoute requiredPermission="posts:create" />}>
                <Route path="/posts/create" element={<CreatePost />} />
              </Route>
              
              <Route element={<PrivateRoute requiredPermission="posts:update" />}>
                <Route path="/posts/edit/:id" element={<EditPost />} />
              </Route>
              
              {/* Admin routes */}
              <Route element={<PrivateRoute requiredPermission="system:read" />}>
                <Route path="/admin" element={<AdminDashboard />} />
              </Route>
              
              <Route element={<PrivateRoute requiredPermission="users:read" />}>
                <Route path="/admin/users" element={<UserManagement />} />
              </Route>
              
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
          <ToastContainer position="bottom-right" />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;