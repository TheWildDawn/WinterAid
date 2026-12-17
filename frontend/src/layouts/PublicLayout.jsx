
import { Outlet } from 'react-router-dom';
import Navbar from '../components/navigation/Navbar';
import Footer from '../components/navigation/Footer';

export default function PublicLayout() {
  return (
    <div
      className="public-layout"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Navbar />

      <main
        className="public-layout__main"
        style={{ flex: 1 }}
      >
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
