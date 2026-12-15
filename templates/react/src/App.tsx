import { lazy, Suspense, type ComponentType } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router';
import { AppShell } from './components/layout/AppShell';
import { LoadingIndicator } from './components/ui';
import Dashboard from './views/Dashboard';
import NotFound from './views/NotFound';

const views: Record<string, () => Promise<{ default: ComponentType }>> = {
  analytics: () => import('./views/Analytics'),
  orders: () => import('./views/Orders'),
  products: () => import('./views/Products'),
  customers: () => import('./views/Customers'),
  messages: () => import('./views/Messages'),
  calendar: () => import('./views/Calendar'),
  tasks: () => import('./views/Tasks'),
  components: () => import('./views/Components'),
  settings: () => import('./views/Settings'),
  help: () => import('./views/Help'),
};
const SignIn = lazy(() => import('./views/SignIn'));

const Loading = () => <div className="grid place-items-center min-h-[50vh]"><LoadingIndicator className="w-16 h-16" /></div>;

/** Layout route: the shell wraps every app page. */
function ShellLayout() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  return (
    <AppShell path={pathname} search={search} navigate={to => navigate(to)}>
      <Suspense fallback={<Loading />}><Outlet /></Suspense>
    </AppShell>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="signin" element={<Suspense fallback={<Loading />}><SignIn /></Suspense>} />
        <Route element={<ShellLayout />}>
          <Route index element={<Dashboard />} />
          {Object.entries(views).map(([path, load]) => {
            const View = lazy(load);
            return <Route key={path} path={path} element={<View />} />;
          })}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
