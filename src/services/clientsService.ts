import { axiosC } from "../config/axiosC.js";
import { Client } from "../types";

export async function fetchAllClients(token: string, firstName?: string, lastName?: string, email?: string ): Promise<Client[]> {
  const response = await axiosC.get<{ payload: Client[] }>("/llms/clients", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      ...(firstName && { firstName }),
      ...(lastName && { lastName }),
      ...(email && { email }),
    }
  });

  return response.data.payload;
}