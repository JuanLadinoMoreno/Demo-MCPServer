import axios from "axios";
import { config } from "../config/config.js";

export const axiosC = axios.create({
  baseURL: config.baseApiUrl,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});