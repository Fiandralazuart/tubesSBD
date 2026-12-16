import { io } from "socket.io-client";
import environment from "../config/environment";

export const socket = io(environment.SOCKET_URL, {
	autoConnect: true,
	transports: ["websocket"],
});
