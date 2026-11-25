import React from 'react';

export default function Header({ currentUser, handleLogout, setSidebarOpen, sidebarOpen }) {
  const currentDate = "24 November 2026";

  return (
    <header className="h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 shadow-sm font-poppins">
      {/* Left: Brand & Mobile Sidebar Toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-lg text-[#2A1D1F] hover:bg-gray-100 transition lg:hidden"
          title="Toggle Navigasi"
          aria-label="Toggle Navigation"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#830908] flex items-center justify-center p-1 overflow-hidden shrink-0 shadow-sm">
            <img
              src="/assets/images/mascot.png"
              alt="Logo"
              className="w-full h-full object-contain"
              onError={(e) => {
                e.target.src = "/assets/icons/mascot.svg";
              }}
            />
          </div>
          <div>
            <h1 className="text-base font-bold text-[#830908] leading-tight tracking-tight">Dapur Ladziz</h1>
            <p className="text-[10px] text-gray-500 font-medium">Halal, Bergizi, Ladzizz</p>
          </div>
        </div>
      </div>

      {/* Right: Date, User Profile & Visible Logout Button */}
      <div className="flex items-center gap-4 sm:gap-6">
        {/* Date Display */}
        <div className="hidden md:flex items-center gap-2 text-xs font-medium text-gray-600 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
          <svg className="w-4 h-4 text-[#830908]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>{currentDate}</span>
        </div>

        {/* User Info */}
        <div className="flex items-center gap-2.5">
          <img
            src="/assets/images/user-avatar.png"
            alt={currentUser?.name || "User"}
            className="w-9 h-9 rounded-full object-cover border-2 border-[#830908]/20 shadow-sm"
            onError={(e) => {
              e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60";
            }}
          />
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-gray-800 leading-tight">{currentUser?.name || "Abdullah Zakiy"}</p>
            <p className="text-[10px] text-gray-500 capitalize">{currentUser?.role || "Karyawan"}</p>
          </div>
        </div>

        {/* Highly Visible Logout Button */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#830908] hover:bg-[#6c0706] text-white text-xs font-semibold rounded-lg shadow transition duration-150 active:scale-95"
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
