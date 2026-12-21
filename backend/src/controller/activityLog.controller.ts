import { Response } from "express";
import activityLogService from "../services/activityLog.service";
import response from "../utils/response";
import { activityLogIdSchema } from "../validations/activityLog.validation";
import { IReqUser } from "../utils/interface";

export default {
    async getAllActivityLog(req: IReqUser, res: Response) {
        try {
            const page = Math.max(1, Number(req.query.page) || 1);
            const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
            const search = String(req.query.search || "").trim();

            if (!req.db) {
                return response.error(res, null, "Database connection unavailable");
            }

            const result = await activityLogService.getAll(
                {
                    search,
                    page,
                    limit,
                },
                req.db,
            );

            return response.success(
                res,
                {
                    data: result.data,
                    meta: {
                        page,
                        limit,
                        totalData: result.totalData,
                        totalPage: Math.ceil(result.totalData / limit),
                    },
                },
                "Successfully retrieved activity logs",
            );
        } catch (error) {
            return response.error(res, error);
        }
    },

    async getActivityLogById(req: IReqUser, res: Response) {
        try {
            const validation = activityLogIdSchema.safeParse(req.params);

            if (!validation.success) {
                return response.error(res, validation.error, "Invalid activity log ID");
            }

            if (!req.db) {
                return response.error(res, null, "Database connection unavailable");
            }

            const result = await activityLogService.getById(
                validation.data.id,
                req.db,
            );

            if (!result) {
                return response.notFound(res, "Activity log not found");
            }

            return response.success(
                res,
                result,
                "Successfully retrieved activity log",
            );
        } catch (error) {
            return response.error(res, error);
        }
    },
};