import { ExecuteValues, ResultSetHeader, RowDataPacket } from "mysql2";
import { Pool } from "mysql2/promise";
import bcrypt from "bcrypt";
import activityLogService from "./activityLog.service";

export interface Pengguna {
  id_pengguna: string;
  nama: string;
  surel: string;
  no_telepon: string;
  alamat: string | null;
  peran: "ADMIN" | "PEMILIK" | "PENYEWA";
  dibuat_pada: Date;
}

interface PenggunaInput {
  nama: string;
  surel: string;
  kata_sandi: string;
  no_telepon: string;
  alamat?: string | null;
  peran: "ADMIN" | "PEMILIK" | "PENYEWA";
}

const roleValid = ["ADMIN", "PEMILIK", "PENYEWA"];

class PenggunaService {
  async getAll(
    params: { search: string; page: number; limit: number },
    db: Pool,
  ) {
    const { search, page, limit } = params;
    const offset = (page - 1) * limit;

    const where = search
      ? `WHERE nama LIKE ?
               OR surel LIKE ?
               OR no_telepon LIKE ?
               OR peran LIKE ?`
      : "";

    const searchValue = `%${search}%`;

    const values = search
      ? [searchValue, searchValue, searchValue, searchValue]
      : [];

    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT
                id_pengguna,
                nama,
                surel,
                no_telepon,
                alamat,
                peran,
                dibuat_pada
             FROM pengguna
             ${where}
             ORDER BY dibuat_pada DESC
             LIMIT ? OFFSET ?`,
      [...values, limit, offset],
    );

    const [countRows] = await db.execute<RowDataPacket[]>(
      `SELECT COUNT(*) AS totalData
             FROM pengguna
             ${where}`,
      values,
    );

    return {
      data: rows,
      totalData: Number(countRows[0]?.totalData ?? 0),
    };
  }

  async getById(id: string, db: Pool): Promise<Pengguna | null> {
    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT
                id_pengguna,
                nama,
                surel,
                no_telepon,
                alamat,
                peran,
                dibuat_pada
             FROM pengguna
             WHERE id_pengguna = ?`,
      [id],
    );

