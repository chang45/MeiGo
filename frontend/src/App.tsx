import AppErrorBoundary from './components/AppErrorBoundary';
import AppRouter from './router';

export default function App() {
  return (
    <AppErrorBoundary>
      <AppRouter />
    </AppErrorBoundary>
  );
}
