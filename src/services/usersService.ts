import e from "cors";
import { axiosC } from "../config/axiosC.js"; // tu instancia axios configurada
import { CreateUser, User } from "../types";

export async function fetchAllUsers(token: string, firstName?: string, lastName?: string, email?: string): Promise<User[]> {
  const response = await axiosC.get<{ payload: User[] }>("/llms/users", {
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

export async function fetchCreateUser(userData: Partial<CreateUser>, token: string ): Promise<User> {
  // try {
    const response = await axiosC.post<{ payload: User }>("/llms/users", userData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data.payload;
    
  // } catch (error) {
  //   throw new Error( error as any);    
  // }
}