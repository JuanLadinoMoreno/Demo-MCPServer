import { axiosC } from "../config/axiosC.js";
import {  Product } from "../types";

export async function fetchAllProducts(token: string): Promise<Product[]> {
  const response = await axiosC.get<{ payload: Product[] }>("/llms/products", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data.payload;
}