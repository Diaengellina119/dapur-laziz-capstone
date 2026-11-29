import React, { memo, useCallback } from 'react';

const MenuCard = memo(function MenuCard({ item, onAddToCart, formatRp }) {
  const nameLength = item.name.length;
  const titleSize =
    nameLength > 22
      ? 'text-[10px] leading-tight'
      : nameLength > 16
      ? 'text-[11px] leading-snug'
      : 'text-xs leading-snug';

  const descriptionSize =
    nameLength > 22
      ? 'text-[9px] leading-tight'
      : nameLength > 16
      ? 'text-[10px] leading-snug'
      : 'text-[11px] leading-snug';

  const handleClick = useCallback(() => {
    if (item.stock > 0) {
      onAddToCart(item);
    }
  }, [item, onAddToCart]);

  const handleImgError = (e) => {
    e.currentTarget.onerror = null; // Mencegah infinite reload loop / flickering
    e.currentTarget.src = '/assets/images/ayam-krispi.png';
  };

  const imageSrc = item.image || '/assets/images/ayam-krispi.png';

  return (
    <div
      onClick={handleClick}
      className={`w-full bg-white border border-[#E5E7EB] rounded-[14px] sm:rounded-[16px] overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between cursor-pointer select-none group relative ${
        item.stock <= 0 ? 'opacity-60 cursor-not-allowed' : 'active:scale-[0.98]'
      }`}
      title={`Klik untuk menambahkan ${item.name} ke pesanan`}
    >
      {/* Gambar Makanan Compact */}
      <div className="relative w-full h-[115px] sm:h-[125px] bg-gray-50 overflow-hidden shrink-0">
        <img
          src={imageSrc}
          alt={item.name}
          loading="lazy"
          decoding="async"
          onError={handleImgError}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        {/* Badge Stok */}
        <span className="absolute top-2 right-2 bg-[#830908] text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs">
          Stok: {item.stock}
        </span>
      </div>

      {/* Judul & Harga Menu (Proporsional & Pas di Kotak) */}
      <div className="p-2 sm:p-2.5 flex-1 flex flex-col justify-center items-center text-center bg-white min-h-[58px]">
        <h4
          className={`font-semibold text-gray-800 line-clamp-2 px-0.5 group-hover:text-[#830908] transition ${titleSize}`}
          title={item.name}
        >
          {item.name}
        </h4>
        {item?.description ? (
          <p className={`font-medium text-gray-600 line-clamp-2 px-0.5 mt-0.5 ${descriptionSize}`}>
            {item.description}
          </p>
        ) : null}
        <p className="text-xs sm:text-sm font-extrabold text-[#830908] mt-0.5 tracking-tight">
          {formatRp(item.price)}
        </p>
      </div>
    </div>
  );
});

export default MenuCard;
