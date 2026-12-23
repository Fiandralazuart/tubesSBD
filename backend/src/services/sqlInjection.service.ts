import { adminPool } from "../config/database";

class SqlInjectionService {
	async searchVulnerable(search: string) {
		const query = `
            SELECT
                id_rumah,
                nama_properti,
                kota,
                harga_per_malam
            FROM rumah
            WHERE nama_properti LIKE '%${search}%'
        `;

		const [rows] = await adminPool.query(query);

		return rows;
	}

	async searchSecure(search: string) {
		const query = `
            SELECT
                id_rumah,
                nama_properti,
                kota,
                harga_per_malam
            FROM rumah
            WHERE nama_properti LIKE ?
        `;

		const [rows] = await adminPool.execute(query, [`%${search}%`]);

		return rows;
	}
}

export default new SqlInjectionService();
