import React, { memo, useCallback } from 'react';

const MenuCard = memo(function MenuCard({ item, availableStock = item.stock, onAddToCart, formatRp }) {
  const stock = Number(availableStock ?? item.stock ?? 0);
  const isOutOfStock = stock <= 0;
  const nameLength = item.name.length;
  const titleSize =
    nameLength > 22
      ? 'text-[10px] leading-tight'
      : nameLength > 16
      ? 'text-[11px] leading-snug'
      : 'text-xs leading-snug';

  const handleClick = useCallback(() => {
    if (!isOutOfStock) {
      onAddToCart(item);
    }
  }, [isOutOfStock, item, onAddToCart]);

  const handleImgError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = '/assets/images/ayam-krispi.png';
  };

  const imageSrc = item.image || '/assets/images/ayam-krispi.png';

  return (
    <div
      onClick={handleClick}
      className={`w-full h-full bg-white border border-[#E5E7EB] rounded-[14px] sm:rounded-[16px] overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between select-none group relative ${
        isOutOfStock ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer active:scale-[0.98]'
      }`}
      title={isOutOfStock ? `${item.name} stok habis` : `Klik untuk menambahkan ${item.name} ke pesanan`}
    >
      <div className="relative w-full h-[115px] sm:h-[125px] bg-gray-50 overflow-hidden shrink-0">
        <img
          src={imageSrc}
          alt={item.name}
          loading="lazy"
          decoding="async"
          onError={handleImgError}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        <span className={`absolute top-2 right-2 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs ${isOutOfStock ? 'bg-gray-500' : 'bg-[#830908]'}`}>
          Stok: {stock}
        </span>
        {item.is_ai_generated === true && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 bg-purple-100 text-purple-700 border border-purple-200 text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs">
            <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 1.6l2 4.4 4.8.5-3.6 3.2 1 4.7L10 12l-4.2 2.4 1-4.7L3.2 6.5 8 6l2-4.4z" />
            </svg>
            Rekomendasi AI
          </span>
        )}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
            <span className="bg-white/95 text-[#830908] text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
              STOK HABIS
            </span>
          </div>
        )}
      </div>

      <div className="p-2 sm:p-2.5 flex-1 flex flex-col justify-center items-center text-center bg-white min-h-[58px]">
        <h4
          className={`font-semibold text-gray-800 line-clamp-2 px-0.5 group-hover:text-[#830908] transition ${titleSize}`}
          title={item.name}
        >
          {item.name}
        </h4>
        {item?.description ? (
          <p className="text-[11px] leading-snug text-stone-500 whitespace-normal break-words line-clamp-2 px-1 text-center mt-0.5">
            {item.description.replace(/\s*\+\s*/g, ' + ')}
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
