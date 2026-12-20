"use client";

import { useSyncExternalStore } from "react";
import { useSession } from "next-auth/react";

const subscribe = () => () => {};

/**
 * `useSession()` yang aman untuk hydration.
 *
 * Komponen di dalam <Suspense> bisa di-hydrate setelah sesi selesai dimuat di
 * klien, sehingga teks yang bergantung pada sesi (nama, inisial avatar) berbeda
 * dengan HTML dari server dan memicu "Hydration failed". Selama proses
 * hydration, hook ini berpura-pura sesi belum ada (sama seperti di server),
 * lalu mengembalikan sesi yang sebenarnya setelah hydration selesai.
 */
const useHydratedSession = () => {
	const { data, status, update } = useSession();

	const isHydrated = useSyncExternalStore(
		subscribe,
		() => true,
		() => false,
	);

	return {
		data: isHydrated ? data : null,
		status: isHydrated ? status : ("loading" as const),
		update,
	};
};

export default useHydratedSession;
