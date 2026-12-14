import React, { useEffect, useState } from 'react';
import ChatAssistant from './ChatAssistant';

const formatCurrentDate = () =>
  new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

export default function Header({ currentUser, handleLogout, setSidebarOpen, sidebarOpen, aiHealth, onAiHealthChange }) {
  const [currentDate, setCurrentDate] = useState(formatCurrentDate);

  useEffect(() => {
    const syncDate = () => setCurrentDate(formatCurrentDate());
    syncDate();
    const intervalId = setInterval(syncDate, 60000);
    return () => clearInterval(intervalId);
  }, []);

  return (
    <header className="h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 shadow-xs font-poppins shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-lg text-[#2A1D1F] hover:bg-gray-100 transition lg:hidden"
          title="Toggle Navigasi"
          aria-label="Toggle Navigation"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="hidden sm:block">
          <p className="text-xs font-semibold text-gray-500">Sistem Kasir &amp; Operasional Kedai</p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <ChatAssistant aiHealth={aiHealth} onAiHealthChange={onAiHealthChange} />
        <div className="hidden md:flex items-center gap-2 text-xs font-medium text-gray-600 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
          <svg className="w-4 h-4 text-[#830908]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>{currentDate}</span>
        </div>

        <div className="flex items-center gap-2.5">
          <img
            src={currentUser?.avatar || '/assets/images/user-avatar.png'}
            alt={currentUser?.name || "User"}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border-2 border-[#830908]/20 shadow-xs"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/assets/images/avatar.png";
            }}
          />
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-gray-800 leading-tight">{currentUser?.name || "Abdullah Zakiy"}</p>
            <p className="text-[10px] text-gray-500 capitalize">{currentUser?.role || "Karyawan"}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#830908] hover:bg-[#6c0706] text-white text-xs font-semibold rounded-lg shadow-xs transition duration-150 active:scale-95"
          title="Keluar dari akun"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span>Keluar</span>
        </button>
      </div>
    </header>
  );
}
