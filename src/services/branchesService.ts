import { axiosC } from "../config/axiosC.js";
import { Branch } from "../types";

export async function fetchAllBranches(token: string, name?: string): Promise<Branch[]> {
  const response = await axiosC.get<{ payload: Branch[] }>("/llms/branches", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      ...(name && { name }),
    }
  });

  return response.data.payload;
}