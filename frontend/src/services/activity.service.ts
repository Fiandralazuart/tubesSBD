import instance from "../lib/axios/instance";
import { Params } from "../types/user";
import endpoint from "./endpoint";

const activityServices = {
	getAll: (params: Params) =>
		instance.get(endpoint.ACTIVITY_LOG, { params }),
};

export default activityServices;
