import { admin } from "@tokuly/api";
import { api } from "#/lib/api";

export const decisionClient = () => api().service(admin.DecisionService);
