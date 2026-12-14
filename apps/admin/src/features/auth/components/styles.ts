/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

// The console entrance keeps its own dark palette (see PlatformAuthCard).

export const fieldLabelClass =
  'grid gap-1.5 text-[13px] font-medium text-[#b5c7c2]';

export const inputClass =
  'h-[46px] w-full rounded-xl border border-[#2a3f3a] bg-[#0b1513] px-3.5 text-sm text-white transition-[border-color,box-shadow] outline-none placeholder:text-[#5f746f] focus:border-[#2dd4bf] focus:ring-3 focus:ring-[#2dd4bf]/18 aria-invalid:border-[#fda4af]';

export const primaryButtonClass =
  'relative flex h-[46px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[linear-gradient(135deg,#14b8a6,#0f766e)] text-sm font-semibold text-white transition-[filter] outline-none hover:brightness-110 focus-visible:ring-3 focus-visible:ring-[#2dd4bf]/40 disabled:cursor-wait disabled:opacity-80';

export const ghostButtonClass =
  'h-9 cursor-pointer rounded-lg text-sm font-semibold text-[#93a7a2] transition-colors outline-none hover:text-white focus-visible:ring-3 focus-visible:ring-[#2dd4bf]/40 disabled:cursor-default disabled:text-[#5f746f] disabled:hover:text-[#5f746f]';

export const errorTextClass = 'text-[12.5px] text-[#fda4af]';
