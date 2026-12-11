export default function BrandMark({
  logoUrl,
  businessName = 'EVERSHINE JEWELS',
  tagline = 'Fine Gold Jewellery',
  compact = false,
}) {
  const resolvedLogo = logoUrl || '/images/evershine-logo.png'

  if (resolvedLogo) {
    return (
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <img
          src={resolvedLogo}
          alt={businessName || 'EVERSHINE JEWELS'}
          className={`${
            compact ? 'h-9 w-9' : 'h-10 w-10 sm:h-12 sm:w-12'
          } object-cover rounded-lg border border-[#E5D2A5]/80 shrink-0 shadow-xs`}
        />
        {businessName && (
          <div className="flex flex-col leading-none min-w-0">
            <span className="font-serif text-[14px] sm:text-[21px] font-semibold tracking-[0.09em] sm:tracking-[0.15em] text-[#252525] uppercase whitespace-nowrap truncate">
              {businessName}
            </span>
            {!compact && (
              <span className="text-[8px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.26em] text-[#777777] uppercase mt-0.5 whitespace-nowrap">
                {tagline || 'Fine Gold Jewellery'}
              </span>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
      <svg
        viewBox="0 0 36 36"
        className={compact ? 'h-6 w-6 sm:h-7 sm:w-7 shrink-0' : 'h-6 w-6 sm:h-9 sm:w-9 shrink-0'}
        aria-hidden="true"
      >
        <polygon
          points="18,3 33,18 18,33 3,18"
          fill="none"
          stroke="#C6A15B"
          strokeWidth="1.6"
        />
        <polygon
          points="18,9 27,18 18,27 9,18"
          fill="#E5D2A5"
          fillOpacity="0.35"
          stroke="#C6A15B"
          strokeWidth="1.2"
        />
        <circle cx="18" cy="18" r="2.2" fill="#C6A15B" />
      </svg>
      <div className="flex flex-col leading-none min-w-0">
        <span className="font-serif text-[15px] sm:text-[21px] font-semibold tracking-[0.1em] sm:tracking-[0.16em] text-[#252525] uppercase whitespace-nowrap truncate">
          {businessName}
        </span>
        {!compact && (
          <span className="text-[8px] sm:text-[10px] tracking-[0.22em] sm:tracking-[0.28em] text-[#777777] uppercase mt-0.5 whitespace-nowrap">
            {tagline || 'Fine Gold Jewellery'}
          </span>
        )}
      </div>
    </div>
  )
}
