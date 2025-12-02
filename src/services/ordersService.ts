import { axiosC } from "../config/axiosC.js";
import {  ICart } from "../types/ticket.js";

export async function fetchAllOrders(token: string, start?: string, end?: string, branch?: string, status?: string, code?: string, customer?: string, user?: string): Promise<ICart[]> {
  const response = await axiosC.get<{ payload: ICart[] }>("/llms/orders", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      ...(start && { start }),
      ...(end && { end }), 
      ...(branch && { branch }),
      ...(status && { status }),
      ...(code && { code }),
      ...(customer && { customer }),
      ...(user && { user }),
    }
  });

  return response.data.payload;
}

export async function fetchOrderById(token: string, orderId: string): Promise<ICart | null> {
  const response = await axiosC.get<{ payload: ICart }>(`/llms/orders/${orderId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });       
    return response.data.payload;
}

export async function fetchUserOrders(token: string, userId: string, start?: string, end?: string, branchId?: string, status?: string, code?: string): Promise<ICart[]> {
  const response = await axiosC.get<{ payload: ICart[]}>(`/llms/orders/user/${userId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      ...(start && { start }),
      ...(end && { end }),
      ...(branchId && { branch: branchId }), 
      ...(status && { status }),
      ...(code && { code })
    }

  });       
    return response.data.payload;
}



