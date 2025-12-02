import { axiosC } from "../config/axiosC.js";
import { IPurchase } from "../types/ticket.js";

export async function fetchAllTickets(token: string, code?: string, user?: string, customer?: string, branch?: string, start?: string, end?: string): Promise<IPurchase[]> {
  const response = await axiosC.get<{ payload: IPurchase[] }>("/llms/tickets", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      ...(code && { code }),
      ...(user && { user }),
      ...(customer && { customer }),
      ...(branch && { branch }),
      ...(start && { start }),
      ...(end && { end }),
    }
  });

  return response.data.payload;
}

export async function fetchBranchMonthlySalesYear(token: string, anio?: string, branch?: string): Promise<IPurchase[]> {
  const response = await axiosC.get<{ payload: IPurchase[] }>("/llms/sales/salesforyear", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      ...(anio && { anio }),
      ...(branch && { branch }),
    }
  });

  return response.data.payload;
}

export async function fetchBranchMonthlySalesYearType(token: string, anio?: string, branch?: string, type?: string): Promise<IPurchase[]> {
  const response = await axiosC.get<{ payload: IPurchase[] }>("/llms/sales/salescategorymonth", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      ...(anio && { anio }),
      ...(branch && { branch }),
      ...(type && { cid: type }),
    }
  });

  return response.data.payload;
}

export async function fetchTopSellerProducts(token: string, start?: string, end?: string, branch?: string, limit?: string): Promise<IPurchase[]> {
  const response = await axiosC.get<{ payload: IPurchase[] }>("/llms/sales/topsellerproducts", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      ...(start && { start }),
      ...(end && { end }),
      ...(branch && { branch }),
      ...(limit && { limit }),
    }
  });

  return response.data.payload;
}