import { Outlet } from 'react-router-dom';
import Header from '../components/Header';

export default function StoreLayout() {
  return (
    <div className="site">
      <Header />
      <main className="site-main">
        <Outlet />
      </main>
    </div>
  );
}
