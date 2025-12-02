interface IUser {
  _id: string;
  firstName: string;
  lastName: string;
  age: number;
  email: string;
  password: string;
  role: string;
  lastConnection: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  branch: string;
}

interface ICustomer {
  _id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface IExtraIngredient {
  nombre: string;
  precio: number;
  _id: string;
}

interface ISize {
  id: string;
  nombre: string;
  precio: number;
  _id: string;
}

interface IRevolcado {
  id: string;
  nombre: string;
  precio: number;
  _id: string;
}

interface IProductInCart {
  pid: IProduct;
  quantity: number;
  ingredientesExtra: IExtraIngredient[];
  selectedRevolcado: IRevolcado | null;
  size: ISize | null;
  _id: string;
}

interface IBranch {
  _id: string;
  name: string;
  address: string;
  phone: string;
  status: boolean;
  updatedAt: string;
}

export interface ICart {
  _id: string;
  products: IProductInCart[];
  user: IUser;
  code: string;
  status: string;
  customer: ICustomer;
  totalPrice: number;
  branch: IBranch;
  tableNumber: number;
  orderType: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface IProduct {
  _id: string;
  aderesos?: string[];
  nombre: string;
  preparacion?: string;
  ingrePrep?: string;
  pan?: string;
  precio: number;
  categoria?: string;
  tipo?: string;
  vegetales?: string[];
  status: boolean;
  stock?: number;
  tipoRevolcado?: boolean;
  ingredientesExtra?: IExtraIngredient[];
  ingredientesRevolcado?: IExtraIngredient[];
  tamanos?: ISize[];
  user?: string;
  createdAt?: string;
  updatedAt?: string;
  thumbnail?: string;
}

interface IProductSell {
  pid: IProduct;
  quantity: number;
  ingredientesExtra: IExtraIngredient[];
  selectedRevolcado: IRevolcado | null;
  size: ISize | null;
  _id: string;
}

export interface IPurchase {
  _id: string;
  code: string;
  user: IUser;
  customer: ICustomer;
  branch: IBranch;
  cart: ICart;
  productsSell: IProductSell[];
  amount: number;
  purchase_datetime: string;
  __v: number;
}