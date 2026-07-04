import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen bg-[#08111F] text-white">

      {/* Sidebar */}

      <Sidebar />

      {/* Main Content */}

      <div className="flex-1 ml-72">

        {/* Top Navigation */}

        <Topbar />

        {/* Page Content */}

        <main className="p-8">

          {children}

        </main>

      </div>

    </div>
  );
}