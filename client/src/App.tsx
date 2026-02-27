import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import { CartProvider } from "./contexts/CartContext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Cart from "./pages/Cart";
import Reservations from "./pages/Reservations";
import AdminLogin from "./pages/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminDishes from "./pages/admin/AdminDishes";
import AdminTables from "./pages/admin/AdminTables";
import AdminEmployees from "./pages/admin/AdminEmployees";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminInvoices from "./pages/admin/AdminInvoices";
import { useAuth } from "./_core/hooks/useAuth";
import { getLoginUrl } from "./const";

function AdminRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">يرجى تسجيل الدخول للوصول للوحة الإدارة</p>
          <a href="/admin/login" className="text-primary hover:underline">تسجيل الدخول</a>
        </div>
      </div>
    );
  }

  if (user.role !== 'admin' && user.role !== 'supervisor') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">غير مصرح لك بالوصول لهذه الصفحة</p>
          <a href="/" className="text-primary hover:underline">العودة للرئيسية</a>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout>
      <Component />
    </AdminLayout>
  );
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const isAdmin = location.startsWith('/admin');
  if (isAdmin) return <>{children}</>;
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={Home} />
      <Route path="/menu" component={Menu} />
      <Route path="/cart" component={Cart} />
      <Route path="/reservations" component={Reservations} />

      {/* Admin login */}
      <Route path="/admin/login" component={AdminLogin} />

      {/* Admin routes */}
      <Route path="/admin">
        {() => <AdminRoute component={AdminDashboard} />}
      </Route>
      <Route path="/admin/dishes">
        {() => <AdminRoute component={AdminDishes} />}
      </Route>
      <Route path="/admin/tables">
        {() => <AdminRoute component={AdminTables} />}
      </Route>
      <Route path="/admin/employees">
        {() => <AdminRoute component={AdminEmployees} />}
      </Route>
      <Route path="/admin/orders">
        {() => <AdminRoute component={AdminOrders} />}
      </Route>
      <Route path="/admin/invoices">
        {() => <AdminRoute component={AdminInvoices} />}
      </Route>

      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <LanguageProvider>
          <CartProvider>
            <TooltipProvider>
              <Toaster />
              <PublicLayout>
                <Router />
              </PublicLayout>
            </TooltipProvider>
          </CartProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
