const TIME_ZONE = "Asia/Jakarta";

const currencyFormatter = new Intl.NumberFormat("id-ID", {
	style: "currency",
	currency: "IDR",
	maximumFractionDigits: 0,
});

// 12500000 -> "Rp 12.500.000"
export const formatCurrency = (value: number | string) =>
	currencyFormatter.format(Number(value)).replace(/ /g, " ");

const getParts = (date: Date, options: Intl.DateTimeFormatOptions) =>
	Object.fromEntries(
		new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, ...options })
			.formatToParts(date)
			.map((part) => [part.type, part.value]),
	) as Record<string, string>;

const toDate = (value: string | Date) =>
	value instanceof Date ? value : new Date(value);

// "12 Aug 2025"
export const formatDate = (value: string | Date, withYear = true) => {
	const date = toDate(value);

	if (Number.isNaN(date.getTime())) return "-";

	const { day, month, year } = getParts(date, {
		day: "2-digit",
		month: "short",
		year: "numeric",
	});

	return withYear ? `${day} ${month} ${year}` : `${day} ${month}`;
};

const getYear = (value: string | Date) => {
	const date = toDate(value);

	return Number.isNaN(date.getTime())
		? ""
		: getParts(date, { year: "numeric" }).year;
};

// "12 Aug – 12 Sep 2025" atau "12 Dec 2025 – 12 Jan 2026"
export const formatDateRange = (start: string | Date, end: string | Date) => {
	const sameYear = getYear(start) === getYear(end);

	return `${formatDate(start, !sameYear)} – ${formatDate(end)}`;
};

// "08:24 WIB"
export const formatTime = (value: string | Date) => {
	const date = toDate(value);

	if (Number.isNaN(date.getTime())) return "-";

	const { hour, minute } = getParts(date, {
		hour: "2-digit",
		minute: "2-digit",
		hour12: false,
	});

	return `${hour === "24" ? "00" : hour}:${minute} WIB`;
};

export const getInitials =(name?: string | null) => {
	const initials = (name ?? "")
		.split(" ")
		.filter(Boolean)
		.slice(0, 2)
		.map((word) => word.charAt(0).toUpperCase())
		.join("");

	return initials || "U";
};

// Format input[type="date"] (YYYY-MM-DD) tanpa pengaruh timezone
export const toDateInputValue = (date: Date) => {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");

	return `${year}-${month}-${day}`;
};

// Tambah hari pada tanggal YYYY-MM-DD
export const addDays = (value: string, days: number) => {
	const date = new Date(`${value}T00:00:00`);

	date.setDate(date.getDate() + days);

	return toDateInputValue(date);
};

// Jumlah malam antara dua tanggal (YYYY-MM-DD)
export const countNights = (start: string, end: string) => {
	if (!start || !end) return 0;

	const diff = Date.parse(end) - Date.parse(start);

	return Number.isNaN(diff) ? 0 : Math.max(0, Math.round(diff / 86_400_000));
};
