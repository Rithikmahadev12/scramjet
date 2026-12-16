import type { IonjetClient } from "@client/index";
import { initializeCsp } from "@client/csp";

export const order = -100;
export default function (client: IonjetClient) {
	initializeCsp(client);
}