    const pengguna = rows[0];
    return pengguna ? (pengguna as Pengguna) : null;
  }

  async create(data: PenggunaInput, db: Pool): Promise<string> {
    this.validateInput(data);

    const connection = await db.getConnection();

    try {
      await connection.beginTransaction();

      const [result] = await connection.execute<ResultSetHeader>(
        `INSERT INTO pengguna (
                    nama,
                    surel,
                    kata_sandi,
                    no_telepon,
                    alamat,
                    peran
                ) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          data.nama,
          data.surel,
          data.kata_sandi,
          data.no_telepon,
          data.alamat ?? null,
          data.peran,
        ],
      );

      const id = String(result.insertId);

      await activityLogService.create(
        {
          id_pengguna: id,
          aktivitas: `Menambahkan pengguna ${data.nama}`,
          tabel_terkait: "pengguna",
          id_data: id,
        },
        connection,
      );

      await connection.commit();

      return id;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async update(
    id: string,
    data: Partial<PenggunaInput>,
    actorId: string,
    db: Pool,
  ): Promise<boolean> {
    const allowedFields = [
      "nama",
      "surel",
      "kata_sandi",
      "no_telepon",
      "alamat",
      "peran",
    ] as const;

    const fields: string[] = [];
    const values: ExecuteValues[] = [];

    for (const field of allowedFields) {
      const value = data[field];

      if (value !== undefined) {
        fields.push(`${field} = ?`);
        values.push(value);
      }
    }

    if (fields.length === 0) {
      throw new Error("Tidak ada data yang diperbarui");
    }

    if (data.peran && !roleValid.includes(data.peran)) {
      throw new Error("Peran tidak valid");
    }

    if (data.surel && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.surel)) {
      throw new Error("Format email tidak valid");
    }

    const connection = await db.getConnection();

    try {
      await connection.beginTransaction();

      const [rows] = await connection.execute<RowDataPacket[]>(
        `SELECT id_pengguna, nama
                 FROM pengguna
                 WHERE id_pengguna = ?
                 FOR UPDATE`,
        [id],
      );

      const pengguna = rows[0];

      if (!pengguna) {
        await connection.rollback();
        return false;
      }

      values.push(id);

      const [result] = await connection.execute<ResultSetHeader>(
        `UPDATE pengguna
                 SET ${fields.join(", ")}
                 WHERE id_pengguna = ?`,
        values,
      );

      if (result.affectedRows > 0) {
        await activityLogService.create(
          {
            id_pengguna: actorId,
            aktivitas: `Memperbarui data pengguna ${pengguna.nama}`,
            tabel_terkait: "pengguna",
            id_data: id,
          },
          connection,
        );
      }

      await connection.commit();

      return result.affectedRows > 0;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async changePassword(
    id: string,
    data: { kata_sandi_lama: string; kata_sandi_baru: string },
    actorId: string,
    db: Pool,
  ): Promise<boolean> {
    const connection = await db.getConnection();

    try {
      await connection.beginTransaction();

      const [rows] = await connection.execute<RowDataPacket[]>(
        `SELECT id_pengguna, nama, kata_sandi
                 FROM pengguna
                 WHERE id_pengguna = ?
                 FOR UPDATE`,
        [id],
      );

      const pengguna = rows[0];

      if (!pengguna) {
        await connection.rollback();
        return false;
      }

      const passwordValid = await bcrypt.compare(
        data.kata_sandi_lama,
        pengguna.kata_sandi,
      );

      if (!passwordValid) {
        await connection.rollback();
        return false;
      }

      const hashedPassword = await bcrypt.hash(data.kata_sandi_baru, 10);

      const [result] = await connection.execute<ResultSetHeader>(
        `UPDATE pengguna
                 SET kata_sandi = ?
                 WHERE id_pengguna = ?`,
        [hashedPassword, id],
      );

      if (result.affectedRows > 0) {
        await activityLogService.create(
          {
            id_pengguna: actorId,
            aktivitas: `Mengubah kata sandi pengguna ${pengguna.nama}`,
            tabel_terkait: "pengguna",
            id_data: id,
          },
          connection,
        );
      }

      await connection.commit();

      return result.affectedRows > 0;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async delete(id: string, actorId: string, db: Pool): Promise<boolean> {
    const connection = await db.getConnection();

    try {
      await connection.beginTransaction();

      const [rows] = await connection.execute<RowDataPacket[]>(
        `SELECT id_pengguna, nama
                 FROM pengguna
                 WHERE id_pengguna = ?
                 FOR UPDATE`,
        [id],
      );

      const pengguna = rows[0];

      if (!pengguna) {
        await connection.rollback();
        return false;
      }

      const [result] = await connection.execute<ResultSetHeader>(
        `DELETE FROM pengguna
                 WHERE id_pengguna = ?`,
        [id],
      );

      if (result.affectedRows > 0) {
        await activityLogService.create(
          {
            id_pengguna: actorId,
            aktivitas: `Menghapus pengguna ${pengguna.nama}`,
            tabel_terkait: "pengguna",
            id_data: id,
          },
          connection,
        );
      }

      await connection.commit();

      return result.affectedRows > 0;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  private validateInput(data: PenggunaInput): void {
    if (
      !data.nama ||
      !data.surel ||
      !data.kata_sandi ||
      !data.no_telepon ||
      !data.peran
    ) {
      throw new Error("Semua field wajib harus diisi");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.surel)) {
      throw new Error("Format email tidak valid");
    }

    if (!roleValid.includes(data.peran)) {
      throw new Error("Peran tidak valid");
    }
  }
}

export default new PenggunaService();
