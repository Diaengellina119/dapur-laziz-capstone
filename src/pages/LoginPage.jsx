import React, { useState } from 'react';

export default function LoginPage({ handleLoginSubmit }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative bg-gradient-to-br from-amber-50/40 via-white to-red-50/30 overflow-hidden font-poppins px-4">
      {/* Background Decorative Pattern */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-5 pointer-events-none"
        style={{ backgroundImage: "url('/assets/images/bg-pattern.png')" }}
      />

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-[420px] bg-white border border-[#E5E7EB] rounded-3xl p-8 sm:p-10 shadow-2xl flex flex-col items-center">
        {/* Logo Container */}
        <div className="w-28 h-28 mb-3 flex items-center justify-center p-2 rounded-2xl bg-amber-50/60 border border-amber-100 shadow-inner">
          <img
            src="/assets/images/mascot.png"
            alt="Dapur Ladziz"
            className="max-h-full object-contain"
            onError={(e) => {
              e.target.src = "/assets/icons/mascot.svg";
            }}
          />
        </div>

        {/* Brand Text */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-black text-[#830908] tracking-tight">Dapur Ladziz</h1>
          <p className="text-xs text-gray-500 font-medium">Sistem Kasir & Operasional Terpadu</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLoginSubmit} className="w-full space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-700 block mb-1.5">Username</label>
            <div className="relative">
              <span className="absolute left-3.5 top-3 text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </span>
              <input
                name="username"
                type="text"
                defaultValue="zakiy"
                placeholder="Masukkan username"
                required
                className="w-full h-11 bg-gray-50 border border-gray-200 rounded-xl pl-11 pr-4 text-sm focus:outline-none focus:border-[#830908] focus:bg-white transition"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 block mb-1.5">Kata Sandi</label>
            <div className="relative">
              <span className="absolute left-3.5 top-3 text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </span>
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                defaultValue="dapurlaziz123"
                placeholder="Masukkan kata sandi"
                required
                className="w-full h-11 bg-gray-50 border border-gray-200 rounded-xl pl-11 pr-11 text-sm focus:outline-none focus:border-[#830908] focus:bg-white transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-11 bg-[#830908] hover:bg-[#6c0706] text-white font-semibold text-sm rounded-xl shadow-md transition duration-150 active:scale-[0.98] mt-2"
          >
            Masuk ke POS
          </button>
        </form>

        {/* Demo Credentials Box */}
        <div className="mt-6 pt-4 border-t border-gray-100 w-full text-center">
          <p className="text-[11px] text-gray-500 mb-1.5 font-medium">Akun Demo Pengujian:</p>
          <div className="inline-flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full text-[11px] text-gray-700">
            <span>User: <strong className="text-[#830908]">zakiy</strong></span>
            <span>•</span>
            <span>Pass: <strong className="text-[#830908]">dapurlaziz123</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}
